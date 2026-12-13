import os
import sys
import json
import re

sys.stdout.reconfigure(encoding='utf-8')
from deep_code_auditor import analyze_project, ROOT_DIR, CATEGORIES

# Load existing database
db_path = r'E:\Reste\PROJET_PERSO\07_PORTFOLIO_ET_DOCS\projects_database.json'
with open(db_path, 'r', encoding='utf-8') as f:
    existing_db = json.load(f)

db_by_id = {p['id']: p for p in existing_db}

print(f"Loaded {len(existing_db)} projects from database.")

# Check all folders
audited_results = []
missing_in_db = []

for cat in CATEGORIES:
    cat_dir = os.path.join(ROOT_DIR, cat)
    if not os.path.isdir(cat_dir):
        continue
    for item in sorted(os.listdir(cat_dir)):
        item_path = os.path.join(cat_dir, item)
        if not os.path.isdir(item_path):
            continue
        
        audit_info = analyze_project(cat, item, item_path)
        audited_results.append((cat, item, audit_info))
        if item not in db_by_id:
            missing_in_db.append((cat, item))

print(f"Analyzed {len(audited_results)} folders on disk.")
print(f"Folders on disk not in DB: {missing_in_db}")

# Quick print of top 10 and bottom 10 by file size
audited_results.sort(key=lambda x: x[2]['total_files'], reverse=True)
print("\nTop 5 projects by file count:")
for cat, item, a in audited_results[:5]:
    print(f"  {item:25} ({cat}): {a['total_files']} files, {a['code_files']} code files, {a['total_loc']} LOC, tests: {a['has_tests']}, docker: {a['has_docker']}")

print("\nBottom 5 projects by file count:")
for cat, item, a in audited_results[-5:]:
    print(f"  {item:25} ({cat}): {a['total_files']} files, {a['code_files']} code files, {a['total_loc']} LOC, tests: {a['has_tests']}, docker: {a['has_docker']}")
