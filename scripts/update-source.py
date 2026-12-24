"""Remet la source de sideload à jour : python scripts/update-source.py

Lit chaque IPA en ligne et recopie sa vraie version, sa taille et ses autorisations dans apps.json et
livecontainer-source.json. AltStore et SideStore refusent une app dont la version diffère de la source.
Pour publier une nouvelle version : changer "downloadURL" et "versionDescription" de l'app, puis lancer le script.
"""
import io
import json
import plistlib
import re
import sys
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FILES = [ROOT / "apps.json", ROOT / "livecontainer-source.json"]


def read_ipa(url):
    request = urllib.request.Request(url, headers={"User-Agent": "source-updater"})
    with urllib.request.urlopen(request, timeout=300) as answer:
        data, date = answer.read(), answer.headers["Last-Modified"]
    archive = zipfile.ZipFile(io.BytesIO(data))
    plist = next(n for n in archive.namelist() if re.fullmatch(r"Payload/[^/]+\.app/Info\.plist", n))
    info = plistlib.loads(archive.read(plist))
    from email.utils import parsedate_to_datetime
    return info, len(data), parsedate_to_datetime(date).strftime("%Y-%m-%d")


def main():
    source = json.loads(FILES[0].read_text(encoding="utf-8"))
    problems = 0
    for app in source["apps"]:
        info, size, date = read_ipa(app["downloadURL"])
        if info["CFBundleIdentifier"] != app["bundleIdentifier"]:
            print(f"!! {app['name']} : identifiant {info['CFBundleIdentifier']} dans l'IPA")
            problems += 1
        if not any(k.startswith("CFBundleIcon") for k in info):
            print(f"!! {app['name']} : pas d'icône")
            problems += 1
        app.update(version=info["CFBundleShortVersionString"], versionDate=date, size=size)
        app["appPermissions"] = {"entitlements": [], "privacy": {
            k: v for k, v in sorted(info.items()) if re.fullmatch(r"NS\w+UsageDescription", k)}}
        current = {"version": app["version"], "buildNumber": info["CFBundleVersion"], "date": date,
                   "localizedDescription": app["versionDescription"], "downloadURL": app["downloadURL"],
                   "size": size, "minOSVersion": info["MinimumOSVersion"]}
        older = []
        for v in app["versions"]:
            if v["downloadURL"] == app["downloadURL"] or v["version"] == app["version"]:
                continue
            old, v["size"], v["date"] = read_ipa(v["downloadURL"])
            v.update(version=old["CFBundleShortVersionString"], buildNumber=old["CFBundleVersion"],
                     minOSVersion=old["MinimumOSVersion"])
            older.append(v)
        app["versions"] = [current, *older]
        print(f"{app['name']} {app['version']} ({current['buildNumber']}), {size / 1e6:.1f} Mo, {date}")
    text = json.dumps(source, ensure_ascii=False, indent=2) + "\n"
    for file in FILES:
        file.write_text(text, encoding="utf-8", newline="\n")
    return problems


if __name__ == "__main__":
    sys.exit(main())
