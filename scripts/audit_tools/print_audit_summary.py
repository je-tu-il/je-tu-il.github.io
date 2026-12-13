import os
import sys
import json

sys.stdout.reconfigure(encoding='utf-8')
from deep_code_auditor import analyze_project, ROOT_DIR, CATEGORIES

results_by_cat = {}
for cat in CATEGORIES:
    results_by_cat[cat] = []
    cat_dir = os.path.join(ROOT_DIR, cat)
    if not os.path.isdir(cat_dir):
        continue
    for item in sorted(os.listdir(cat_dir)):
        if item.startswith('__') or item.startswith('.'):
            continue
        item_path = os.path.join(cat_dir, item)
        if not os.path.isdir(item_path):
            continue
        audit = analyze_project(cat, item, item_path)
        results_by_cat[cat].append(audit)

with open(r'E:\Reste\PROJET_PERSO\07_PORTFOLIO_ET_DOCS\all_audits_raw.json', 'w', encoding='utf-8') as f:
    json.dump(results_by_cat, f, indent=2, ensure_ascii=False)

for cat, audits in results_by_cat.items():
    print(f"\n=======================================================")
    print(f"CATEGORY: {cat} ({len(audits)} projects)")
    print(f"=======================================================")
    for a in audits:
        langs = ", ".join([f"{k}:{v}" for k, v in list(a['languages'].items())[:3]])
        sec_warn = len(a['hardcoded_secrets_found'])
        dang = len(a['dangerous_calls'])
        print(f"[{a['id']:24}] Files:{a['total_files']:3d} | Code:{a['code_files']:3d} | LOC:{a['total_loc']:6d} | Tests:{str(a['has_tests']):5} | Docker:{str(a['has_docker']):5} | StrictTS:{str(a['is_ts_strict']):5} | TryCatch:{a['try_catch_count']:3d} | SecWarn:{sec_warn} | Dang:{dang}")
        if langs:
            print(f"     -> Languages: {langs}")
        if a['package_scripts']:
            print(f"     -> Scripts: {', '.join(a['package_scripts'][:5])}")
