import json
import sys

sys.stdout.reconfigure(encoding='utf-8')
data = json.load(open(r'E:\Reste\PROJET_PERSO\07_PORTFOLIO_ET_DOCS\projects_database.json', encoding='utf-8'))

print(f"Total projects in JSON: {len(data)}")
for i, p in enumerate(data):
    cat_f = p.get('category_folder', 'N/A')
    cat = p.get('category', 'N/A')
    pid = p.get('id', 'N/A')
    score = p.get('sales_index', 'N/A')
    print(f"{i+1:2d}. [{cat_f:30}] {pid:24} (score: {score}) -> {cat}")
