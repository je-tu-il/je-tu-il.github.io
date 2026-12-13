import os
import sys
import json

sys.stdout.reconfigure(encoding='utf-8')

# Load existing database
with open(r'E:\Reste\PROJET_PERSO\07_PORTFOLIO_ET_DOCS\projects_database.json', 'r', encoding='utf-8') as f:
    db = json.load(f)

# Load raw audit
with open(r'E:\Reste\PROJET_PERSO\07_PORTFOLIO_ET_DOCS\all_audits_raw.json', 'r', encoding='utf-8') as f:
    raw_audits = json.load(f)

raw_by_id = {}
for cat, items in raw_audits.items():
    for it in items:
        raw_by_id[it['id']] = it

print(f"Loaded {len(db)} projects from DB and {len(raw_by_id)} raw audit scans.")
