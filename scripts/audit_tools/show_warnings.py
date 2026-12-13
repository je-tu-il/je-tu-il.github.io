import json, sys
sys.stdout.reconfigure(encoding='utf-8')
data = json.load(open(r'E:\Reste\PROJET_PERSO\07_PORTFOLIO_ET_DOCS\all_audits_raw.json', encoding='utf-8'))
for cat, audits in data.items():
    for a in audits:
        if a['hardcoded_secrets_found'] or a['dangerous_calls']:
            print(f"[{a['id']}] ({cat})")
            if a['hardcoded_secrets_found']:
                print(f"  SECRETS ({len(a['hardcoded_secrets_found'])}): {a['hardcoded_secrets_found'][:3]}")
            if a['dangerous_calls']:
                print(f"  DANGEROUS ({len(a['dangerous_calls'])}): {a['dangerous_calls'][:3]}")
