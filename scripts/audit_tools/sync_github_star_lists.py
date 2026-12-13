# -*- coding: utf-8 -*-
"""Synchronize PROJET_PERSO categories into private GitHub Star Lists via GraphQL."""

import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request

sys.stdout.reconfigure(encoding="utf-8")

DB_PATH = os.path.join(os.path.dirname(__file__), "projects_database.json")

# List names <= 32 chars, descriptions <= 160 chars (GitHub UserList limits).
CATEGORY_LISTS = {
    "01_APPLICATIONS_DESKTOP": ("01 Desktop Apps", "Applications bureau Windows/macOS/Linux (PROJET_PERSO)"),
    "02_APPLICATIONS_MOBILES": ("02 Mobile Apps", "Applications mobiles iOS/Swift et React Native (PROJET_PERSO)"),
    "03_WEB_ET_JEUX": ("03 Web et Jeux", "Applications web, SaaS, utilitaires et jeux (PROJET_PERSO)"),
    "04_PROJETS_ENTREPRISE_ET_3D": ("04 Entreprise et 3D", "Projets SaaS B2B, IA locale et conception 3D (PROJET_PERSO)"),
    "05_HARDWARE_IOT_ET_CALCULATRICES": ("05 Hardware IoT Calcs", "IoT, Switch, Wii, Ray-Ban Meta et TI-83/84 (PROJET_PERSO)"),
    "06_EXTENSIONS_ET_SCRIPTS": ("06 Scripts et Secu", "Extensions, scripts systeme, DNS, securite et R&D (PROJET_PERSO)"),
    "07_PORTFOLIO_ET_DOCS": ("07 Docs et Obsidian", "Portfolio, vaults Obsidian et documentation (PROJET_PERSO)"),
    "08_ARCHIVES_ET_DIVERS": ("08 Archives Divers", "Archives diverses et anciens prototypes (PROJET_PERSO)"),
}


def get_gh_token() -> str:
    """Retrieve the authenticated GitHub CLI token."""
    res = subprocess.run(["gh", "auth", "token"], capture_output=True, text=True)
    token = res.stdout.strip()
    if res.returncode != 0 or not token:
        raise RuntimeError("gh non authentifie. Lancez : gh auth login -h github.com -s user,repo")
    return token


def gql(token: str, query: str, variables: dict | None = None) -> dict:
    """Execute a GitHub GraphQL request and fail on API/scope errors."""
    payload = {"query": query, "variables": variables or {}}
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"bearer {token}",
            "Content-Type": "application/json",
            "User-Agent": "PROJET_PERSO-StarLists",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        body = json.loads(resp.read().decode("utf-8"))
    if body.get("errors"):
        raise RuntimeError(f"GitHub GraphQL error: {body['errors']}")
    return body["data"]


def fetch_viewer_state(token: str) -> tuple[str, dict[str, str], dict[str, dict]]:
    """Return login, existing {list_name: list_id}, and all owned {repo_name: {id, starred, list_ids}}."""
    q = """
    query($cursor: String) {
      viewer {
        login
        lists(first: 50) {
          nodes {
            id
            name
            items(first: 100) { nodes { ... on Repository { id } } }
          }
        }
        repositories(first: 100, after: $cursor, ownerAffiliations: OWNER) {
          pageInfo { hasNextPage endCursor }
          nodes { id name viewerHasStarred }
        }
      }
    }
    """
    lists_by_name: dict[str, str] = {}
    repo_lists_by_id: dict[str, list[str]] = {}
    repos: dict[str, dict] = {}
    login = ""
    cursor = None
    while True:
        data = gql(token, q, {"cursor": cursor})["viewer"]
        login = data["login"]
        if not lists_by_name:
            for lst in data["lists"]["nodes"]:
                lists_by_name[lst["name"]] = lst["id"]
                for item in lst["items"]["nodes"]:
                    rid = item.get("id")
                    if rid:
                        repo_lists_by_id.setdefault(rid, []).append(lst["id"])
        for repo in data["repositories"]["nodes"]:
            repos[repo["name"]] = {
                "id": repo["id"],
                "starred": repo["viewerHasStarred"],
                "list_ids": repo_lists_by_id.get(repo["id"], []),
            }
        page = data["repositories"]["pageInfo"]
        if not page["hasNextPage"]:
            break
        cursor = page["endCursor"]
    # Backfill list_ids in case repos loaded on an earlier page (lists always read once)
    for r in repos.values():
        r["list_ids"] = repo_lists_by_id.get(r["id"], [])
    return login, lists_by_name, repos


def ensure_lists(token: str, existing: dict[str, str], dry_run: bool) -> dict[str, str]:
    """Create missing category Star Lists (private) and return folder->list_id map."""
    mut = """
    mutation($input: CreateUserListInput!) {
      createUserList(input: $input) { list { id name } }
    }
    """
    folder_to_list_id: dict[str, str] = {}
    for folder, (name, desc) in CATEGORY_LISTS.items():
        if name in existing:
            folder_to_list_id[folder] = existing[name]
            print(f"[EXISTS] {name} -> {existing[name]}")
        elif dry_run:
            folder_to_list_id[folder] = f"DRY_{folder}"
            print(f"[DRY-RUN CREATE] {name} (private)")
        else:
            res = gql(token, mut, {"input": {"name": name, "description": desc, "isPrivate": True}})
            lid = res["createUserList"]["list"]["id"]
            folder_to_list_id[folder] = lid
            print(f"[CREATED] {name} -> {lid}")
    return folder_to_list_id


def sync_repos(token: str, folder_to_list_id: dict[str, str], repos: dict[str, dict], dry_run: bool) -> None:
    """Star and assign every indexed repository to its category Star List."""
    with open(DB_PATH, "r", encoding="utf-8") as f:
        projects = json.load(f)

    star_mut = "mutation($id: ID!) { addStar(input: {starrableId: $id}) { starrable { id } } }"
    assign_mut = "mutation($id: ID!, $lists: [ID!]!) { updateUserListsForItem(input: {itemId: $id, listIds: $lists}) { item { __typename } } }"

    ok = 0
    for p in projects:
        cf = p.get("category_folder", "")
        target_list_id = folder_to_list_id.get(cf)
        gh_url = p.get("github_url", "")
        repo_name = gh_url.rstrip("/").split("/")[-1] if gh_url else p["id"]
        meta = repos.get(repo_name)
        if not target_list_id or not meta:
            print(f"[SKIP] {p['id']} (repo={repo_name} found={bool(meta)})")
            continue

        desired_ids = list(dict.fromkeys(meta["list_ids"] + [target_list_id]))
        if dry_run:
            print(f"[DRY-RUN] {repo_name} -> {cf}")
            ok += 1
            continue

        if not meta["starred"]:
            gql(token, star_mut, {"id": meta["id"]})
        if target_list_id not in meta["list_ids"]:
            gql(token, assign_mut, {"id": meta["id"], "lists": desired_ids})
        time.sleep(0.1)
        ok += 1
        print(f"[SYNCED] {repo_name} -> {CATEGORY_LISTS[cf][0]}")

    print(f"Termine : {ok}/{len(projects)} depots ranges dans leurs Star Lists.")


def main() -> int:
    dry_run = "--dry-run" in sys.argv
    token = get_gh_token()
    login, existing_lists, repos = fetch_viewer_state(token)
    print(f"Connecte : @{login} | Depots trouves : {len(repos)} | Listes existantes : {len(existing_lists)}")
    folder_to_list_id = ensure_lists(token, existing_lists, dry_run)
    sync_repos(token, folder_to_list_id, repos, dry_run)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
