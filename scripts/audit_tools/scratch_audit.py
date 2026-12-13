import os
import sys
import json

sys.stdout.reconfigure(encoding='utf-8')

root = r'E:\Reste\PROJET_PERSO'
cats = [
    '01_APPLICATIONS_DESKTOP',
    '02_APPLICATIONS_MOBILES',
    '03_WEB_ET_JEUX',
    '04_PROJETS_ENTREPRISE_ET_3D',
    '05_HARDWARE_IOT_ET_CALCULATRICES',
    '06_EXTENSIONS_ET_SCRIPTS',
    '07_PORTFOLIO_ET_DOCS',
    '08_ARCHIVES_ET_DIVERS'
]

summary = {}
for cat in cats:
    cat_path = os.path.join(root, cat)
    if not os.path.exists(cat_path):
        continue
    for item in sorted(os.listdir(cat_path)):
        item_path = os.path.join(cat_path, item)
        if not os.path.isdir(item_path):
            continue
        
        file_count = 0
        total_size = 0
        exts = set()
        has_tests = False
        has_docker = False
        has_package_json = False
        has_requirements = False
        has_cargo = False
        has_readme = False
        has_env = False
        has_tsconfig = False
        main_files = []

        for r, dirs, files in os.walk(item_path):
            dirs[:] = [d for d in dirs if d not in ('node_modules', '.git', 'target', '__pycache__', '.next', 'dist', 'build', '.venv', 'venv')]
            for f in files:
                file_count += 1
                fp = os.path.join(r, f)
                try:
                    total_size += os.path.getsize(fp)
                except:
                    pass
                ext = os.path.splitext(f)[1].lower()
                if ext:
                    exts.add(ext)
                fn_lower = f.lower()
                if 'test' in fn_lower or 'spec' in fn_lower:
                    has_tests = True
                if 'docker' in fn_lower:
                    has_docker = True
                if fn_lower == 'package.json':
                    has_package_json = True
                if fn_lower in ('requirements.txt', 'pyproject.toml', 'pipfile'):
                    has_requirements = True
                if fn_lower == 'cargo.toml':
                    has_cargo = True
                if 'readme' in fn_lower:
                    has_readme = True
                if fn_lower.startswith('.env'):
                    has_env = True
                if fn_lower == 'tsconfig.json':
                    has_tsconfig = True
                if r == item_path and len(main_files) < 10:
                    main_files.append(f)

        summary[item] = {
            'cat': cat,
            'files': file_count,
            'size_kb': round(total_size / 1024, 1),
            'exts': sorted(list(exts))[:8],
            'tests': has_tests,
            'docker': has_docker,
            'package_json': has_package_json,
            'requirements': has_requirements,
            'cargo': has_cargo,
            'readme': has_readme,
            'env': has_env,
            'tsconfig': has_tsconfig,
            'root_files': main_files[:6]
        }

print(f'Total analyzed: {len(summary)}')
with open(r'E:\Reste\PROJET_PERSO\07_PORTFOLIO_ET_DOCS\audit_scan_raw.json', 'w', encoding='utf-8') as f:
    json.dump(summary, f, indent=2, ensure_ascii=False)

for cat in cats:
    print(f"\n=== {cat} ===")
    for k, v in summary.items():
        if v['cat'] == cat:
            print(f"{k:24} | Files: {v['files']:3} | {v['size_kb']:8} KB | Exts: {','.join(v['exts'][:5]):20} | Tests: {str(v['tests']):5} | Docker: {str(v['docker']):5} | TS: {str(v['tsconfig']):5}")
