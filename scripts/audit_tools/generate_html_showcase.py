# -*- coding: utf-8 -*-
"""
Script to generate the aesthetic HTML showcase portfolio for all 58 projects
"""
import json
import os
import sys

sys.stdout.reconfigure(encoding='utf-8')

# Load the database
db_path = os.path.join(os.path.dirname(__file__), 'projects_database.json')
if not os.path.exists(db_path):
    db_path = r'e:\Reste\PROJET_PERSO\07_PORTFOLIO_ET_DOCS\projects_database.json'
with open(db_path, 'r', encoding='utf-8') as f:
    projects = json.load(f)

# Standalone documents info
standalone_docs = [
    {
        "filename": "Contrat_Copine.txt",
        "title": "Pacte de Couple & Convention Personnelle",
        "tagline": "Charte relationnelle et accord de vie commune rédigé avec humour, tendresse et précision d'engagement.",
        "description": "Document personnel et conventionnel structurant la vie à deux, les règles de respect mutuel, les rituels partagés, la gestion des compromis et les projets d'avenir.",
        "type": "Texte / Contrat personnel"
    },
    {
        "filename": "Reecritur.tsx",
        "title": "Composant React de Réécriture Assistée",
        "tagline": "Composant interactif complet en React & TypeScript pour l'analyse lexicale, la suggestion de synonymes et la réécriture textuelle.",
        "description": "Composant d'interface moderne doté d'outils d'analyse stylistique en direct, comptage de mots/caractères, surlignage des répétitions et suggestions d'amélioration de style.",
        "type": "Code source React / TypeScript"
    },
    {
        "filename": "Stylo_Podcast.md",
        "title": "Le Stylo — Conducteur & Script Podcast",
        "tagline": "Concept narratif, univers sonore et conducteur de script d'un podcast littéraire et philosophique original.",
        "description": "Dossier créatif complet définissant le ton éditorial, la bible d'écriture, les transitions musicales et le déroulé d'épisodes explorant le pouvoir de l'écriture manuscrite.",
        "type": "Dossier créatif / Scénario"
    },
    {
        "filename": "PatrickEudes.txt",
        "title": "Fiche Contact & Investigation Réseau",
        "tagline": "Notes de cadrage, profil et repères de contact professionnel.",
        "description": "Fiche de synthèse regroupant des coordonnées, notes d'échanges et éléments d'analyse relationnelle dans le cadre d'un suivi de projet.",
        "type": "Documentation / Notes"
    },
    {
        "filename": "Update.txt",
        "title": "Journal des Mises à Jour du Répertoire",
        "tagline": "Changelog textuel répertoriant les ajouts et évolutions de l'espace de travail.",
        "description": "Historique chronologique des synchronisations, correctifs et jalons de développement de l'ensemble des sous-dossiers.",
        "type": "Changelog / Log"
    }
]

# Embed JSON data safely into HTML
total_projects = len(projects)
numeric_scores = [float(p.get("sales_index", 0) or 0) for p in projects]
avg_sales = round(sum(numeric_scores) / max(1, len(numeric_scores)))
pro_scores = [float(p.get("pro_score", 0) or 0) for p in projects]
avg_pro = round(sum(pro_scores) / max(1, len(pro_scores)))

CAT_LABELS = [
    ("01_APPLICATIONS_DESKTOP", "Desktop"),
    ("02_APPLICATIONS_MOBILES", "Mobile"),
    ("03_WEB_ET_JEUX", "Web & Jeux"),
    ("04_PROJETS_ENTREPRISE_ET_3D", "Entreprise & 3D"),
    ("05_HARDWARE_IOT_ET_CALCULATRICES", "Hardware & IoT"),
    ("06_EXTENSIONS_ET_SCRIPTS", "Scripts & Sécu"),
    ("07_PORTFOLIO_ET_DOCS", "Docs & Vault"),
    ("08_ARCHIVES_ET_DIVERS", "Archives"),
]
cat_counts = {k: sum(1 for p in projects if p.get("category_folder") == k) for k, _ in CAT_LABELS}
cat_buttons_html = "\n".join(
    f'                <button class="category-btn px-3.5 py-1.5 rounded-lg font-medium whitespace-nowrap bg-slate-850 hover:bg-slate-800 text-slate-300 border border-slate-800 transition" data-category="{k}">{label} ({cat_counts[k]})</button>'
    for k, label in CAT_LABELS
)

projects_json = json.dumps(projects, ensure_ascii=False)
standalone_json = json.dumps(standalone_docs, ensure_ascii=False)

html_content = f"""<!DOCTYPE html>
<html lang="fr" class="dark scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hub & Portfolio Exécutif — {total_projects} Projets Personnels</title>
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {{
            darkMode: 'class',
            theme: {{
                extend: {{
                    colors: {{
                        slate: {{
                            850: '#151f33',
                            950: '#070b14',
                        }},
                        accent: {{
                            500: '#6366f1',
                            600: '#4f46e5',
                            glow: 'rgba(99, 102, 241, 0.25)'
                        }}
                    }},
                    fontFamily: {{
                        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
                        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
                    }}
                }}
            }}
        }}
    </script>
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        body {{
            font-family: 'Plus Jakarta Sans', sans-serif;
            background-color: #070b14;
            color: #f1f5f9;
        }}
        .glass-card {{
            background: rgba(15, 23, 42, 0.75);
            backdrop-filter: blur(12px);
            border: 1px solid rgba(51, 65, 85, 0.5);
        }}
        .glass-card:hover {{
            border-color: rgba(99, 102, 241, 0.6);
            box-shadow: 0 10px 30px -10px rgba(99, 102, 241, 0.25);
        }}
        .badge-glow {{
            box-shadow: 0 0 15px currentColor;
        }}
        .custom-scrollbar::-webkit-scrollbar {{
            width: 8px;
            height: 8px;
        }}
        .custom-scrollbar::-webkit-scrollbar-track {{
            background: #0f172a;
        }}
        .custom-scrollbar::-webkit-scrollbar-thumb {{
            background: #334155;
            border-radius: 4px;
        }}
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {{
            background: #475569;
        }}
        /* Animation fade */
        @keyframes fadeIn {{
            from {{ opacity: 0; transform: translateY(8px); }}
            to {{ opacity: 1; transform: translateY(0); }}
        }}
        .animate-fade-in {{
            animation: fadeIn 0.25s ease-out forwards;
        }}
    </style>
</head>
<body class="min-h-screen custom-scrollbar selection:bg-indigo-500 selection:text-white">

    <!-- Ambient background light effects -->
    <div class="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div class="absolute -top-40 left-1/4 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[140px]"></div>
        <div class="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[140px]"></div>
        <div class="absolute bottom-10 left-10 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[140px]"></div>
    </div>

    <!-- MAIN WRAPPER -->
    <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">

        <!-- HEADER HERO -->
        <header class="mb-10 text-center sm:text-left border-b border-slate-800/80 pb-8">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-3">
                        <span class="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
                        CATALOGUE EXÉCUTIF & SOUVERAIN
                    </div>
                    <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                        Portfolio des <span class="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">{total_projects} Projets</span>
                    </h1>
                    <p class="mt-2 text-base sm:text-lg text-slate-400 max-w-3xl">
                        Tableau de bord exhaustif des projets du répertoire : synthèse en une ligne, analyse de scalabilité, indice de vente sur 100, dépôts GitHub privés/publics et commandes précises de déploiement.
                    </p>
                </div>
                <!-- Action Zip button -->
                <div class="flex flex-col sm:flex-row items-center gap-3">
                    <a href="#mega-zip-section" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/30 transition-all duration-200">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                        <span>Archive Mega ZIP</span>
                    </a>
                </div>
            </div>

            <!-- KEY STATS METRICS -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
                <div class="glass-card rounded-2xl p-4 border border-slate-800">
                    <div class="text-xs font-medium text-slate-400 uppercase tracking-wider">Projets Référencés</div>
                    <div class="text-2xl sm:text-3xl font-extrabold text-white mt-1">{total_projects}</div>
                    <div class="text-xs text-indigo-400 mt-1">100% sous Git & GitHub</div>
                </div>
                <div class="glass-card rounded-2xl p-4 border border-slate-800">
                    <div class="text-xs font-medium text-slate-400 uppercase tracking-wider">Score Vente Moyen</div>
                    <div class="text-2xl sm:text-3xl font-extrabold text-emerald-400 mt-1">{avg_sales} <span class="text-sm font-normal text-slate-400">/ 100</span></div>
                    <div class="text-xs text-emerald-400/80 mt-1">Audit Pro moyen : {avg_pro}/100</div>
                </div>
                <div class="glass-card rounded-2xl p-4 border border-slate-800">
                    <div class="text-xs font-medium text-slate-400 uppercase tracking-wider">Domaines Couverts</div>
                    <div class="text-2xl sm:text-3xl font-extrabold text-purple-400 mt-1">8 Pôles</div>
                    <div class="text-xs text-purple-400/80 mt-1">SaaS, Mobile, Cyber, IoT...</div>
                </div>
                <div class="glass-card rounded-2xl p-4 border border-slate-800">
                    <div class="text-xs font-medium text-slate-400 uppercase tracking-wider">Conformité 2026</div>
                    <div class="text-2xl sm:text-3xl font-extrabold text-blue-400 mt-1">Factur-X</div>
                    <div class="text-xs text-blue-400/80 mt-1">Prêt pour la réforme française</div>
                </div>
            </div>
        </header>

        <!-- CONTROLS: SEARCH, FILTERS & SORT -->
        <div class="mb-8 space-y-4">
            <!-- Search bar -->
            <div class="flex flex-col sm:flex-row gap-3">
                <div class="relative flex-1">
                    <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    </div>
                    <input type="text" id="searchInput" placeholder="Rechercher par nom, mot-clé, technologie (ex: Rust, Factur-X, iOS, Python, Teams)..." class="w-full pl-10 pr-4 py-3 bg-slate-900/90 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm transition">
                </div>
                <!-- Sort dropdown -->
                <div class="w-full sm:w-64">
                    <select id="sortSelect" class="w-full py-3 px-4 bg-slate-900/90 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer">
                        <option value="sales-desc">Trier : Indice de vente (Décroissant)</option>
                        <option value="sales-asc">Trier : Indice de vente (Croissant)</option>
                        <option value="name-asc">Trier : Nom (A → Z)</option>
                        <option value="category">Trier : Par Catégorie</option>
                    </select>
                </div>
            </div>

            <!-- Categories Chips Filter -->
            <div class="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar text-xs">
                <button class="category-btn active px-3.5 py-1.5 rounded-lg font-medium whitespace-nowrap bg-indigo-600 text-white transition" data-category="ALL">
                    Tous les projets ({total_projects})
                </button>
{cat_buttons_html}
            </div>
        </div>

        <!-- ACTIVE PROJECTS COUNT BADGE -->
        <div class="flex items-center justify-between text-xs text-slate-400 mb-6">
            <div>
                Affichage de <span id="displayedCount" class="font-bold text-white">{total_projects}</span> projets sur {total_projects}
            </div>
            <div class="text-slate-500 italic">
                Cliquez sur un projet pour afficher la description complète, les objectifs, les bugs et les commandes d'installation.
            </div>
        </div>

        <!-- PROJECTS GRID -->
        <div id="projectsGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <!-- Dynamically populated by JavaScript -->
        </div>

        <!-- STANDALONE DOCUMENTS SECTION -->
        <section class="mt-16 pt-12 border-t border-slate-800/80">
            <div class="mb-6">
                <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 mb-2">
                    DOCUMENTS & SCRIPTS INDÉPENDANTS
                </div>
                <h2 class="text-2xl font-bold text-white">Fichiers Singuliers & Créations à la Racine</h2>
                <p class="text-sm text-slate-400">Éléments textuels, narratifs, juridiques et composants isolés situés à la racine du répertoire.</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="standaloneGrid">
                <!-- Dynamically populated -->
            </div>
        </section>

        <!-- MEGA ZIP SECTION -->
        <section id="mega-zip-section" class="mt-16 pt-12 border-t border-slate-800/80">
            <div class="glass-card rounded-3xl p-6 sm:p-8 border border-indigo-500/30 bg-gradient-to-br from-indigo-950/40 via-slate-900/90 to-purple-950/40 shadow-2xl relative overflow-hidden">
                <div class="absolute -right-20 -bottom-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

                <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
                    <div class="space-y-3 max-w-3xl">
                        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            ARCHIVE SOUVERAINE NETTOYÉE
                        </div>
                        <h2 class="text-2xl sm:text-3xl font-extrabold text-white">
                            Mega Archive ZIP Prête : Tous Vos Projets Épurés
                        </h2>
                        <p class="text-sm sm:text-base text-slate-300 leading-relaxed">
                            Une archive complète regroupant chaque projet de votre répertoire a été générée. Tous les dossiers lourds et superflus ont été automatiquement exclus : <code class="text-indigo-300 font-mono text-xs bg-slate-900/80 px-1.5 py-0.5 rounded">node_modules</code>, <code class="text-indigo-300 font-mono text-xs bg-slate-900/80 px-1.5 py-0.5 rounded">.git</code>, dépôts de build <code class="text-indigo-300 font-mono text-xs bg-slate-900/80 px-1.5 py-0.5 rounded">target</code> Rust, caches Python <code class="text-indigo-300 font-mono text-xs bg-slate-900/80 px-1.5 py-0.5 rounded">__pycache__</code>, fichiers <code class="text-indigo-300 font-mono text-xs bg-slate-900/80 px-1.5 py-0.5 rounded">.next</code>, <code class="text-indigo-300 font-mono text-xs bg-slate-900/80 px-1.5 py-0.5 rounded">dist</code> et fichiers temporaires.
                        </p>
                        <div class="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-400">
                            <span class="flex items-center gap-1.5 text-emerald-400 font-medium">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                                58 Projets inclus à 100%
                            </span>
                            <span class="flex items-center gap-1.5 text-emerald-400 font-medium">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                                Zéro giga inutile
                            </span>
                            <span class="flex items-center gap-1.5 text-indigo-300 font-mono">
                                Fichier : MEGA_PROJETS_ARCHIVE.zip
                            </span>
                        </div>
                    </div>

                    <div class="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                        <button onclick="copyZipPath()" class="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm bg-white text-slate-950 hover:bg-slate-200 shadow-xl transition active:scale-95">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
                            <span id="copyZipBtnText">Copier le chemin absolu du ZIP</span>
                        </button>
                        <div class="text-center text-xs text-slate-400 font-mono">
                            e:\\Reste\\PROJET_PERSO\\MEGA_PROJETS_ARCHIVE.zip
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- FOOTER -->
        <footer class="mt-16 text-center text-xs text-slate-500 py-6 border-t border-slate-900">
            Projet Perso Portfolio • Synthèse exécutée avec précision • Conforme écosystème Windows & Web • 2026
        </footer>
    </div>

    <!-- MODAL POPUP DIALOG -->
    <div id="projectModal" class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md hidden opacity-0 transition-opacity duration-200">
        <div class="relative w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-200 custom-scrollbar">

            <!-- Modal Header -->
            <div class="sticky top-0 z-20 flex items-start justify-between p-6 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
                <div class="space-y-1.5 pr-8">
                    <div class="flex flex-wrap items-center gap-2">
                        <span id="modalCategory" class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                            Catégorie
                        </span>
                        <span id="modalStatus" class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            Statut
                        </span>
                    </div>
                    <h2 id="modalTitle" class="text-xl sm:text-2xl font-black text-white tracking-tight">Nom du Projet</h2>
                    <p id="modalTagline" class="text-sm text-indigo-300 font-medium leading-snug">Ligne explicative du projet</p>
                </div>
                <!-- Close Button -->
                <button onclick="closeModal()" class="shrink-0 p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
            </div>

            <!-- Modal Body (Scrollable) -->
            <div class="p-6 space-y-8 overflow-y-auto custom-scrollbar text-sm leading-relaxed">

                <!-- SCORE & SALES OVERVIEW -->
                <div class="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-850 to-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div class="text-xs font-bold uppercase tracking-wider text-slate-400">Indice de Vente & Potentiel Marché</div>
                        <p id="modalSalesAnalysis" class="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">Analyse commerciale du projet...</p>
                    </div>
                    <div class="flex items-center gap-3 shrink-0">
                        <div class="text-right">
                            <div class="text-3xl font-black text-white" id="modalSalesIndexNumber">88</div>
                            <div class="text-[10px] text-slate-400 uppercase font-semibold">sur 100</div>
                        </div>
                        <div id="modalScoreBadge" class="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-lg">
                            88
                        </div>
                    </div>
                </div>

                <!-- DESCRIPTION, OBJECTIFS & AVANTAGES -->
                <div class="space-y-3">
                    <h3 class="text-base font-bold text-white flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-indigo-500"></span>
                        Description, Objectifs & Avantages de l'App
                    </h3>
                    <p id="modalDescription" class="text-slate-300 leading-relaxed"></p>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                        <div class="p-4 rounded-xl bg-slate-850/80 border border-slate-800">
                            <h4 class="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                                Objectifs Clés
                            </h4>
                            <p id="modalObjectives" class="text-xs text-slate-300 leading-relaxed"></p>
                        </div>
                        <div class="p-4 rounded-xl bg-slate-850/80 border border-slate-800">
                            <h4 class="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                Avantages Majeurs
                            </h4>
                            <p id="modalBenefits" class="text-xs text-slate-300 leading-relaxed"></p>
                        </div>
                    </div>
                </div>

                <!-- SCALABILITÉ & ARCHITECTURE -->
                <div class="space-y-3">
                    <h3 class="text-base font-bold text-white flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-purple-500"></span>
                        La Scalabilité & Résilience Technique
                    </h3>
                    <div class="p-4 rounded-xl bg-slate-850/80 border border-slate-800">
                        <p id="modalScalability" class="text-slate-300 text-xs sm:text-sm leading-relaxed"></p>
                    </div>
                </div>

                <!-- PISTES D'AMÉLIORATIONS -->
                <div class="space-y-3">
                    <h3 class="text-base font-bold text-white flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-blue-500"></span>
                        Pistes d'Améliorations (Roadmap)
                    </h3>
                    <ul id="modalImprovements" class="space-y-2 text-xs sm:text-sm text-slate-300">
                        <!-- Populated by JS -->
                    </ul>
                </div>

                <!-- BUGS CONNUS À CE JOUR -->
                <div class="space-y-3">
                    <h3 class="text-base font-bold text-amber-400 flex items-center gap-2">
                        <svg class="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                        Bugs Connus à ce Jour & Limitations
                    </h3>
                    <ul id="modalBugs" class="space-y-2 text-xs sm:text-sm text-amber-200/90 bg-amber-950/20 border border-amber-500/20 p-4 rounded-xl">
                        <!-- Populated by JS -->
                    </ul>
                </div>

                <!-- PROCESSUS D'INSTALLATION ET LANCEMENT PRÉCIS -->
                <div class="space-y-3">
                    <div class="flex items-center justify-between">
                        <h3 class="text-base font-bold text-white flex items-center gap-2">
                            <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                            Processus d'Installation et de Lancement Précis
                        </h3>
                        <button onclick="copyInstallCommand()" class="text-xs px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium flex items-center gap-1.5 transition">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
                            <span id="copyInstallBtnText">Copier</span>
                        </button>
                    </div>
                    <div class="relative group">
                        <pre id="modalInstallCode" class="p-4 rounded-xl bg-slate-950 text-indigo-200 font-mono text-xs overflow-x-auto border border-slate-800 custom-scrollbar leading-relaxed"></pre>
                    </div>
                </div>

                <!-- TECH STACK -->
                <div class="pt-2 border-t border-slate-800">
                    <div class="text-xs font-semibold text-slate-400 mb-2">Technologies & Dépendances :</div>
                    <div id="modalTechStack" class="flex flex-wrap gap-2">
                        <!-- Tech badges -->
                    </div>
                </div>

            </div>

            <!-- Modal Footer -->
            <div class="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span id="modalFolderReference" class="font-mono text-indigo-400">e:\\Reste\\PROJET_PERSO\\...</span>
                <button onclick="closeModal()" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold transition">
                    Fermer
                </button>
            </div>

        </div>
    </div>

    <!-- JAVASCRIPT LOGIC -->
    <script>
        const projectsData = {projects_json};
        const standaloneData = {standalone_json};

        let currentCategory = 'ALL';
        let searchQuery = '';
        let currentSort = 'sales-desc';

        // Render projects
        function renderProjects() {{
            const grid = document.getElementById('projectsGrid');
            grid.innerHTML = '';

            let filtered = projectsData.filter(p => {{
                const matchCategory = (currentCategory === 'ALL' || p.category_folder === currentCategory || p.category === currentCategory);
                const query = searchQuery.toLowerCase();
                const matchSearch = !query || 
                    (p.name || '').toLowerCase().includes(query) ||
                    (p.tagline || '').toLowerCase().includes(query) ||
                    (p.description || '').toLowerCase().includes(query) ||
                    (p.category || '').toLowerCase().includes(query) ||
                    (p.category_folder || '').toLowerCase().includes(query) ||
                    (p.tech_stack || []).some(t => t.toLowerCase().includes(query));
                return matchCategory && matchSearch;
            }});

            // Sorting
            if (currentSort === 'sales-desc') {{
                filtered.sort((a, b) => b.sales_index - a.sales_index);
            }} else if (currentSort === 'sales-asc') {{
                filtered.sort((a, b) => a.sales_index - b.sales_index);
            }} else if (currentSort === 'name-asc') {{
                filtered.sort((a, b) => a.name.localeCompare(b.name));
            }} else if (currentSort === 'category') {{
                filtered.sort((a, b) => a.category.localeCompare(b.category));
            }}

            document.getElementById('displayedCount').textContent = filtered.length;

            if (filtered.length === 0) {{
                grid.innerHTML = `
                    <div class="col-span-full text-center py-12 text-slate-500">
                        <svg class="w-12 h-12 mx-auto mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        <p class="text-base font-semibold">Aucun projet ne correspond à votre recherche</p>
                        <p class="text-xs text-slate-600 mt-1">Essayez un autre mot-clé ou réinitialisez les filtres.</p>
                    </div>
                `;
                return;
            }}

            filtered.forEach(project => {{
                // Determine score color badge
                let scoreColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
                if (project.sales_index < 70) {{
                    scoreColor = 'text-amber-400 bg-amber-500/10 border-amber-500/30';
                }} else if (project.sales_index < 85) {{
                    scoreColor = 'text-blue-400 bg-blue-500/10 border-blue-500/30';
                }}

                const card = document.createElement('div');
                card.className = 'glass-card rounded-2xl p-5 border cursor-pointer transition-all duration-300 flex flex-col justify-between group animate-fade-in hover:-translate-y-1';
                card.onclick = () => openModal(project.id);

                card.innerHTML = `
                    <div>
                        <div class="flex items-center justify-between gap-2 mb-3">
                            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-800 text-indigo-300 border border-slate-700">
                                ${{project.category}}
                            </span>
                            <div class="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-black border ${{scoreColor}}">
                                <span>${{project.sales_index}}</span>
                                <span class="text-[10px] font-normal opacity-70">/100</span>
                            </div>
                        </div>

                        <h3 class="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
                            ${{project.name}}
                        </h3>

                        <!-- Single Explanatory Line (Tagline) -->
                        <p class="text-xs font-medium text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                            ${{project.tagline}}
                        </p>
                    </div>

                    <div class="mt-4 pt-3 border-t border-slate-800/80">
                        <div class="flex flex-wrap gap-1.5 mb-3">
                            ${{project.tech_stack.slice(0, 3).map(tech => `
                                <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                                    ${{tech}}
                                </span>
                            `).join('')}}
                            ${{project.tech_stack.length > 3 ? `
                                <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-500">
                                    +${{project.tech_stack.length - 3}}
                                </span>
                            ` : ''}}
                        </div>

                        <div class="flex items-center justify-between text-xs text-indigo-400 group-hover:text-indigo-300 font-semibold pt-1">
                            <span>${{project.github_url ? (project.is_private ? '🔒 Dépôt privé' : '🌐 Dépôt public') : 'Voir l\'analyse'}}</span>
                            <svg class="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                        </div>
                    </div>
                `;
                grid.appendChild(card);
            }});
        }}

        // Render standalone documents
        function renderStandalone() {{
            const grid = document.getElementById('standaloneGrid');
            grid.innerHTML = '';

            standaloneData.forEach(doc => {{
                const el = document.createElement('div');
                el.className = 'glass-card rounded-2xl p-5 border border-slate-800 hover:border-purple-500/50 transition';
                el.innerHTML = `
                    <div class="flex items-center justify-between text-xs text-slate-400 mb-2">
                        <span class="font-mono text-purple-400 font-semibold">${{doc.filename}}</span>
                        <span class="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-300">${{doc.type}}</span>
                    </div>
                    <h3 class="text-base font-bold text-white">${{doc.title}}</h3>
                    <p class="text-xs text-indigo-300 font-medium mt-1">${{doc.tagline}}</p>
                    <p class="text-xs text-slate-400 mt-2 leading-relaxed">${{doc.description}}</p>
                `;
                grid.appendChild(el);
            }});
        }}

        // Modal Logic
        function openModal(projectId) {{
            const p = projectsData.find(item => item.id === projectId);
            if (!p) return;

            document.getElementById('modalCategory').textContent = p.category;
            document.getElementById('modalStatus').textContent = p.status;
            document.getElementById('modalTitle').textContent = p.name;
            document.getElementById('modalTagline').textContent = p.tagline;
            document.getElementById('modalSalesAnalysis').textContent = p.sales_analysis;
            document.getElementById('modalSalesIndexNumber').textContent = p.sales_index;
            document.getElementById('modalScoreBadge').textContent = p.sales_index;

            // Score badge color
            const badge = document.getElementById('modalScoreBadge');
            if (p.sales_index >= 85) {{
                badge.className = 'w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-lg';
            }} else if (p.sales_index >= 70) {{
                badge.className = 'w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl bg-blue-500/20 text-blue-400 border border-blue-500/40 shadow-lg';
            }} else {{
                badge.className = 'w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-lg';
            }}

            document.getElementById('modalDescription').textContent = p.description || '';
            const fmtField = v => Array.isArray(v) ? v.join(' • ') : (v || '');
            document.getElementById('modalObjectives').textContent = fmtField(p.objectives);
            document.getElementById('modalBenefits').textContent = fmtField(p.benefits);
            document.getElementById('modalScalability').textContent = p.scalability || '';

            // Improvements list
            const impList = document.getElementById('modalImprovements');
            impList.innerHTML = p.improvements.map(imp => `
                <li class="flex items-start gap-2">
                    <svg class="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                    <span>${{imp}}</span>
                </li>
            `).join('');

            // Bugs list
            const bugList = document.getElementById('modalBugs');
            bugList.innerHTML = p.known_bugs.map(bug => `
                <li class="flex items-start gap-2">
                    <span class="text-amber-400 shrink-0 mt-0.5">•</span>
                    <span>${{bug}}</span>
                </li>
            `).join('');

            // Install code
            document.getElementById('modalInstallCode').textContent = p.install_process;

            // Tech stack badges
            const techContainer = document.getElementById('modalTechStack');
            techContainer.innerHTML = p.tech_stack.map(tech => `
                <span class="px-2.5 py-1 rounded-lg text-xs font-mono bg-slate-950 text-indigo-300 border border-slate-800">
                    ${{tech}}
                </span>
            `).join('');

            const folderPath = p.category_folder ? ('e:\\\\Reste\\\\PROJET_PERSO\\\\' + p.category_folder + '\\\\' + p.id) : ('e:\\\\Reste\\\\PROJET_PERSO\\\\' + p.id);
            const refEl = document.getElementById('modalFolderReference');
            if (p.github_url) {{
                const badgeTxt = p.is_private ? '🔒 GitHub Privé' : '🌐 GitHub Public';
                refEl.innerHTML = `${{folderPath}} &nbsp;|&nbsp; <a href="${{p.github_url}}" target="_blank" rel="noopener" class="underline text-emerald-400 hover:text-emerald-300">${{badgeTxt}}</a>`;
            }} else {{
                refEl.textContent = folderPath;
            }}

            // Show modal
            const modal = document.getElementById('projectModal');
            modal.classList.remove('hidden');
            setTimeout(() => {{
                modal.classList.remove('opacity-0');
            }}, 10);
            document.body.classList.add('overflow-hidden');
        }}

        function closeModal() {{
            const modal = document.getElementById('projectModal');
            modal.classList.add('opacity-0');
            setTimeout(() => {{
                modal.classList.add('hidden');
                document.body.classList.remove('overflow-hidden');
            }}, 200);
        }}

        // Copy Install command
        function copyInstallCommand() {{
            const code = document.getElementById('modalInstallCode').textContent;
            navigator.clipboard.writeText(code).then(() => {{
                const btn = document.getElementById('copyInstallBtnText');
                const orig = btn.textContent;
                btn.textContent = 'Copié !';
                setTimeout(() => {{
                    btn.textContent = orig;
                }}, 2000);
            }});
        }}

        // Copy Zip absolute path
        function copyZipPath() {{
            const path = 'e:\\\\Reste\\\\PROJET_PERSO\\\\MEGA_PROJETS_ARCHIVE.zip';
            navigator.clipboard.writeText(path).then(() => {{
                const btn = document.getElementById('copyZipBtnText');
                const orig = btn.textContent;
                btn.textContent = 'Chemin Copié dans le Presse-Papier !';
                setTimeout(() => {{
                    btn.textContent = orig;
                }}, 2500);
            }});
        }}

        // Event Listeners
        document.getElementById('searchInput').addEventListener('input', (e) => {{
            searchQuery = e.target.value;
            renderProjects();
        }});

        document.getElementById('sortSelect').addEventListener('change', (e) => {{
            currentSort = e.target.value;
            renderProjects();
        }});

        // Category filter buttons
        document.querySelectorAll('.category-btn').forEach(btn => {{
            btn.addEventListener('click', () => {{
                document.querySelectorAll('.category-btn').forEach(b => {{
                    b.classList.remove('active', 'bg-indigo-600', 'text-white');
                    b.classList.add('bg-slate-850', 'text-slate-300');
                }});
                btn.classList.add('active', 'bg-indigo-600', 'text-white');
                btn.classList.remove('bg-slate-850', 'text-slate-300');
                currentCategory = btn.getAttribute('data-category');
                renderProjects();
            }});
        }});

        // Close on escape
        document.addEventListener('keydown', (e) => {{
            if (e.key === 'Escape') closeModal();
        }});

        // Close on backdrop click
        document.getElementById('projectModal').addEventListener('click', (e) => {{
            if (e.target.id === 'projectModal') closeModal();
        }});

        // Initial render
        renderProjects();
        renderStandalone();
    </script>
</body>
</html>
"""

# Write to portfolio_projets.html
output_file = r'e:\Reste\PROJET_PERSO\portfolio_projets.html'
with open(output_file, 'w', encoding='utf-8') as f:
    f.write(html_content)

# Also write to index.html for convenient root access
index_file = r'e:\Reste\PROJET_PERSO\index.html'
with open(index_file, 'w', encoding='utf-8') as f:
    f.write(html_content)

print(f"Aesthetic HTML portfolio generated successfully at:")
print(f"1. {output_file}")
print(f"2. {index_file}")
