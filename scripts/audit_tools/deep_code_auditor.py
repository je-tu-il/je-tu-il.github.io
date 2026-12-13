import os
import sys
import json
import re

sys.stdout.reconfigure(encoding='utf-8')

ROOT_DIR = r'E:\Reste\PROJET_PERSO'
CATEGORIES = [
    '01_APPLICATIONS_DESKTOP',
    '02_APPLICATIONS_MOBILES',
    '03_WEB_ET_JEUX',
    '04_PROJETS_ENTREPRISE_ET_3D',
    '05_HARDWARE_IOT_ET_CALCULATRICES',
    '06_EXTENSIONS_ET_SCRIPTS',
    '07_PORTFOLIO_ET_DOCS',
    '08_ARCHIVES_ET_DIVERS'
]

SECRET_PATTERNS = [
    re.compile(r'(?i)(api[_-]?key|secret[_-]?key|auth[_-]?token|password|passwd|bearer\s+[a-z0-9_\-\.]{20,})\s*[:=]\s*["\']([^"\']{8,})["\']'),
    re.compile(r'(?i)sk_live_[0-9a-zA-Z]{24,}'),
    re.compile(r'(?i)ghp_[0-9a-zA-Z]{36}'),
    re.compile(r'(?i)AIza[0-9A-Za-z\-_]{35}'),
]

DANGEROUS_PATTERNS = [
    re.compile(r'dangerouslySetInnerHTML'),
    re.compile(r'\beval\s*\('),
    re.compile(r'innerHTML\s*='),
    re.compile(r'exec\s*\('),
    re.compile(r'shell=True'),
    re.compile(r'SELECT\s+.*\s+FROM\s+.*%.*'),
    re.compile(r'\.unwrap\(\)'),
]

def analyze_project(cat, project_id, project_path):
    audit = {
        'id': project_id,
        'cat_folder': cat,
        'path': project_path,
        'total_files': 0,
        'code_files': 0,
        'total_size_kb': 0,
        'languages': {},
        'has_tests': False,
        'test_files_count': 0,
        'has_docker': False,
        'has_docker_compose': False,
        'has_ci_cd': False,
        'has_package_json': False,
        'package_scripts': [],
        'has_cargo': False,
        'has_requirements': False,
        'has_pyproject': False,
        'has_makefile': False,
        'has_tsconfig': False,
        'is_ts_strict': False,
        'has_readme': False,
        'readme_length': 0,
        'has_env_file': False,
        'has_env_example': False,
        'hardcoded_secrets_found': [],
        'dangerous_calls': [],
        'try_catch_count': 0,
        'typing_hints_count': 0,
        'total_loc': 0,
        'empty_project': False,
    }

    if not os.path.exists(project_path):
        audit['empty_project'] = True
        return audit

    # Check root level configs
    for f in os.listdir(project_path):
        fp = os.path.join(project_path, f)
        fl = f.lower()
        if fl == 'dockerfile' or fl.startswith('dockerfile.'):
            audit['has_docker'] = True
        if 'docker-compose' in fl:
            audit['has_docker_compose'] = True
            audit['has_docker'] = True
        if fl == 'package.json' and os.path.isfile(fp):
            audit['has_package_json'] = True
            try:
                with open(fp, 'r', encoding='utf-8', errors='ignore') as jf:
                    pkg = json.load(jf)
                    audit['package_scripts'] = list(pkg.get('scripts', {}).keys())
            except:
                pass
        if fl == 'cargo.toml':
            audit['has_cargo'] = True
        if fl in ('requirements.txt', 'pipfile'):
            audit['has_requirements'] = True
        if fl == 'pyproject.toml':
            audit['has_pyproject'] = True
        if fl in ('makefile', 'gnumakefile'):
            audit['has_makefile'] = True
        if fl == 'tsconfig.json':
            audit['has_tsconfig'] = True
            try:
                with open(fp, 'r', encoding='utf-8', errors='ignore') as tj:
                    tcontent = tj.read()
                    if '"strict": true' in tcontent or "'strict': true" in tcontent:
                        audit['is_ts_strict'] = True
            except:
                pass
        if 'readme' in fl and os.path.isfile(fp):
            audit['has_readme'] = True
            try:
                audit['readme_length'] = os.path.getsize(fp)
            except:
                pass
        if fl.startswith('.env') and not fl.endswith('.example') and not fl.endswith('.template'):
            audit['has_env_file'] = True
        if '.env.example' in fl or '.env.sample' in fl or '.env.template' in fl:
            audit['has_env_example'] = True

    # Traverse all files (excluding node_modules, build targets, git, etc.)
    code_extensions = {
        '.py': 'Python', '.ts': 'TypeScript', '.tsx': 'TypeScript (React)',
        '.js': 'JavaScript', '.jsx': 'JavaScript (React)', '.rs': 'Rust',
        '.c': 'C', '.cpp': 'C++', '.h': 'C/C++ Header', '.hpp': 'C++ Header',
        '.swift': 'Swift', '.kt': 'Kotlin', '.java': 'Java', '.dart': 'Dart',
        '.go': 'Go', '.php': 'PHP', '.sh': 'Shell', '.bat': 'Batch',
        '.ps1': 'PowerShell', '.html': 'HTML', '.css': 'CSS', '.scss': 'SCSS',
        '.sql': 'SQL'
    }

    walk_count = 0
    for r, dirs, files in os.walk(project_path):
        dirs[:] = [d for d in dirs if d not in (
            'node_modules', '.git', 'target', '__pycache__', '.next', 'dist', 
            'build', '.venv', 'venv', 'vendor', '.idea', '.vscode', 'obj', 'bin'
        )]
        if '.github' in r and 'workflows' in r:
            audit['has_ci_cd'] = True

        for file in files:
            audit['total_files'] += 1
            file_path = os.path.join(r, file)
            fl = file.lower()
            try:
                fsize = os.path.getsize(file_path)
                audit['total_size_kb'] += fsize / 1024
            except:
                fsize = 0

            ext = os.path.splitext(file)[1].lower()

            if ('test' in fl or 'spec' in fl or 'mock' in fl) and ext in code_extensions:
                audit['has_tests'] = True
                audit['test_files_count'] += 1

            if ext in code_extensions:
                audit['code_files'] += 1
                lang = code_extensions[ext]
                audit['languages'][lang] = audit['languages'].get(lang, 0) + 1

                # Inspect source code contents (limit to < 1MB files)
                if fsize < 1024 * 1024:
                    try:
                        with open(file_path, 'r', encoding='utf-8', errors='ignore') as fsrc:
                            lines = fsrc.readlines()
                            audit['total_loc'] += len(lines)
                            content = "".join(lines)

                            # Check for secrets
                            for pat in SECRET_PATTERNS:
                                m = pat.search(content)
                                if m:
                                    snippet = m.group(0)[:40]
                                    if 'dummy' not in snippet.lower() and 'test' not in snippet.lower() and 'fake' not in snippet.lower() and 'placeholder' not in snippet.lower() and 'xxx' not in snippet.lower():
                                        audit['hardcoded_secrets_found'].append(f"{file}: {snippet}...")

                            # Check dangerous patterns
                            for pat in DANGEROUS_PATTERNS:
                                m = pat.search(content)
                                if m:
                                    audit['dangerous_calls'].append(f"{file}: {m.group(0)}")

                            # Try catch count
                            audit['try_catch_count'] += len(re.findall(r'\b(try\s*\{|except\b|catch\s*\(|catch\s*\{)', content))
                            # Type hints (Python def foo(...) -> or TS : string)
                            audit['typing_hints_count'] += len(re.findall(r'(:\s*(string|number|boolean|any|void|[A-Z][a-zA-Z0-9]+)|->\s*[A-Z][a-zA-Z0-9]+)', content))
                    except Exception as e:
                        pass

    if audit['total_files'] == 0:
        audit['empty_project'] = True

    return audit

print("Deep code auditor loaded.")
