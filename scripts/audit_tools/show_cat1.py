import json, sys
sys.stdout.reconfigure(encoding='utf-8')
data = json.load(open(r'E:\Reste\PROJET_PERSO\07_PORTFOLIO_ET_DOCS\all_audits_raw.json', encoding='utf-8'))
for a in data['01_APPLICATIONS_DESKTOP']:
    langs = ', '.join([f'{k}:{v}' for k, v in list(a['languages'].items())[:3]])
    sec_warn = len(a['hardcoded_secrets_found'])
    dang = len(a['dangerous_calls'])
    print(f"[{a['id']:22}] Files:{a['total_files']:3d} | Code:{a['code_files']:3d} | LOC:{a['total_loc']:6d} | Tests:{str(a['has_tests']):5} | Docker:{str(a['has_docker']):5} | StrictTS:{str(a['is_ts_strict']):5} | TryCatch:{a['try_catch_count']:3d} | SecWarn:{sec_warn} | Dang:{dang}")
    if langs:
        print(f"     -> {langs}")
