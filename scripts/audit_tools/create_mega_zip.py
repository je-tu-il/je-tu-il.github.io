# -*- coding: utf-8 -*-
"""
Script to create the MEGA_PROJETS_ARCHIVE.zip containing all projects
cleanly stripped of node_modules, .git, target, venvs, and useless clutter.
"""
import os
import sys
import zipfile
import time

sys.stdout.reconfigure(encoding='utf-8')

base_dir = r'e:\Reste\PROJET_PERSO'
zip_filename = r'e:\Reste\PROJET_PERSO\MEGA_PROJETS_ARCHIVE.zip'

# If the archive already exists, remove it first to avoid recursive zipping
if os.path.exists(zip_filename):
    try:
        os.remove(zip_filename)
        print("Ancienne archive supprimée.")
    except Exception as e:
        print(f"Avertissement suppression ancienne archive: {e}")

ignored_dirs = {
    'node_modules',
    '.git',
    '.github',  # can keep or ignore, but git stuff is useless clutter
    '.venv',
    'venv',
    'env',
    '__pycache__',
    '.next',
    'dist',
    'build',
    '.cache',
    '.expo',
    '.turbo',
    'target',
    '.pytest_cache',
    '.mypy_cache',
    '.parcel-cache',
    '$RECYCLE.BIN',
    '.idea',
    '.vscode'
}

ignored_exts = {
    '.pyc',
    '.pyo',
    '.pyd',
    '.pdb',
    '.DS_Store'
}

ignored_files = {
    'Thumbs.db',
    'desktop.ini',
    'MEGA_PROJETS_ARCHIVE.zip',
    '_full_readme_dump.json',
    '_scanned_projects.json'
}

start_time = time.time()
files_added = 0
total_raw_bytes = 0

print(f"Création de l'archive : {zip_filename}")
print("Compression en cours avec exclusion stricte de node_modules, build artifacts et fichiers temporaires...")

with zipfile.ZipFile(zip_filename, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zipf:
    for root, dirs, files in os.walk(base_dir):
        # Prune ignored directories in-place
        dirs[:] = [d for d in dirs if d not in ignored_dirs]
        
        for file in files:
            ext = os.path.splitext(file)[1].lower()
            if ext in ignored_exts or file in ignored_files or file.endswith('.tmp'):
                continue
            
            full_path = os.path.join(root, file)
            # Skip the zip file itself if encountered
            if os.path.abspath(full_path) == os.path.abspath(zip_filename):
                continue
                
            rel_path = os.path.relpath(full_path, base_dir)
            try:
                sz = os.path.getsize(full_path)
                zipf.write(full_path, arcname=rel_path)
                files_added += 1
                total_raw_bytes += sz
                
                if files_added % 500 == 0:
                    print(f"  -> {files_added} fichiers compressés...")
            except Exception as e:
                print(f"Erreur sur {rel_path}: {e}")

duration = time.time() - start_time
compressed_size = os.path.getsize(zip_filename)

print("\n" + "="*60)
print("ARCHIVAGE TERMINÉ AVEC SUCCÈS !")
print(f"Fichier de sortie   : {zip_filename}")
print(f"Nombre de fichiers : {files_added} fichiers")
print(f"Taille non compressée : {total_raw_bytes / (1024*1024):.2f} MB")
print(f"Taille finale du ZIP  : {compressed_size / (1024*1024):.2f} MB")
print(f"Taux de compression : {100 * (1 - compressed_size / total_raw_bytes):.1f}%")
print(f"Temps écoulé        : {duration:.1f} secondes")
print("="*60)
