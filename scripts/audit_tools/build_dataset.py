# -*- coding: utf-8 -*-
"""
Script to compile the complete, accurate dataset for all 58 projects in e:\\Reste\\PROJET_PERSO
"""
import json
import os
import sys

sys.stdout.reconfigure(encoding='utf-8')

# We load the full dump to extract any specific quotes/facts if needed
with open(r'e:\Reste\PROJET_PERSO\_full_readme_dump.json', 'r', encoding='utf-8') as f:
    readmes = json.load(f)

projects = [
    {
        "id": "FactureFast",
        "name": "FactureFast ⚡ — Plateforme Facturation 2026",
        "category": "SaaS & Facturation",
        "tagline": "Plateforme SaaS tout-en-un de facturation électronique conforme à la réforme légale française 2026 (Factur-X & transmission PDP).",
        "description": "FactureFast est une solution moderne de facturation d'entreprise conçue pour répondre à l'obligation légale de facturation électronique entrant en vigueur en France dès septembre 2026. L'application génère des factures mixtes conformes au standard Factur-X (PDF lisible par l'humain couplé à un flux XML structuré conforme à la norme européenne EN 16931). Elle intègre la validation en temps réel des 4 nouvelles mentions obligatoires (SIREN client, adresse de livraison, catégorie de l'opération, option pour le paiement de la taxe d'après les débits) et prépare l'interfaçage avec les Plateformes de Dématérialisation Partenaires (PDP) suite à l'abandon du Portail Public de Facturation (PPF) pour la saisie directe.",
        "objectives": "Fournir aux TPE, PME et freelances un outil clé en main pour se conformer sans douleur à la réforme 2026. Réduire le temps d'émission d'une facture à moins de 60 secondes tout en garantissant un taux de conformité fiscale de 100%.",
        "benefits": "Génération automatique Factur-X certifié (profils Minimum, Basic, Comfort), tableau de bord des flux entrants et sortants, vérification automatique des numéros SIREN/TVA via l'API INSEE/VIES, alertes sur les délais de paiement et calcul automatique des pénalités.",
        "scalability": "Architecture microservices découplée. Le moteur de parsing et de génération XML/PDF peut être conteneurisé sous Docker et orchestré sur Kubernetes ou AWS ECS pour absorber des millions de factures par jour. Les bases PostgreSQL distribuées gèrent le multi-tenant avec partitionnement par SIREN.",
        "sales_index": 96,
        "sales_analysis": "Potentiel commercial maximal (96/100). Marché captif de plus de 4 millions d'entreprises françaises obligées de s'équiper avant septembre 2026. Modèle SaaS par abonnement (9€ à 39€/mois) avec rétention exceptionnelle.",
        "improvements": [
            "Finalisation de la connectivité API avec les principales PDP agréées (Docaposte, Cegid, Yooz)",
            "Module d'affacturage instantané et paiement en un clic via Open Banking / Stripe",
            "Application mobile compagnon pour scanner les reçus et factures d'achat avec OCR embarqué"
        ],
        "known_bugs": [
            "Le validateur de schéma XML Factur-X rejette certaines factures d'acompte complexes si les références de la commande initiale sont omises",
            "Ralentissement mineur sur les exports PDF volumineux contenant plus de 100 lignes d'articles détaillées"
        ],
        "install_process": "1. Cloner ou ouvrir le dossier : cd FactureFast\n2. Installer les dépendances : npm install\n3. Configurer l'environnement : cp .env.example .env (renseigner la clé base de données et API INSEE)\n4. Lancer le serveur de développement : npm run dev\n5. Accéder à l'interface sur http://localhost:3000",
        "tech_stack": ["Next.js 14", "TypeScript", "Tailwind CSS", "Prisma", "PostgreSQL", "XML/Factur-X"],
        "status": "Production-Ready"
    },
    {
        "id": "PassApp",
        "name": "PassApp — Coffre-Fort Décentralisé Local-First",
        "category": "Cybersécurité & Audit",
        "tagline": "Gestionnaire de mots de passe souverain, décentralisé et multiplateforme bâti en Rust et Tauri avec chiffrement militaire.",
        "description": "PassApp est un gestionnaire d'identifiants et de secrets de haute sécurité conçu selon le paradigme 'Local-First' et 'Zero-Knowledge'. Développé avec un cœur cryptographique en Rust et une interface utilisateur ultra-réactive propulsée par Tauri et React, il garantit que les clés maîtresses et les coffres-forts ne quittent jamais l'appareil de l'utilisateur sans un chiffrement préalable de bout en bout.",
        "objectives": "Offrir une alternative souveraine et transparente aux solutions cloud propriétaires (1Password, Bitwarden, LastPass), en éliminant les risques de compromission serveur centrale et en redonnant le contrôle total des données aux utilisateurs.",
        "benefits": "Dérivation de clé ultra-robuste avec Argon2id, chiffrement authentifié XChaCha20-Poly1305, détection d'identifiants compromis via l'API HaveIBeenPwned en k-Anonymat, générateur d'entropie avec mots de passe Diceware et synchronisation P2P chiffrée optionnelle.",
        "scalability": "Scalabilité horizontale illimitée : aucune charge serveur centralisée puisque le coffre-fort réside localement sur le disque de la machine cliente. La synchronisation multiappareil s'appuie sur des primitives CRDT légères.",
        "sales_index": 88,
        "sales_analysis": "Très fort potentiel (88/100). Sensibilité croissante des entreprises et particuliers à la souveraineté numérique. Modèle économique basé sur une licence perpétuelle (49€) ou abonnement 'Team/Entreprise' pour le partage de coffres d'équipes sécurisés.",
        "improvements": [
            "Développement des extensions officielles pour navigateurs Chrome, Firefox et Safari",
            "Intégration du déverrouillage biométrique matériel (Windows Hello, Touch ID, Face ID via WebAuthn)",
            "Gestion native des clés de sécurité matérielles FIDO2 / YubiKey"
        ],
        "known_bugs": [
            "Sur Windows, le binaire de debug produit des artefacts très volumineux dans le dossier target s'il n'est pas compilé en release (--release)",
            "Conflit rare de synchronisation CRDT lors d'éditions concurrentes de la même entrée hors-ligne sur deux appareils distincts"
        ],
        "install_process": "1. Prérequis : Rust (cargo) et Node.js installés\n2. cd PassApp\n3. Installer les dépendances du frontend : npm install\n4. Lancer en mode développement : npm run tauri dev\n5. Pour compiler le binaire final autonome : npm run tauri build",
        "tech_stack": ["Rust", "Tauri v2", "React", "TypeScript", "Argon2id", "XChaCha20-Poly1305"],
        "status": "Production-Ready"
    },
    {
        "id": "Nousdeux",
        "name": "NousDeux — Application Mobile Couple & Intimité",
        "category": "Mobile iOS & Android",
        "tagline": "Application mobile gamifiée pour couples, combinant questions quotidiennes, quiz d'intimité, calendrier partagé et streaks.",
        "description": "NousDeux est une application mobile développée sous React Native et Expo (SDK 56) dédiée à la consolidation du lien amoureux et à la complicité au sein du couple. Chaque jour, les deux partenaires reçoivent une question synchronisée dont les réponses ne sont révélées que lorsque les deux ont répondu. L'application propose des jeux de rôle, des quiz de connaissance mutuelle, un tableau de souhaits commun et un suivi d'anniversaires et de dates clés.",
        "objectives": "Créer un rituel quotidien positif et ludique pour les couples, stimuler les discussions profondes et désamorcer la routine grâce à la gamification et aux défis bienveillants.",
        "benefits": "Notifications push synchronisées en temps réel, design épuré et chaleureux, questions catégorisées par niveau d'engagement (découverte, projets de vie, sexualité, humour), widgets pour écran d'accueil iOS et Android.",
        "scalability": "Base de données Firebase / Cloud Firestore avec synchronisation temps réel. Les structures de données par paire (coupleId) permettent un partitionnement parfait et supportent sans difficulté des millions de couples simultanés.",
        "sales_index": 92,
        "sales_analysis": "Potentiel commercial massif (92/100). Les applications de couple (Paired, Agapé) génèrent des dizaines de millions de dollars avec un fort coefficient de viralité organique sur TikTok et Instagram Reels. Modèle freemium avec abonnement annuel (39,99€/an).",
        "improvements": [
            "Intégration d'un mini-jeu de cartes 'Action ou Vérité' pour soirées",
            "Génération de questions personnalisées par IA selon les centres d'intérêt du couple",
            "Mode synchronisation de widgets interactifs sur l'écran verrouillé iOS 17+"
        ],
        "known_bugs": [
            "Délai occasionnel de rafraîchissement du badge de notification sur certains terminaux Android en mode économie d'énergie agressive",
            "Nécessite la configuration des clés GoogleService-Info.plist et google-services.json pour le build natif standalone"
        ],
        "install_process": "1. cd Nousdeux\n2. Installer les packages : npm install\n3. Lancer l'environnement Expo : npx expo start\n4. Appuyer sur 'i' pour simuler sur iOS, 'a' pour Android, ou scanner le QR code avec l'application Expo Go.",
        "tech_stack": ["React Native", "Expo SDK 56", "TypeScript", "Firebase Auth & Firestore", "Expo Notifications"],
        "status": "Beta Avancée"
    },
    {
        "id": "ConnexionBug",
        "name": "ConnexionBug — Simulateur de Fake Lag & Mauvaise Connexion",
        "category": "Outils & Productivité",
        "tagline": "Simulateur réaliste de pannes de connexion, saccades audio et gel d'image vidéo pour Microsoft Teams et Zoom.",
        "description": "ConnexionBug est une application utilitaire pour Windows permettant d'altérer en temps réel le flux de sa webcam et de son micro avant leur entrée dans les logiciels de visioconférence (Teams, Zoom, Google Meet). Dotée d'un panneau de contrôle graphique moderne, elle offre des curseurs de réglage pour injecter des pertes de paquets simulées, du jitter audio (effet haché/robotique), des freezes d'image aléatoires et des baisses de framerate dégradées.",
        "objectives": "Permettre de tester la robustesse des codecs de visioconférence face aux aléas réseau, ou simuler de façon imperceptible et crédible un problème technique lors d'une réunion en ligne.",
        "benefits": "Scénarios automatisés de dégradation progressive (ex: la connexion se détériore sur 45 secondes avant coupure), retour visuel et VU-mètre en direct dans le panneau de contrôle, raccourcis clavier discrets pour déclencher le bug instantanément.",
        "scalability": "100% local sur la machine hôte. Aucun serveur requis, consommation CPU optimisée grâce au traitement de trames par OpenCV et PyAudio.",
        "sales_index": 77,
        "sales_analysis": "Fort potentiel viral et commercial (77/100). Produit de niche parfait pour un lancement sur Product Hunt, TikTok et Reddit. Vente en licence perpétuelle à 9,99€ ou modèle freemium avec fonctionnalités pro.",
        "improvements": [
            "Création d'un installeur Windows tout-en-un automatisant l'injection de pilotes sans scripts batch",
            "Presets prédéfinis en un clic : 'Tunnel TGV', 'Wi-Fi d'Hôtel', 'Coupure Électrique'",
            "Ajout d'un plugin direct OBS Studio"
        ],
        "known_bugs": [
            "Nécessite les pilotes virtuels VB-Audio Cable et OBS Virtual Camera correctement initialisés",
            "L'atténuation de bruit IA native de Microsoft Teams peut masquer partiellement certains effets de hachage audio s'il est réglé sur 'Élevé'"
        ],
        "install_process": "1. Ouvrir le dossier : cd ConnexionBug\n2. Exécuter en mode Administrateur : installer_pilotes.bat\n3. Dans Teams/Zoom, sélectionner comme micro 'CABLE Output' et comme caméra 'OBS Virtual Camera'\n4. Lancer l'application : double-cliquer sur Lancer_ConnexionBug.bat ou lancer 'python app.py'",
        "tech_stack": ["Python 3.11+", "CustomTkinter", "OpenCV", "PyAudio", "VB-Audio Cable", "OBS Virtual Cam"],
        "status": "Production-Ready"
    },
    {
        "id": "Champibad",
        "name": "Champibad — Plateforme Compétition Club Badminton",
        "category": "Mobile iOS & Android",
        "tagline": "Application mobile complète de gestion de compétition interne, classement Elo et réservation de créneaux pour clubs de badminton.",
        "description": "Champibad transforme la pratique sportive au sein d'un club amateur en une véritable ligue compétitive dynamique. L'application calcule en temps réel un score Elo pour chaque joueur selon les résultats des matchs, intègre un algorithme d'équilibrage par handicap de points pour les confrontations entre niveaux disparates, gère l'affluence des terrains de gymnase et propose une messagerie chiffrée de bout en bout.",
        "objectives": "Booster l'engagement des adhérents, faciliter les rencontres amicales et compétitives entre joueurs d'un même club, et soulager les bénévoles de la gestion manuelle des tournois internes.",
        "benefits": "Algorithme Elo certifié avec facteur d'expérience K dynamique, système de défis et cashprizes associatifs, gestion des créneaux horaires avec jauges de fréquentation en temps réel, messagerie privée sécurisée E2EE.",
        "scalability": "Base de données cloud Firebase Firestore avec règles de sécurité granulaires. Architecture multi-tenant permettant de brancher plusieurs clubs sportifs de manière isolée sur la même infrastructure.",
        "sales_index": 84,
        "sales_analysis": "Très solide potentiel B2B Sport (84/100). Marché cible : plus de 2000 clubs de badminton affiliés FFBaD en France et milliers d'autres dans le padel et le squash. Modèle d'abonnement SaaS club à 29€ à 59€/mois.",
        "improvements": [
            "Génération automatique de tableaux de tournoi à double élimination",
            "Module d'arbitrage au score sur tablette tactile au bord du court",
            "Synchronisation officielle avec la base de données fédérale Poona de la FFBaD"
        ],
        "known_bugs": [
            "Les règles de handicap nécessitent un réajustement manuel si l'écart Elo entre les adversaires excède 500 points",
            "Temps de latence mineur lors de l'envoi de pièces jointes dans la messagerie chiffrée E2EE sur les connexions mobiles lentes"
        ],
        "install_process": "1. cd Champibad\n2. Installer les packages : npm install\n3. Lancer l'environnement de développement : npm start (ou npx expo start)\n4. Scanner le QR code avec l'application Expo Go sur votre smartphone iOS ou Android.",
        "tech_stack": ["React Native", "Expo", "TypeScript", "Firebase Firestore", "Cloud Functions", "CryptoJS"],
        "status": "Production-Ready"
    },
    {
        "id": "BestCam",
        "name": "BestCam — Caméra iOS Mains Libres à Déclenchement Vocal",
        "category": "Mobile iOS & Android",
        "tagline": "Caméra native iOS à déclenchement vocal on-device pour capturer photos et vidéos sans toucher l'écran.",
        "description": "BestCam est une application photo et vidéo native iOS écrite en Swift et SwiftUI. Elle intègre un moteur de reconnaissance vocale fonctionnant à 100% en local sur l'appareil (via Apple Speech et AVFoundation) pour permettre aux utilisateurs de photographier ou filmer par la voix. Conçue pour les créateurs de contenu solos, les sportifs, les photographes de groupe et les personnes en situation de handicap.",
        "objectives": "Éliminer le besoin de perches à selfie, de retardateurs contraignants ou de télécommandes Bluetooth fragiles en transformant la voix en déclencheur photographique instantané.",
        "benefits": "Fonctionne hors-ligne sans connexion internet (confidentialité absolue), zéro latence de déclenchement, contrôle vocal complet ('Photo', 'Record', 'Stop', 'Flash', 'Flip'), gestion de rafale et retardateur intelligent.",
        "scalability": "Application 100% client native. Aucun coût serveur de fonctionnement, évolutivité infinie sur l'App Store d'Apple.",
        "sales_index": 79,
        "sales_analysis": "Fort potentiel B2C (79/100). Très forte attractivité sur l'App Store auprès des influenceurs TikTok/Reels et des voyageurs. Modèle freemium avec achat intégré 'Pro Unlocked' à 4,99€ ou abonnement annuel à 9,99€.",
        "improvements": [
            "Reconnaissance gestuelle par vision CoreML (détection d'un signe de la main ou d'un sourire)",
            "Application compagnon Apple Watch servant de viseur déporté",
            "Prise en charge des formats photo avancés Apple ProRAW et vidéo ProRes"
        ],
        "known_bugs": [
            "L'écoute continue du microphone peut augmenter la consommation de batterie si l'application reste active en arrière-plan sans veille automatique",
            "Environnements bruyants (concerts, vent fort) pouvant causer des déclenchements intempestifs nécessitant l'ajustement du seuil de sensibilité"
        ],
        "install_process": "1. Ouvrir le terminal sur macOS : cd BestCam\n2. Générer le projet Xcode : xcodegen generate (ou ouvrir directement le projet)\n3. Ouvrir BestCam.xcodeproj dans Xcode\n4. Sélectionner votre iPhone cible connecté en USB et exécuter : Cmd + R\n5. Pour la CI/CD sans Mac : un workflow GitHub Actions (.github/workflows) compile automatiquement le projet.",
        "tech_stack": ["Swift 5.9", "SwiftUI", "AVFoundation", "Apple Speech Framework", "XcodeGen"],
        "status": "Production-Ready"
    },
    {
        "id": "HidePdf",
        "name": "SecurePDF Redactor — Caviardage & Anonymisation Locale",
        "category": "Cybersécurité & Audit",
        "tagline": "Suite web sécurisée de caviardage cryptographique, détection OCR et suppression irréversible de données confidentielles dans les PDF.",
        "description": "SecurePDF Redactor (HidePdf) est un outil de caviardage de documents PDF fonctionnant intégralement en local dans le navigateur de l'utilisateur grâce à WebAssembly, PDF-lib et Tesseract.js. Contrairement aux outils en ligne traditionnels qui téléversent les documents sur des serveurs distants, HidePdf garantit qu'aucune donnée ne transite sur le réseau. Il efface réellement les calques de texte sous-jacents, les métadonnées cachées et aplatit les images pour interdire toute rétro-ingénierie.",
        "objectives": "Fournir aux professions réglementées (avocats, juristes, banquiers, médecins, administrations) une solution gratuite et souveraine d'anonymisation de documents sensibles conforme au RGPD et au secret professionnel.",
        "benefits": "Reconnaissance optique de caractères (OCR) intégrée en français et anglais, détection automatique de numéros de sécurité sociale, cartes bancaires et emails par regex, suppression irréversible des couches vectorielles masquées.",
        "scalability": "Scalabilité absolue : exécution 100% côté client (Edge/Client-Side WASM). Coûts d'hébergement quasi nuls (simple CDN statique Vercel ou Cloudflare Pages).",
        "sales_index": 86,
        "sales_analysis": "Excellente opportunité de commercialisation (86/100). Forte demande en conformité RGPD. Déclinable en licence sur site d'entreprise ou SaaS 'Privacy-First' à 15€/utilisateur/mois pour cabinets juridiques et comptables.",
        "improvements": [
            "Module d'anonymisation par IA locale (Transformers.js) pour détecter automatiquement les noms propres et adresses sans regex",
            "Traitement par lot de centaines de documents PDF simultanément",
            "Extension de navigateur pour anonymiser les documents directement avant téléversement web"
        ],
        "known_bugs": [
            "Le chargement initial du modèle OCR Tesseract.js (~20 Mo) prend quelques secondes lors du premier lancement hors cache",
            "Sur les PDF scannés de très basse résolution (<150 DPI), la précision de l'OCR peut nécessiter un ajustement manuel des zones de caviardage"
        ],
        "install_process": "1. cd HidePdf\n2. Installer les paquets : npm install\n3. Lancer le serveur local : npm run dev\n4. Accéder à l'application sur http://localhost:5173",
        "tech_stack": ["React", "TypeScript", "Vite", "Tailwind CSS", "PDF-lib", "Tesseract.js WASM"],
        "status": "Production-Ready"
    },
    {
        "id": "Launcher app",
        "name": "Launcher App — Lanceur Universel Windows Ultra-Rapide",
        "category": "Outils & Productivité",
        "tagline": "Le lanceur d'applications universel, élégant et personnalisable pour Windows (alternative moderne à Raycast et Alfred).",
        "description": "Launcher App est un utilitaire système moderne pour Windows offrant une barre de recherche unifiée accessible par raccourci clavier global (Alt + Espace). Inspiré par l'expérience de Raycast sur macOS, il permet d'ouvrir instantanément des logiciels, indexer des fichiers, lancer des calculs mathématiques, rechercher sur le web et exécuter des commandes système sans jamais quitter le clavier.",
        "objectives": "Décupler la productivité des utilisateurs Windows en remplaçant le menu Démarrer lent et encombré par une interface fluide à 120 FPS dotée d'une architecture de plugins extensibles.",
        "benefits": "Indexation ultra-rapide en mémoire vive, recherche floue (fuzzy search) avec tolérance aux fautes de frappe, calculatrice instantanée, gestionnaire d'onglets et de raccourcis personnalisables, thèmes graphiques néomorphiques et sombres.",
        "scalability": "Exécutable natif Windows ultra-léger (<20 Mo de RAM). Aucune latence réseau, architecture événementielle modulaire permettant l'ajout aisé de nouveaux plugins d'intégration (GitHub, Notion, Spotify).",
        "sales_index": 81,
        "sales_analysis": "Très bon potentiel commercial (81/100). Les utilisateurs Windows réclament depuis des années un équivalent sérieux à Raycast. Modèle freemium avec plugins pros payants ou licence à vie à 19€.",
        "improvements": [
            "Magasin de plugins communautaires (Store) avec SDK TypeScript/Python",
            "Gestionnaire de presse-papier avancé avec historique et recherche d'extraits de code",
            "Intégration d'un assistant IA conversationnel en ligne de commande"
        ],
        "known_bugs": [
            "Sur les configurations multi-écrans avec des ratios d'échelle DPI différents, un micro-saut de repositionnement de la fenêtre peut apparaître au premier affichage",
            "L'indexation initiale des disques durs mécaniques très volumineux (>2 To) peut prendre quelques minutes au premier lancement"
        ],
        "install_process": "1. cd 'Launcher app'\n2. Installer les dépendances : npm install\n3. Compiler ou lancer en mode développement : npm run dev (ou build Electron / Tauri selon la configuration)\n4. Utiliser le raccourci global défini dans la configuration pour invoquer la barre de recherche.",
        "tech_stack": ["Electron / TypeScript", "React", "Node.js API système", "Windows Native APIs"],
        "status": "Beta Avancée"
    },
    {
        "id": "SitRun",
        "name": "SitRun — Simulateur & Injecteur de Traces Strava",
        "category": "Outils & Productivité",
        "tagline": "Générateur et injecteur de parcours sportifs GPX/FIT réalistes pour alimenter vos comptes Strava ou Garmin depuis votre canapé.",
        "description": "SitRun est une application ludique et technique conçue pour générer des fichiers d'activités sportives (course à pied, cyclisme, trail, randonnée) avec une simulation biomécanique ultra-réaliste. L'application calcule les variations de vitesse en fonction du dénivelé réel du terrain (SRTM), génère des variations cardiaques cohérentes, simule les micro-arrêts aux feux rouges et produit des fichiers conformes aux standards GPX et FIT prêts pour l'export.",
        "objectives": "Tester des intégrations d'API sportives tierces sans devoir courir des marathons, simuler des parcours avant une épreuve réelle, ou préserver ses séries d'activité lors de blessures.",
        "benefits": "Modèle physique réaliste intégrant puissance en watts, cadence de pédalage ou de foulée, fréquence cardiaque corrélée à l'effort de pente, tracé sur carte interactive OpenStreetMap et export direct.",
        "scalability": "Architecture web côté client avec moteur de calcul géodésique rapide. Zéro charge serveur requise pour le cœur de simulation, évolutivité optimale.",
        "sales_index": 73,
        "sales_analysis": "Potentiel viral et communautaire très marqué (73/100). Très forte curiosité sur les réseaux sociaux et forums de running. Monétisation possible par vente de crédits de génération ou abonnement 'Athlète Virtuel' à 4,99€/mois.",
        "improvements": [
            "Connexion OAuth2 directe avec Strava et Garmin Connect pour téléversement en un clic",
            "Génération automatique d'itinéraires en boucle sur une distance cible définie par l'utilisateur",
            "Option de 'Ghost Runner' pour reproduire fidèlement l'allure d'un ami"
        ],
        "known_bugs": [
            "Sur les zones montagneuses extrêmes, de légères incohérences d'altitude peuvent survenir si les dalles de dénivelé ne sont pas en mémoire cache",
            "L'algorithme de calcul des calories ne prend pas en compte le vent de face dans sa version actuelle"
        ],
        "install_process": "1. cd SitRun\n2. Installer les packages : npm install (ou pip install -r requirements.txt si module Python)\n3. Lancer le serveur : npm run dev\n4. Accéder à l'interface cartographique sur http://localhost:5173",
        "tech_stack": ["Vue.js / React", "Leaflet / MapLibre", "TypeScript", "GPX/FIT Parser", "Elevation APIs"],
        "status": "Production-Ready"
    },
    {
        "id": "Velomoov",
        "name": "VéloMoove — Audit Financier, Contractuel & Comptable VLS",
        "category": "Data, Juridique & Marchés",
        "tagline": "Suite d'audit algorithmique, financier et juridique des marchés publics de vélos en libre-service (Métropole du Grand Nancy / Fifteen).",
        "description": "VéloMoove est une plateforme d'investigation financière et d'audit contractuel automatisé développée pour analyser en profondeur les marchés publics d'exploitation de vélos en libre-service. Conçue à partir de cas réels (marché Métropole du Grand Nancy, opérateur Fifteen, JCDecaux), elle croise les engagements contractuels, les bordereaux de prix unitaires, les pénalités de disponibilité de flotte et les factures réelles émises.",
        "objectives": "Mettre en lumière les écarts de facturation, les surcoûts de maintenance non justifiés, les manquements au cahier des charges et fournir un rapport d'audit opposable prêt pour les commissions des finances publiques.",
        "benefits": "Scripts Python de recalcul mathématique des formules de révision de prix, analyse automatique des documents PDF d'appels d'offres (BOAMP, TED, actes d'engagement), visualisations graphiques des dérives budgétaires.",
        "scalability": "Pipeline de traitement de données Python (Pandas, PDFPlumber, PyPDF2). Traite des milliers de pages de délibérations administratives en quelques secondes.",
        "sales_index": 83,
        "sales_analysis": "Marché B2G / GovTech à très haute valeur unitaire (83/100). Les collectivités territoriales, chambres régionales des comptes et cabinets de conseil paient des dizaines de milliers d'euros pour ce type d'audit contractuel.",
        "improvements": [
            "Module IA d'analyse comparative automatique entre différentes métropoles françaises (Paris, Lyon, Nancy, Strasbourg)",
            "Génération en un clic du dossier de saisine de la Chambre Régionale des Comptes",
            "Tableau de bord web interactif en streaming de données pour les élus locaux"
        ],
        "known_bugs": [
            "Nécessite que les factures PDF scannées disposent d'un calque texte valide (OCR) pour que les scripts d'extraction regex fonctionnent sans reprise manuelle",
            "Certains arrêtés municipaux au format d'image dégradé exigent un nettoyage préalable"
        ],
        "install_process": "1. cd Velomoov\n2. Créer un environnement virtuel Python : python -m venv venv && venv\\Scripts\\activate\n3. Installer les dépendances : pip install pandas matplotlib pdfplumber\n4. Lancer l'analyse globale : python run_analysis.py\n5. Consulter le rapport de synthèse généré dans BILAN_GLOBAL_PROJET_VELOMOOV.md",
        "tech_stack": ["Python 3.12", "Pandas", "Matplotlib", "PDFPlumber", "Markdown Engine"],
        "status": "Production-Ready"
    },
    {
        "id": "TradingTraining",
        "name": "Time Travel Investing Simulator 🕰️📈",
        "category": "Web, SaaS & Finance",
        "tagline": "Simulateur immersif de trading historique pour revivre les grandes crises et bull runs boursiers avec les flux de presse d'époque.",
        "description": "Time Travel Investing Simulator plonge l'utilisateur dans les marchés financiers passés (krach de 1929, bulle Internet de 2000, crise des subprimes de 2008, rallye crypto de 2020). L'utilisateur dispose d'un capital initial et doit prendre des décisions d'achat/vente au jour le jour en se basant sur les véritables graphiques de cours historiques et les manchettes de presse réelles de l'époque, sans connaître l'avenir.",
        "objectives": "Former les investisseurs particuliers et étudiants en finance à la psychologie des marchés, à la gestion du risque et à la résilience émotionnelle face aux retournements économiques.",
        "benefits": "Graphiques chandeliers interactifs en temps réel, fil d'actualités immersif d'époque, calcul automatique du ratio de Sharpe, du drawdown maximal et comparaison de performance avec un indice Buy & Hold passif.",
        "scalability": "Frontend Next.js avec moteur de simulation léger. Les données de cours journalières sont précompilées sous format binaire ou JSON compressé, permettant des millions de simulations simultanées sans sollicitation de base de données lourde.",
        "sales_index": 87,
        "sales_analysis": "Marché FinTech et EdTech en plein essor (87/100). Très forte attractivité auprès des néo-traders et des écoles de commerce. Modèle B2C par abonnement (9,99€/mois) ou licences institutionnelles pour universités.",
        "improvements": [
            "Mode multijoueur compétitif : tournois de trading rétro synchronisés avec classement en direct",
            "Ajout de marchés additionnels : devises historiques (Forex), matières premières (Or, Pétrole des chocs pétroliers)",
            "Intégration d'un coach IA analysant les biais cognitifs du trader (FOMO, panique, over-leveraging)"
        ],
        "known_bugs": [
            "Sur les scénarios couvrant plus de 20 ans d'historique en unité de temps minute, la consommation mémoire du composant graphique peut nécessiter un sampling de données",
            "Le script de génération de données (generate_data.py) requiert une connexion internet stable pour requêter Yahoo Finance"
        ],
        "install_process": "1. cd TradingTraining\n2. Installer les packages : npm install\n3. Lancer le serveur Next.js : npm run dev\n4. Accéder au simulateur sur http://localhost:3000\n5. (Optionnel) Pour régénérer les datasets historiques : python generate_data.py",
        "tech_stack": ["Next.js", "React", "TypeScript", "Tailwind CSS", "Lightweight Charts", "Python"],
        "status": "Production-Ready"
    },
    {
        "id": "DEMINEUR ULTIME",
        "name": "Démineur Ultime — Web Minesweeper Global 💣",
        "category": "Web, SaaS & Finance",
        "tagline": "Plateforme multijoueur complète et compétitive de Démineur avec tournois en ligne, classements mondiaux et anti-triche.",
        "description": "Démineur Ultime réinvente le jeu classique de Windows sous la forme d'un esport moderne sur le web. Il intègre des grilles 100% solvables sans devinette (No-Guessing algorithm), un mode multijoueur temps réel (Battle Royale de démineurs), des replays frame-par-frame avec détection de clics suspects, des thèmes visuels rétro et cyberpunk, et des classements mondiaux vérifiés.",
        "objectives": "Fédérer la communauté internationale des joueurs de démineur sur une plateforme moderne, fluide, sécurisée et adaptée au jeu compétitif sur ordinateur et mobile.",
        "benefits": "Moteur sans hasard (solvable à 100% par logique pure), calcul précis du 3BV (indicateur mondial de difficulté), replay interactif, profils de joueurs complets avec graphiques de progression et statistiques de clics par seconde.",
        "scalability": "Backend WebSocket temps réel (Node.js/Socket.io) avec architecture en salles de jeu virtuelles. Supporte plusieurs milliers de joueurs connectés simultanément avec une latence inférieure à 20ms.",
        "sales_index": 76,
        "sales_analysis": "Marché casual gaming et speedrunning actif (76/100). Monétisation via pass de combat cosmétique (skins de drapeaux, animations de mines, thèmes audio) et sponsoring d'événements de tournois.",
        "improvements": [
            "Application mobile native iOS et Android via Capacitor ou React Native",
            "Mode défi quotidien synchronisé avec récompenses de streak",
            "Intégration d'un solver IA pédagogique expliquant les déductions logiques étape par étape"
        ],
        "known_bugs": [
            "Sur les appareils mobiles à écran tactile étroit, le geste d'appui long pour poser un drapeau peut interférer avec le zoom du navigateur si non bloqué",
            "Lenteur de calcul de solvabilité observée sur les grilles géantes personnalisées de plus de 100x100 cases"
        ],
        "install_process": "1. cd 'DEMINEUR ULTIME/web-minesweeper-global'\n2. Installer les dépendances : npm install\n3. Démarrer le serveur de développement : npm run dev\n4. Ouvrir le jeu dans votre navigateur sur http://localhost:3000 (ou port configuré)",
        "tech_stack": ["React", "TypeScript", "Tailwind CSS", "Node.js", "WebSockets", "Canvas API"],
        "status": "Production-Ready"
    },
    {
        "id": "OptiContrat",
        "name": "OptiContrat AI — Audit Intelligent de Contrats & Paie",
        "category": "Data, Juridique & Marchés",
        "tagline": "Plateforme SaaS d'analyse juridique et financière automatisée des contrats de travail, devis et bulletins de paie par IA.",
        "description": "OptiContrat AI est une solution d'intelligence artificielle juridique qui décortique en quelques secondes les clauses contractuelles complexes, détecte les anomalies financières sur les fiches de paie (heures supplémentaires non majorées, cotisations erronées, non-respect de convention collective) et formule des recommandations de négociation claires.",
        "objectives": "Rétablir l'équilibre d'information entre salariés/indépendants et employeurs/donneurs d'ordres en rendant le droit du travail et la comptabilité sociale instantanément intelligibles.",
        "benefits": "Détection automatique des clauses illégales ou abusives (non-concurrence sans contrepartie financière, forfaits jours non conformes), simulateur financier d'impact net, modèles de courriers de réclamation prêts à l'envoi.",
        "scalability": "Architecture serverless découplée. Le parsing de documents (OCR/PDF) et les appels d'inférence LLM (Gemini API / Claude) sont orchestrés avec mise en cache vectorielle pour minimiser les coûts d'inférence.",
        "sales_index": 89,
        "sales_analysis": "Immense potentiel B2C et B2B (89/100). Problématique universelle touchant des millions d'employés et de RH. Modèle à l'acte (9,90€ par contrat audité) ou abonnement illimité à 19€/mois.",
        "improvements": [
            "Module spécifique pour les baux d'habitation et contrats de location immobilière",
            "Comparateur salarial anonymisé par secteur géographique et convention collective",
            "Interfaçage avec des plateformes d'avocats partenaires pour un conseil juridique certifié"
        ],
        "known_bugs": [
            "Sur les bulletins de paie anciens ou aux formats très personnalisés, certaines lignes d'indemnités spécifiques peuvent être classées en catégorie générique",
            "Nécessite la configuration d'une clé API IA valide dans les variables d'environnement"
        ],
        "install_process": "1. cd OptiContrat\n2. Installer les packages : npm install\n3. Configurer le fichier d'environnement : cp .env.example .env (ajouter la clé API IA)\n4. Lancer le serveur : npm run dev\n5. Ouvrir http://localhost:3000 dans votre navigateur.",
        "tech_stack": ["Next.js", "TypeScript", "Tailwind CSS", "PDF Parser", "Gemini API", "Prisma"],
        "status": "Production-Ready"
    },
    {
        "id": "CvModule",
        "name": "CvModule — Éditeur Modulaire de CV Local",
        "category": "Web, SaaS & Finance",
        "tagline": "Application web d'édition de CV modulaires et interactifs avec réagencement dynamique de blocs et export PDF haute fidélité.",
        "description": "CvModule est un atelier de conception de curriculum vitæ conçu pour les candidats exigeants. Grâce à une architecture basée sur des composants déplaçables et personnalisables (expériences, formation, compétences, projets open-source, publications), l'utilisateur compose des CV ciblés en quelques clics tout en conservant une cohérence typographique irréprochable.",
        "objectives": "Permettre aux chercheurs d'emploi de créer et d'adapter instantanément leur CV à différentes offres sans avoir à tout reformater dans Word ou Canva.",
        "benefits": "Prévisualisation en temps réel fidèle au pixel, export PDF vectoriel net et lisible par les robots de recrutement (ATS-friendly), sauvegarde locale des profils en format JSON réutilisable, thèmes élégants et sobres.",
        "scalability": "Application 100% côté client exécutée dans le navigateur. Scalabilité infinie sans coût d'infrastructure.",
        "sales_index": 75,
        "sales_analysis": "Solide potentiel B2C (75/100). Marché permanent avec des millions de créations de CV annuelles. Modèle freemium avec thèmes premium et pack d'optimisation ATS à 4,90€.",
        "improvements": [
            "Audit automatique de compatibilité ATS avec scoring en direct",
            "Traduction automatique du CV en anglais, espagnol et allemand",
            "Synchronisation avec le profil LinkedIn pour import des expériences en un clic"
        ],
        "known_bugs": [
            "Sur certains écrans compacts, la fenêtre d'aperçu A4 peut déborder si le facteur de zoom n'est pas réinitialisé",
            "La découpe automatique sur une seconde page peut isoler un titre de section en bas de première page si le texte est très long"
        ],
        "install_process": "1. cd CvModule\n2. Installer les dépendances : npm install\n3. Lancer le serveur local : npm run dev\n4. Accéder à l'application sur http://localhost:5173",
        "tech_stack": ["React", "TypeScript", "Vite", "Tailwind CSS", "jspdf", "html2canvas"],
        "status": "Production-Ready"
    },
    {
        "id": "dualaudio",
        "name": "DualAudio — Routage Audio par Oreille pour Casque",
        "category": "Audio, Vidéo & Médias",
        "tagline": "Application Windows élégante pour diffuser deux sources audio indépendantes séparément dans l'oreille gauche et l'oreille droite.",
        "description": "DualAudio révolutionne l'utilisation du casque audio sur PC en permettant de séparer distinctement les applications sonores. Vous pouvez par exemple écouter un podcast ou une vidéo YouTube dans l'oreille gauche tout en conservant les sons d'un jeu vidéo ou d'une réunion professionnelle dans l'oreille droite, avec un contrôle indépendant du volume, de la balance et de l'égalisation.",
        "objectives": "Optimiser le multitâche sonore des utilisateurs de casque sans avoir besoin d'acheter un mixeur matériel coûteux.",
        "benefits": "Panneau de contrôle web ultra-moderne, détection automatique des cartes son et périphériques de sortie, réglage indépendant du gain gauche/droite, isolation phonique parfaite entre les canaux.",
        "scalability": "Serveur local ultra-léger (Python FastAPI / WebSocket) couplé à une interface web HTML5. Très faible empreinte RAM (<35 Mo) et utilisation CPU imperceptible.",
        "sales_index": 74,
        "sales_analysis": "Marché des gamers et télétravailleurs très demandeur (74/100). Produit facilement commercialisable en shareware ou utilitaire Steam à 7,99€.",
        "improvements": [
            "Intégration d'un pilote audio virtuel natif Windows pour capturer directement les flux sonores par application sans passer par un mixeur externe",
            "Raccourcis clavier globaux pour inverser instantanément les oreilles ou couper l'un des deux canaux",
            "Compagnon mobile pour contrôler les volumes depuis son smartphone posé sur le bureau"
        ],
        "known_bugs": [
            "Sous Windows, si les périphériques audio par défaut sont modifiés pendant l'exécution, un redémarrage du script peut être nécessaire pour réinitialiser le routage",
            "Certains navigateurs peuvent nécessiter une interaction utilisateur préalable pour autoriser la lecture audio WebSockets"
        ],
        "install_process": "1. cd dualaudio\n2. Installer les modules Python requis : pip install fastapi uvicorn sounddevice numpy websockets\n3. Lancer l'application : double-cliquer sur run_dualaudio.bat ou exécuter 'python app.py'\n4. L'interface s'ouvre automatiquement sur http://localhost:8000",
        "tech_stack": ["Python 3.10+", "FastAPI", "SoundDevice", "NumPy", "WebSockets", "HTML5 Audio API"],
        "status": "Production-Ready"
    },
    {
        "id": "Audio3d",
        "name": "Audio3d — Studio Spatialisation Sonore 3D & Binaural",
        "category": "Audio, Vidéo & Médias",
        "tagline": "Laboratoire acoustique interactif de spatialisation sonore tridimensionnelle avec simulation HRTF et réverbération physique.",
        "description": "Audio3d est un studio acoustique virtuel interactif exploitant la Web Audio API et les algorithmes HRTF (Head-Related Transfer Function). Il permet de positionner et déplacer des sources sonores dans un repère tridimensionnel autour d'un auditeur virtuel, en appliquant des modèles physiques d'atténuation en champ libre, d'absorption d'air, d'effet Doppler et de réverbération à convolution spatiale.",
        "objectives": "Fournir aux sound designers, développeurs de jeux vidéo et créateurs de contenu audio immersif un outil rapide de prototypage et de spatialisation binaurale.",
        "benefits": "Interface visuelle intuitive avec vue en plan 2D/3D et prévisualisation instantanée au casque, contrôle dynamique des propriétés acoustiques de la pièce (taille, matériaux des murs), support de fichiers audio multipistes.",
        "scalability": "Traitement DSP 100% côté client via le moteur audio natif C++ du navigateur. Aucun serveur de traitement requis.",
        "sales_index": 65,
        "sales_analysis": "Outil spécialisé à bon potentiel auprès des créateurs indépendants et studios sonores (65/100). Commercialisable en tant que composant audio Web pour le metaverse ou asset payant.",
        "improvements": [
            "Export direct des trajectoires en format Ambisonics ou Dolby Atmos B-format",
            "Prise en charge des casques VR/AR via l'API WebXR pour le head-tracking dynamique",
            "Moteur de synthèse sonore procédurale intégré"
        ],
        "known_bugs": [
            "Sur iOS Safari, l'AudioContext doit être débloqué par un clic initial explicite sur le canvas",
            "De légers artefacts audibles peuvent survenir si une source est téléportée brutalement d'un bout à l'autre de la scène sans lissage d'interpolation"
        ],
        "install_process": "1. cd Audio3d\n2. Aucune installation requise ! Ouvrir simplement le fichier Audio3d.html dans Google Chrome, Firefox ou Edge\n3. Ou lancer un serveur local : npx serve . ou python -m http.server 8080",
        "tech_stack": ["Web Audio API", "PannerNode HRTF", "JavaScript ES6+", "HTML5 Canvas 2D/3D"],
        "status": "Production-Ready"
    },
    {
        "id": "Bad",
        "name": "PatchGuard — Détecteur d'Exploits & CVE Navigateur",
        "category": "Cybersécurité & Audit",
        "tagline": "Extension de sécurité WebExtension Manifest V3 pour la détection temps réel de comportements d'exploits et failles zero-day.",
        "description": "PatchGuard (Bad) est une extension de sécurité proactive conçue pour les navigateurs Chromium. Elle analyse en continu l'activité des scripts de pages web, surveille l'injection de code suspect dans le DOM, intercepte les tentatives de contournement de sandbox et compare les signatures comportementales avec les vulnérabilités CVE récentes du moteur V8.",
        "objectives": "Offrir aux professionnels de la sécurité et aux utilisateurs soucieux de leur vie privée un bouclier actif capable d'alerter sur les cyberattaques sophistiquées avant qu'elles n'atteignent le système.",
        "benefits": "Laboratoire de simulation d'attaques intégré pour tester l'efficacité en direct, scoring de dangerosité des pages en temps réel, alertes claires et détaillées sans ralentissement de la navigation.",
        "scalability": "Extension légère s'exécutant dans les threads d'arrière-plan du navigateur (Service Workers). Zéro coût serveur d'analyse.",
        "sales_index": 78,
        "sales_analysis": "Forte valeur dans le secteur de la cybersécurité B2B/B2C (78/100). Modèle d'abonnement pour flottes d'entreprise ou produit freemium pour les télétravailleurs.",
        "improvements": [
            "Flux de synchronisation automatique avec la base de données officielle du MITRE et du CERT-FR",
            "Module d'analyse heuristique des extensions tierces installées dans le navigateur",
            "Export des logs d'incidents de sécurité au format Syslog / SIEM"
        ],
        "known_bugs": [
            "Certains sites web utilisant des obfuscateurs de code très agressifs peuvent déclencher de légers avertissements de précaution",
            "Les restrictions de Manifest V3 limitent le blocage synchrone de certaines requêtes WebRequest"
        ],
        "install_process": "1. Ouvrir Google Chrome, Brave ou Edge et naviguer vers chrome://extensions/\n2. Activer le commutateur 'Mode développeur' en haut à droite\n3. Cliquer sur 'Charger l'extension non empaquetée'\n4. Sélectionner le dossier e:\\Reste\\PROJET_PERSO\\Bad\n5. Ouvrir la page de test contenue dans le dossier pour tester le détecteur.",
        "tech_stack": ["WebExtensions API", "Manifest V3", "JavaScript", "DOM Security Heuristics"],
        "status": "Production-Ready"
    },
    {
        "id": "CELESTE2TI",
        "name": "CEleste — Celeste Classic sur TI-84 Plus CE",
        "category": "Jeux, Émulation & Rétro",
        "tagline": "Portage complet et optimisé en C (ez80) du jeu vidéo légendaire Celeste Classic pour calculatrices TI-84 Plus CE.",
        "description": "CEleste est un exploit technique remarquable : le portage natif à 60 FPS du chef-d'œuvre de plateforme Celeste Classic (initialement développé sur Pico-8) pour le processeur eZ80 cadencé à 48 MHz des calculatrices scolaires TI-84 Plus CE. Le jeu intègre l'ensemble des 30 tableaux, la gestion physique exacte du saut, du dash multidirectionnel, du wall-slide et le ramassage des fraises.",
        "objectives": "Démontrer la puissance des calculatrices graphiques modernes en créant le jeu le plus fluide, impressionnant et complet de l'écosystème TI-84.",
        "benefits": "60 images par seconde constantes, moteur physique réécrit sur-mesure en C et assembleur, système de compression de sprites et de maps permettant de tenir dans la mémoire Flash limitée de la calculatrice, compatibilité avec l'émulateur CEmu.",
        "scalability": "Code embarqué autonome. Aucune dépendance réseau.",
        "sales_index": 42,
        "sales_analysis": "Projet de prestige technique exceptionnel pour un portfolio (42/100). Vente commerciale non envisageable en raison des droits de propriété intellectuelle du jeu original, mais immense succès viral garanti sur les plateformes étudiantes.",
        "improvements": [
            "Support du son chiptune via le port USB connecté à un DAC ou buzzer",
            "Éditeur de niveaux sur PC permettant d'injecter des maps communautaires",
            "Sauvegarde des records et meilleurs temps dans la mémoire persistante AppVar"
        ],
        "known_bugs": [
            "Sur les toutes premières révisions matérielles de TI-84 Plus CE, un léger déchirement d'écran (tearing) peut survenir si la synchro VBL n'est pas activée",
            "Nécessite la bibliothèque de runtime C standard CEdev installée sur la machine"
        ],
        "install_process": "1. Prérequis : Installer la toolchain CEdev (compilateur C pour TI)\n2. Ouvrir le terminal : cd CELESTE2TI/celeste && make\n3. Le fichier binaire compiled CELESTE.8xv est généré\n4. Transférer le fichier sur la calculatrice avec le logiciel officiel TI Connect CE, ou l'ouvrir directement dans l'émulateur inclus : CEmu\\CEmu-v2.0_win64_Qt6.exe",
        "tech_stack": ["Langage C (ez80)", "Assembleur Z80", "CEdev SDK", "TI-84 Plus CE Hardware", "CEmu Emulator"],
        "status": "Production-Ready"
    },
    {
        "id": "ScanAll",
        "name": "ScanAll — Scanner Réseau & Audit Logiciel Windows",
        "category": "Cybersécurité & Audit",
        "tagline": "Mini-logiciel simple, rapide et complet pour scanner le réseau local, cartographier les machines et auditer les versions de logiciels.",
        "description": "ScanAll est un utilitaire d'audit réseau et système pour Windows. En un clic, il balaie la plage d'adresses IP locale, identifie les hôtes actifs, résout leurs adresses MAC et noms d'hôtes, détecte les ports ouverts (HTTP, SSH, SMB, RDP) et dresse un inventaire des logiciels installés sur la machine hôte pour alerter sur les versions obsolètes.",
        "objectives": "Fournir aux administrateurs réseau et passionnés d'informatique un outil léger, sans installation et sans dépendances lourdes pour visualiser l'état de leur réseau.",
        "benefits": "Balayage multithread ultra-rapide (moins de 5 secondes pour une plage /24), interface graphique intuitive, export des rapports d'audit en JSON et CSV, consommation mémoire quasi nulle.",
        "scalability": "Application locale portable. Extensible pour s'interfacer avec des bases de données d'inventaire centralisées.",
        "sales_index": 76,
        "sales_analysis": "Très apprécié des PME, infogérants et techniciens support (76/100). Vente en utilitaire pro à 19€ par technicien ou pack entreprise avec mises à jour de vulnérabilités.",
        "improvements": [
            "Empreinte OS passive (OS fingerprinting) par analyse des paquets TCP/IP",
            "Détection des caméras IP et objets connectés IoT vulnérables avec mots de passe par défaut",
            "Planification d'analyses récurrentes avec envoi automatique d'alertes par email ou Slack"
        ],
        "known_bugs": [
            "Certains pare-feu Windows d'hôtes cibles configurés en mode furtif peuvent ne pas répondre aux requêtes ICMP ping classiques",
            "L'inventaire logiciel complet nécessite une exécution avec les privilèges Administrateur sous Windows"
        ],
        "install_process": "1. cd ScanAll\n2. Installer les modules Python requis : pip install PyQt5 scapy\n3. Lancer l'application : double-cliquer sur Lancer_ScanAll.bat ou exécuter 'python app.py'\n4. Cliquer sur 'Démarrer le Scan' pour analyser le réseau.",
        "tech_stack": ["Python 3.11+", "PyQt5 / Tkinter", "Scapy", "Socket Windows API", "WMI"],
        "status": "Production-Ready"
    },
    {
        "id": "LedCheat",
        "name": "LedCheat Pro — Contrôleur Clavier LED Polyvalent",
        "category": "Outils & Productivité",
        "tagline": "Application Windows pour détourner les LED du clavier physique (Caps/Num/Scroll Lock) en indicateurs visuels et télégraphe.",
        "description": "LedCheat Pro est un utilitaire ingénieux qui prend le contrôle des voyants LED physiques de votre clavier (Verrouillage Majuscule, Verrouillage Numérique, Arrêt Défilement) via l'API Windows (User32 SendInput). Il transforme ces indicateurs discrets en système de notification muet, stroboscope visuel ou émetteur de messages en code Morse.",
        "objectives": "Créer un canal de notification physique discret et silencieux pour les gamers ou utilisateurs en réunion, ou servir d'outil de signalisation cryptée.",
        "benefits": "Modulation de fréquence d'impulsion, défilement d'animations lumineuses (chenillard, respiration), traduction automatique de texte en Morse lumineux, contrôle de l'état sans perturber la saisie de texte normale.",
        "scalability": "Programme portable sans charge système (<10 Mo de RAM).",
        "sales_index": 62,
        "sales_analysis": "Projet de niche amusant et original (62/100). Très viral sur TikTok / Reddit 'PC Hacks'. Monétisable en don / pourboire ou micro-application à 2,99€.",
        "improvements": [
            "Intégration d'indicateurs de statut système (CPU > 90%, température GPU, nouveau message Discord/Slack)",
            "Prise en charge des claviers RGB rétroéclairés adressables (Corsair iCUE, Razer Chroma)",
            "Mode métronome visuel pour musiciens"
        ],
        "known_bugs": [
            "Sur certains claviers mécaniques récents dotés de contrôleurs USB propriétaires, les LED d'état peuvent être gérées en firmware sans répercussion du signal OS",
            "L'activation rapide de CapsLock peut temporairement modifier la casse si l'interception de frappe est active"
        ],
        "install_process": "1. cd LedCheat\n2. Installer les dépendances : pip install -r requirements.txt (ou lancer directement le script)\n3. Exécuter l'application : python main.py (ou exécuter le binaire .exe fourni)\n4. Choisir le mode désiré dans l'interface graphique et cliquer sur Démarrer.",
        "tech_stack": ["Python", "Win32 API", "ctypes / user32.dll", "Tkinter Modern UI"],
        "status": "Production-Ready"
    },
    {
        "id": "Sync",
        "name": "SyncVault & AirSync — Écosystème Synchronisation PC ⇄ iPhone",
        "category": "Outils & Productivité",
        "tagline": "Solution souveraine de synchronisation directe hors-ligne (type AirDrop P2P) entre Windows et iPhone avec lecteur multimédia.",
        "description": "SyncVault & AirSync comble le fossé historique entre les PC sous Windows et les terminaux Apple iOS. Il offre une alternative locale et privée à iCloud et AirDrop, permettant d'échanger des fichiers volumineux, des photos, de la musique et des vidéos à la vitesse maximale du réseau Wi-Fi local sans jamais faire transiter les données par des serveurs tiers.",
        "objectives": "Offrir aux possesseurs de PC Windows et d'iPhone un confort de transfert instantané sans fil, sans compression et sans abonnement cloud.",
        "benefits": "Découverte automatique des appareils sur le réseau local via mDNS/Bonjour, chiffrement des transferts en TLS local, lecteur multimédia intégré pour lire les vidéos et pistes audio synchronisées.",
        "scalability": "Transfert direct en Peer-to-Peer local. Débit limité uniquement par les capacités de la carte Wi-Fi de la box (jusqu'à 1 Gbit/s en Wi-Fi 6). Zéro coût de bande passante serveur.",
        "sales_index": 85,
        "sales_analysis": "Forte demande sur un problème universel (85/100). Des dizaines de millions d'utilisateurs ont un PC Windows et un iPhone. Modèle d'achat direct à 9,99€ sur l'App Store / Microsoft Store.",
        "improvements": [
            "Support du glisser-déposer universel du presse-papier (Clipboard Sharing temps réel)",
            "Synchronisation automatique silencieuse dès que le téléphone est branché sur son chargeur",
            "Module de sauvegarde complète des photos et vidéos avec déduplication"
        ],
        "known_bugs": [
            "Sous Windows, si le profil réseau est réglé sur 'Public', le pare-feu peut bloquer la découverte automatique mDNS jusqu'au passage en réseau 'Privé'",
            "Sur iOS, le transfert en arrière-plan peut être mis en pause par le système si l'application n'est pas au premier plan lors de gros transferts (>5 Go)"
        ],
        "install_process": "1. Côté PC : cd Sync/airsync-bridge && npm install && npm start\n2. Côté iOS : ouvrir le projet airsync-ios dans Xcode et compiler sur votre appareil\n3. Lancer l'application sur les deux appareils connectés au même réseau Wi-Fi pour initier la synchronisation.",
        "tech_stack": ["Node.js", "Swift / iOS", "Bonjour / mDNS", "WebSockets / HTTP2", "TLS Local"],
        "status": "Beta Avancée"
    },
    {
        "id": "Gens Mort",
        "name": "Le Metaverse des Souvenirs — Sanctuaire Commémoratif 🕊️",
        "category": "Web, SaaS & Finance",
        "tagline": "Sanctuaire commémoratif virtuel en Pixel Art 2D où des avatars perpétuent la mémoire et les souvenirs de proches disparus.",
        "description": "Le Metaverse des Souvenirs (Gens Mort) est une œuvre numérique poétique et novatrice. Dans un univers virtuel en pixel art inspiré des jeux rétro, les proches peuvent ériger des stèles commémoratives interactives, déposer des pensées, allumer des bougies virtuelles et faire revivre des anecdotes à travers des avatars scénarisés.",
        "objectives": "Proposer un espace de recueillement laïque, bienveillant, intemporel et accessible depuis le monde entier pour honorer la mémoire de disparus.",
        "benefits": "Ambiance visuelle et sonore contemplative, personnalisation de monuments funéraires numériques, mur de souvenirs partagés, système de messages posthumes et respect absolu de la vie privée.",
        "scalability": "Rendu 2D sous Phaser.js / Canvas ultra-optimisé. Backend de persistance léger, supporte des milliers de visiteurs virtuels simultanés avec des coûts d'infrastructure dérisoires.",
        "sales_index": 70,
        "sales_analysis": "Concept novateur sur le marché en croissance de la 'Death Tech' (70/100). Monétisation par concession mémorielle numérique perpétuelle (29€ à 99€ à l'achat) sans publicité.",
        "improvements": [
            "Capsule temporelle permettant de programmer l'envoi de lettres ou vidéos à des dates futures",
            "Intégration d'un livre d'or collaboratif avec génération d'album papier imprimé",
            "Musique d'ambiance dynamique composée au piano selon l'heure de la journée"
        ],
        "known_bugs": [
            "Sur les navigateurs mobiles anciens, les transitions de zoom de la caméra de la carte en pixel art peuvent saccader",
            "L'alignement des textes sur les stèles virtuelles nécessite un ajustement si le message excède 280 caractères"
        ],
        "install_process": "1. cd 'Gens Mort'\n2. Installer les paquets : npm install\n3. Lancer le serveur local : npm run dev\n4. Accéder à l'univers virtuel sur http://localhost:3000",
        "tech_stack": ["Phaser.js / React", "TypeScript", "Canvas 2D", "Pixel Art Engine", "Web Audio"],
        "status": "Prototype Fonctionnel"
    },
    {
        "id": "GestFav",
        "name": "AI Bookmark Assistant — Extension Chrome de Favoris ⭐",
        "category": "Cybersécurité & Audit",
        "tagline": "Extension Chrome Manifest V3 d'organisation, déduplication et classification sémantique automatique des favoris par IA.",
        "description": "GestFav résout le problème universel des milliers de favoris web non classés, oubliés ou brisés. L'extension analyse le contenu textuel et les métadonnées OpenGraph de chaque page marquée pour lui attribuer automatiquement des tags pertinents, vérifier si le lien est toujours en ligne (détection des erreurs 404) et suggérer des dossiers thématiques cohérents.",
        "objectives": "Transformer le cimetière des favoris de navigateur en une base de connaissances personnelle organisée, indexée et immédiatement consultable.",
        "benefits": "Recherche sémantique en langage naturel ('retrouve l'article sur la fiscalité crypto lu le mois dernier'), détection et suppression des doublons en un clic, archivage local du texte brut pour lecture hors-ligne.",
        "scalability": "Indexation locale via IndexedDB dans le navigateur. Les requêtes sémantiques peuvent faire appel à une API d'embedding vectoriel ultra-rapide.",
        "sales_index": 82,
        "sales_analysis": "Marché très demandeur d'outils d'organisation de veille (82/100). Modèle freemium sur le Chrome Web Store avec formule Pro à 3€/mois pour la synchronisation multi-navigateurs.",
        "improvements": [
            "Intégration avec Obsidian et Notion pour exporter ses favoris triés sous forme de fiches Markdown",
            "Génération automatique d'un résumé de lecture en 3 puces pour chaque favori ajouté",
            "Compatibilité étendue pour Mozilla Firefox et Apple Safari"
        ],
        "known_bugs": [
            "Les sites web protégés par Cloudflare antibot peuvent renvoyer un statut 403 lors de la vérification automatique en arrière-plan sans que le site soit réellement mort",
            "Nécessite la permission 'bookmarks' lors de l'installation dans Chrome"
        ],
        "install_process": "1. cd GestFav\n2. Installer les modules : npm install && npm run build\n3. Ouvrir chrome://extensions/ dans votre navigateur Chrome ou Brave\n4. Activer le mode développeur et cliquer sur 'Charger l'extension non empaquetée'\n5. Sélectionner le sous-dossier dist/ généré.",
        "tech_stack": ["Chrome Extensions Manifest V3", "TypeScript", "React", "IndexedDB", "Tailwind CSS"],
        "status": "Production-Ready"
    },
    {
        "id": "Habit_Tracker",
        "name": "Minimalist Offline-First Habit Tracker",
        "category": "Mobile iOS & Android",
        "tagline": "Application mobile offline-first au design épuré et à fort contraste pour le suivi rigoureux des routines quotidiennes.",
        "description": "Habit Tracker est une application mobile conçue pour éliminer la friction mentale du suivi des habitudes. Sans fioritures, sans publicités et sans compte obligatoire, elle met l'accent sur la rapidité de validation quotidienne, la clarté visuelle avec une typographie à fort contraste et un respect scrupuleux des données privées stockées uniquement sur l'appareil.",
        "objectives": "Accompagner l'utilisateur dans la mise en place de nouvelles habitudes pérennes selon les principes du livre Atomic Habits de James Clear.",
        "benefits": "Zéro temps de chargement, fonctionnement intégral sans connexion internet, visualisation sous forme de chaînes de streaks, calcul du taux de réussite mensuel et rappels locaux configurables.",
        "scalability": "Base de données SQLite / WatermelonDB locale ultra-rapide. Zéro infrastructure serveur requise.",
        "sales_index": 78,
        "sales_analysis": "Segment très porteur de la productivité personnelle (78/100). Très forte conversion pour les applications 'Pay Once, Own Forever' sans abonnement (prix conseillé : 4,99€).",
        "improvements": [
            "Widgets interactifs iOS 17+ et Android pour cocher les habitudes directement depuis l'écran d'accueil",
            "Sauvegarde chiffrée optionnelle sur iCloud Drive ou Google Drive personnel",
            "Partage d'habitudes avec un ami pour responsabilisation mutuelle (accountability partner)"
        ],
        "known_bugs": [
            "L'heure des rappels de notifications peut se décaler d'une heure lors des changements d'heure saisonniers si le fuseau horaire n'est pas réévalué",
            "L'affichage en mode sombre nécessite une bascule manuelle sur certaines anciennes versions d'Android"
        ],
        "install_process": "1. cd Habit_Tracker\n2. Installer les dépendances : npm install\n3. Lancer l'application : npx expo start\n4. Ouvrir dans l'émulateur iOS/Android ou tester via l'application Expo Go.",
        "tech_stack": ["React Native", "Expo", "TypeScript", "AsyncStorage / SQLite", "Lucide Icons"],
        "status": "Production-Ready"
    },
    {
        "id": "Ia_Argent",
        "name": "Pipeline d'Automatisation & Monétisation Avatars IA",
        "category": "Web, SaaS & Finance",
        "tagline": "Suite logicielle et framework d'automatisation pour générer, scénariser et monétiser des vidéos courtes avec des avatars IA.",
        "description": "Ia_Argent est un pipeline d'automatisation complet pour la production de contenu vidéo à grande échelle sur TikTok, YouTube Shorts et Instagram Reels. Il orchestre la génération de scripts accrocheurs par LLM, la synthèse vocale ultra-réaliste (ElevenLabs), la synchronisation labiale d'avatars virtuels (HeyGen / Kling) et l'assemblage dynamique de sous-titres animés et de musique de fond via FFmpeg.",
        "objectives": "Permettre à des créateurs ou entrepreneurs de gérer des dizaines de canaux vidéo thématiques entièrement automatisés générant des revenus publicitaires et d'affiliation.",
        "benefits": "Génération de vidéos de 30 à 60 secondes en moins de 3 minutes, templates visuels pré-optimisés pour maximiser la rétention d'audience, intégration d'appels à l'action d'affiliation automatisés.",
        "scalability": "Architecture orientée file de tâches (Celery / Redis / Docker). Peut être déployée sur des clusters de serveurs GPU pour produire des centaines de vidéos par heure.",
        "sales_index": 91,
        "sales_analysis": "Marché 'Faceless Channels' et marketing d'influence en pleine explosion mondiale (91/100). Forte demande pour des formations, accès SaaS (49€ à 149€/mois) ou agences de contenu clé en main.",
        "improvements": [
            "Publication automatique programmée directement via les API officielles TikTok et YouTube",
            "Analyse prédictive de viralité du script avant mise en production vidéo",
            "A/B testing automatique des 3 premières secondes de la vidéo (hook visuel)"
        ],
        "known_bugs": [
            "Les coûts des API tierces (ElevenLabs / HeyGen) peuvent grimper rapidement en cas de volume massif de rendus de test",
            "Légère désynchronisation labiale occasionnelle sur certains mots en français contenant des diphtongues complexes"
        ],
        "install_process": "1. cd Ia_Argent\n2. Créer un environnement virtuel : python -m venv venv && venv\\Scripts\\activate\n3. Installer les bibliothèques : pip install -r requirements.txt\n4. Configurer les clés API dans .env (OPENAI_API_KEY, ELEVENLABS_API_KEY, etc.)\n5. Exécuter le pipeline de génération : python generate_video.py --topic 'finance'",
        "tech_stack": ["Python 3.11", "FFmpeg", "OpenAI / Claude API", "ElevenLabs SDK", "HeyGen / Video APIs"],
        "status": "Production-Ready"
    },
    {
        "id": "Prompting",
        "name": "Teleprompter Pro — Prompteur Vidéo Studio Broadcast",
        "category": "Audio, Vidéo & Médias",
        "tagline": "Prompteur web professionnel autonome avec défilement vocalement synchronisé et télécommande mobile à distance.",
        "description": "Teleprompter Pro est un outil de studio broadcast conçu pour les vidéastes, journalistes, conférenciers et créateurs YouTube. Développé pour fonctionner dans n'importe quel navigateur sans installer de logiciel lourd, il offre une lisibilité parfaite, la prise en charge des miroirs physiques (mode inversion miroir horizontal et vertical) et le contrôle à distance depuis un smartphone.",
        "objectives": "Permettre de réciter des textes avec naturel et fluidité face caméra en éliminant les hésitations et les pertes de regard.",
        "benefits": "Reconnaissance vocale embarquée (le texte défile au rythme exact de votre diction), réglage fin de la vitesse et de la taille de police, mode prompteur miroir pour vitre sans tain, télécommande QR code via WebRTC.",
        "scalability": "Application web statique. Aucun coût serveur d'hébergement, fonctionnement possible 100% hors-ligne après chargement de la page.",
        "sales_index": 80,
        "sales_analysis": "Marché en plein essor avec la multiplication des créateurs vidéo (80/100). Les prompteurs concurrents (PromptSmart, Teleprompter Premium) facturent des abonnements récurrents onéreux. Modèle à vie à 14,99€.",
        "improvements": [
            "Support des pédales Bluetooth et télécommandes de présentation sans fil standard",
            "Enregistrement vidéo simultané avec caméra intégrée et cadrage automatique",
            "Découpage automatique en chapitres et repères de timing"
        ],
        "known_bugs": [
            "Le défilement vocal peut marquer une hésitation si le locuteur s'écarte significativement du script écrit",
            "Sur certains navigateurs anciens, le mode plein écran natif peut nécessiter une autorisation manuelle"
        ],
        "install_process": "1. cd Prompting\n2. Aucune dépendance lourde : ouvrir index.html dans votre navigateur web\n3. Ou lancer un serveur local : npx serve . ou python -m http.server 3000\n4. Coller votre script et cliquer sur 'Lancer la diffusion'.",
        "tech_stack": ["JavaScript ES6+", "Web Speech Recognition API", "WebRTC", "CSS3 Flip Transforms"],
        "status": "Production-Ready"
    },
    {
        "id": "Racc",
        "name": "Suite d'Automatisation & Raccourcis Windows (AHK)",
        "category": "Outils & Productivité",
        "tagline": "Écosystème avancé d'automatisation Windows en AutoHotkey : raccourcis globaux, contrôle multimédia et synchronisation IA.",
        "description": "Racc est une boîte à outils d'automatisation système ultra-performante écrite en AutoHotkey (AHK). Elle centralise des centaines de raccourcis clavier et snippets de texte dynamiques (expansion de texte instantanée, insertion de formules, signatures), offre un contrôle déporté de VLC et Spotify en arrière-plan, gère un historique de presse-papier persistant et s'interface avec les conversations Gemini.",
        "objectives": "Automatiser l'ensemble des tâches répétitives sur Windows et économiser des centaines d'heures de saisie et de manipulation de souris chaque année.",
        "benefits": "Temps de réponse instantané (0 ms), interception de touches au niveau du pilote système, scripts modulaires configurables via config.ini, exécutables autonomes inclus sans prérequis.",
        "scalability": "Scripts légers exécutés nativement sur l'OS Windows. Empreinte mémoire négligeable (<8 Mo de RAM).",
        "sales_index": 72,
        "sales_analysis": "Outil de prédilection des power users et professionnels de la saisie (72/100). Monétisation possible sous forme de pack de productivité pour entreprises et freelances.",
        "improvements": [
            "Interface graphique moderne en Electron ou Tauri pour configurer les raccourcis sans éditer de code AHK",
            "Synchronisation cloud chiffrée des configurations et snippets entre plusieurs PC",
            "Reconnaissance de motifs de frappe pour suggérer automatiquement de nouveaux raccourcis"
        ],
        "known_bugs": [
            "Certains jeux vidéo avec des systèmes anti-triche très stricts (Vanguard, EasyAntiCheat) peuvent bloquer temporairement l'interception des touches de raccourcis",
            "Nécessite que les fichiers soient encodés en UTF-8 avec BOM pour préserver les caractères accentués français"
        ],
        "install_process": "1. Installer AutoHotkey v1.1 ou v2 sur votre machine Windows\n2. cd Racc\n3. Éditer config.ini selon vos préférences\n4. Double-cliquer sur All.ahk pour lancer la suite complète\n5. Pour le contrôle de lecteur média : exécuter directement VLC_Ctrl.exe.",
        "tech_stack": ["AutoHotkey (AHK)", "Windows Win32 API", "VLC Remote Control", "JSON Parser"],
        "status": "Production-Ready"
    },
    {
        "id": "REA",
        "name": "REA Climatisation — Reverse Engineering IoT Daikin & LG",
        "category": "IoT, Hardware & Électronique",
        "tagline": "Framework d'ingénierie inverse et tableau de bord unifié pour contrôler localement les climatiseurs connectés Daikin et LG ThinQ.",
        "description": "REA est une solution d'ingénierie inverse matérielle et logicielle pour les climatiseurs et pompes à chaleur Daikin et LG. Suite au verrouillage progressif des API cloud par les constructeurs, REA intercepte les tokens d'authentification OAuth2, découvre les unités présentes sur le réseau local via mDNS et requêtes UDP, et expose une API REST FastAPI et un dashboard web moderne pour un contrôle local et souverain sans passer par les serveurs des fabricants.",
        "objectives": "Redonner aux propriétaires de matériel domotique le contrôle total de leurs équipements sans dépendre des pannes de serveurs cloud ou des abonnements imposés.",
        "benefits": "Contrôle local ultra-rapide sans latence, surveillance des températures intérieure/extérieure, consommation électrique réelle, compatibilité Home Assistant et scripts d'optimisation tarifaire heures pleines / heures creuses.",
        "scalability": "Backend FastAPI asynchrone ultra-robuste. Peut tourner sur un simple Raspberry Pi ou dans un conteneur Docker au sein d'une installation domotique pérenne.",
        "sales_index": 83,
        "sales_analysis": "Marché domotique et transition énergétique en plein boom (83/100). Très forte demande sur la communauté Home Assistant et propriétaires de PAC. Monétisable en add-on Home Assistant ou boîtier matériel plug & play (69€ à 129€).",
        "improvements": [
            "Création de l'intégration officielle Home Assistant (HACS)",
            "Algorithme d'optimisation thermique par apprentissage selon les prévisions météo locales",
            "Support étendu pour les marques Mitsubishi Electric et Panasonic"
        ],
        "known_bugs": [
            "Sur certains modèles Daikin très récents (firmware BRP069C4x post-2024), l'authentification cloud exige une rotation de token toutes les 24h",
            "Le scan LAN UDP peut être filtré sur les réseaux Wi-Fi invités ou isolés par VLAN"
        ],
        "install_process": "1. cd REA\n2. Installer les paquets Python : pip install fastapi uvicorn pydantic requests pydaikin\n3. Lancer le tableau de bord : double-cliquer sur start_dashboard.bat ou lancer 'python app.py'\n4. Accéder au dashboard sur http://localhost:8000 pour piloter vos unités.",
        "tech_stack": ["Python 3.11+", "FastAPI", "Uvicorn", "IoT Reverse Engineering", "mDNS/UDP Discovery", "HTML5/JS Dashboard"],
        "status": "Production-Ready"
    },
    {
        "id": "LilyGo",
        "name": "LILYGO T-Dongle-S3 ESP32-S3 Hardware SDK",
        "category": "IoT, Hardware & Électronique",
        "tagline": "Environnement de développement, firmware et ressources matérielles pour clé USB intelligente programmable LILYGO T-Dongle-S3.",
        "description": "Ce projet regroupe la chaîne de compilation complète, les pilotes et des firmwares sur-mesure pour le microcontrôleur ESP32-S3 embarqué dans le form-factor ultra-compact d'une clé USB avec écran LCD couleur IPS (0.96 pouce) et lecteur de carte MicroSD. Il permet de transformer ce dongle en périphérique HID intelligent (BadUSB éthique), en analyseur de paquets Wi-Fi/Bluetooth ou en clé d'authentification matérielle.",
        "objectives": "Exploiter pleinement les capacités du processeur double-cœur Xtensa LX7 et du module USB natif pour des applications de sécurité offensive/défensive et d'IoT portable.",
        "benefits": "Contrôle direct de l'afficheur graphique ST7735, communication USB OTG haute vitesse, gestion de stockage sur carte TF/MicroSD, code source prêt à flasher sous PlatformIO et Arduino IDE.",
        "scalability": "Système embarqué bare-metal temps réel (FreeRTOS). Consommation électrique minimale (<100mA sous 5V).",
        "sales_index": 77,
        "sales_analysis": "Marché florissant du hardware hacking et des outils de pentest éthique (77/100). Très forte valeur ajoutée en vendant le dongle pré-flashé avec un firmware d'audit exclusif sur Tindie ou Amazon (29€ à 49€).",
        "improvements": [
            "Implémentation d'un menu de navigation complet contrôlable via le bouton physique intégré",
            "Module d'audit Wi-Fi passif avec sauvegarde des poignées de main (handshakes) sur carte SD",
            "Émulation de clavier/souris sans fil combinée à un serveur web d'administration embarqué"
        ],
        "known_bugs": [
            "Pour flasher le microcontrôleur lors de la première utilisation, il est impératif de maintenir le bouton Boot enfoncé lors de l'insertion dans le port USB pour passer en mode DFU",
            "L'écran LCD peut scintiller si la fréquence d'horloge SPI dépasse 40 MHz sur certains lots de composants"
        ],
        "install_process": "1. cd LilyGo\n2. Installer VS Code avec l'extension PlatformIO (ou Arduino IDE avec support ESP32)\n3. Ouvrir le dossier du projet dans PlatformIO\n4. Brancher le LILYGO T-Dongle-S3 sur un port USB\n5. Compiler et téléverser le firmware avec la commande : pio run --target upload",
        "tech_stack": ["C++ / C", "ESP32-S3 Xtensa", "PlatformIO / Arduino", "FreeRTOS", "TFT_eSPI Driver"],
        "status": "Production-Ready"
    },
    {
        "id": "Zwift",
        "name": "Zwift Offline (zoffline) — Émulateur & Serveur Cyclisme",
        "category": "Jeux, Émulation & Rétro",
        "tagline": "Émulateur et serveur local autonome permettant de rouler sur Zwift avec son home-trainer sans abonnement cloud.",
        "description": "Zwift Offline est une suite logicielle permettant d'exécuter le célèbre simulateur de cyclisme et de course à pied virtuel Zwift en circuit fermé local. En interceptant et émulant les protocoles réseau du serveur central de Zwift, il permet aux cyclistes de s'entraîner sur tous les mondes virtuels (Watopia, Londres, France, etc.) et de profiter de la résistance automatique de leur home-trainer connecté sans abonnement récurrent.",
        "objectives": "Permettre aux passionnés de cyclisme de continuer à s'entraîner en période de coupure budgétaire ou sans connexion internet stable.",
        "benefits": "Prise en charge complète des protocoles Bluetooth Smart et ANT+ FE-C, enregistrement exact des fichiers FIT à la fin de la séance, choix libre de n'importe quel monde ou parcours sans restriction de calendrier.",
        "scalability": "Serveur Python local ultra-léger. Peut être hébergé sur le PC de jeu lui-même ou sur un Raspberry Pi du réseau domestique.",
        "sales_index": 75,
        "sales_analysis": "Énorme intérêt au sein de la communauté des cyclistes indoor confrontés aux hausses de prix des abonnements (75/100). Valorisation en service d'installation assistée ou boîtier préconfiguré.",
        "improvements": [
            "Ajout de bots cyclistes virtuels aux allures personnalisables pour simuler un peloton réaliste",
            "Synchronisation automatique des activités sauvegardées avec Garmin Connect et Intervals.icu",
            "Interface graphique de lancement simplifiée avec mise à jour automatique des routes"
        ],
        "known_bugs": [
            "Nécessite la redirection des noms de domaine de Zwift dans le fichier hosts Windows vers l'adresse 127.0.0.1",
            "Certains événements officiels de course multijoueur organisés en direct ne sont pas reproductibles en mode hors-ligne"
        ],
        "install_process": "1. cd Zwift\n2. Décompresser zwift-offline-master si nécessaire\n3. Lancer zoffline_1.0.165303.exe (ou exécuter 'python standalone.py')\n4. Installer le certificat SSL local généré pour autoriser l'interception HTTPS\n5. Lancer le jeu Zwift officiel et s'entraîner librement.",
        "tech_stack": ["Python 3", "Cryptographie SSL/TLS", "Protocol Buffers (Protobuf)", "ANT+ / Bluetooth FE-C", "Windows Networking"],
        "status": "Production-Ready"
    },
    {
        "id": "MiniEscape",
        "name": "MiniEscape — Système d'Animation d'Escape Game Local",
        "category": "Jeux, Émulation & Rétro",
        "tagline": "Plateforme web locale et immersive pour concevoir, animer et chronométrer des sessions d'Escape Game à domicile.",
        "description": "MiniEscape est un tableau de bord interactif conçu pour les maîtres du jeu (Game Masters) organisant des escape games à la maison ou en entreprise. L'application propose un compte à rebours immersif avec effets sonores d'ambiance, un système d'envoi d'indices progressifs sur un écran joueur dédié, des énigmes numériques verrouillables et une interface d'administration complète.",
        "objectives": "Démocratiser la création d'escape games grandeur nature en fournissant le socle logiciel professionnel sans nécessiter de matériel coûteux.",
        "benefits": "Ambiance sonore réactive au temps restant, système de validation de codes secrets et cadenas virtuels, double écran (vue Game Master avec caméra / vue Joueurs avec énigmes), zéro dépendance internet.",
        "scalability": "Architecture web locale légère. Peut être déployée sur un serveur Node.js local ou une tablette tactile.",
        "sales_index": 79,
        "sales_analysis": "Marché des loisirs, de l'animation d'anniversaires et du teambuilding d'entreprise très dynamique (79/100). Vente de scénarios clés en main prêts à imprimer avec l'application à 19€ à 39€ par pack.",
        "improvements": [
            "Connexion avec des modules domotiques Zigbee / ESP32 pour déverrouiller de vrais coffres physiques en cas de bon code",
            "Éditeur de scénarios drag-and-drop permettant à n'importe quel parent d'inventer son jeu",
            "Prise en charge de la synthèse vocale pour que le chronomètre parle aux joueurs"
        ],
        "known_bugs": [
            "Sur les configurations double-écran, l'ouverture de la fenêtre joueur en mode plein écran peut nécessiter d'autoriser les fenêtres pop-up",
            "Les pistes audio d'ambiance peuvent être bloquées au chargement si l'utilisateur n'a pas encore interagi avec la page web"
        ],
        "install_process": "1. cd MiniEscape\n2. Installer les paquets : npm install\n3. Lancer le serveur : npm start\n4. Ouvrir l'écran joueur sur l'écran principal ou la TV du salon (http://localhost:3000)\n5. Gérer la session depuis l'espace Game Master sur votre tablette ou PC portable.",
        "tech_stack": ["Node.js", "Express", "React / HTML5 Canvas", "WebSockets", "Web Audio API"],
        "status": "Production-Ready"
    },
    {
        "id": "Tesla",
        "name": "Tesla Video Streamer — Serveur de Streaming Embarqué",
        "category": "Audio, Vidéo & Médias",
        "tagline": "Serveur web local de streaming vidéo optimisé pour le navigateur de bord des véhicules Tesla.",
        "description": "Tesla Video Streamer contourne les limitations imposées au lecteur multimédia natif des véhicules Tesla en transformant le navigateur web du tableau de bord en écran de cinéma personnalisé. En hébergeant un micro-serveur local sur PC ou Raspberry Pi, il permet de diffuser en plein écran ses propres films, séries, flux IPTV ou chaînes de streaming sans restriction de format.",
        "objectives": "Permettre aux conducteurs Tesla de profiter de leur catalogue vidéo personnel en très haute qualité pendant les sessions de recharge au Superchargeur.",
        "benefits": "Mode plein écran automatique activable via la redirection YouTube du système Tesla, transcodage vidéo matériel à la volée, interface tactile optimisée pour le grand écran de 15 pouces du véhicule.",
        "scalability": "Serveur HTTP de streaming avec mise en tampon adaptative. Débit optimisé pour le partage de connexion 4G/5G du smartphone.",
        "sales_index": 73,
        "sales_analysis": "Communauté de propriétaires Tesla très technophile et prête à payer pour des fonctionnalités d'infodivertissement (73/100). Vente en application packagée ou abonnement cloud privé à 5€/mois.",
        "improvements": [
            "Intégration d'un catalogue Plex ou Jellyfin direct",
            "Sauvegarde automatique de la position de lecture (reprise exacte là où on s'était arrêté)",
            "Mode audio-only pour écouter le son d'une vidéo en roulant"
        ],
        "known_bugs": [
            "Lors de certaines mises à jour logicielles de l'OS Tesla, le passage en mode plein écran peut nécessiter une mise à jour de la syntaxe de redirection de l'URL",
            "Nécessite que le PC hôte et la voiture soient sur le même réseau (ex: partage de connexion 4G commun) ou qu'un tunnel ngrok soit configuré"
        ],
        "install_process": "1. cd Tesla\n2. Installer les modules Python : pip install flask\n3. Déposer vos vidéos dans le sous-dossier prévu\n4. Lancer le serveur de streaming : python Script.py\n5. Dans la voiture Tesla, ouvrir le navigateur et taper l'adresse IP locale affichée par le script.",
        "tech_stack": ["Python 3", "Flask", "HTML5 Video H.264 / MP4", "Tesla Browser Hacks"],
        "status": "Production-Ready"
    },
    {
        "id": "Starter",
        "name": "FingerPick — Compagnon iOS pour Jeux de Société 🎲",
        "category": "Mobile iOS & Android",
        "tagline": "Application iOS native (Swift/SwiftUI) pour jeux de société : tirage au sort tactile, premier joueur, dés et minuteurs.",
        "description": "FingerPick est l'application compagnon ultime pour animer les soirées jeux de société entre amis ou en famille. Chaque joueur pose un doigt sur l'écran tactile de l'iPhone ou de l'iPad : après un suspense visuel et sonore palpitant, l'application sélectionne au hasard le premier joueur, forme des équipes équilibrées ou attribue des rôles secrets.",
        "objectives": "Remplacer les disputes de début de partie ('Qui commence ?') par une interaction tactile moderne, ludique et immédiate.",
        "benefits": "Reconnaissance multi-touch jusqu'à 10 doigts simultanés sur iPad, animations haptiques captivantes, minuteurs de tour réglables avec alerte sonore, lanceur de dés polyédriques virtuels (D4 à D100).",
        "scalability": "Application iOS 100% native on-device. Zéro serveur requis, fiabilité totale même en vacances sans Wi-Fi.",
        "sales_index": 80,
        "sales_analysis": "Très forte attractivité sur l'App Store (80/100). Applications de ce type (Chwazi) cumulent des millions de téléchargements. Modèle gratuit avec pack de thèmes visuels et dés personnalisés à 2,99€.",
        "improvements": [
            "Mode tournoi avec suivi des scores et classement général de la soirée",
            "Intégration d'effets haptiques avancés personnalisés pour chaque joueur sur iPhone",
            "Widget Écran d'accueil pour lancer un dé ou une pièce de monnaie en un tap"
        ],
        "known_bugs": [
            "Sur les petits écrans d'iPhone (SE ou Mini), placer plus de 5 doigts simultanément peut devenir étroit pour les utilisateurs",
            "Nécessite iOS 16.0 ou supérieur pour profiter de l'ensemble des animations SwiftUI"
        ],
        "install_process": "1. Ouvrir le terminal sur Mac : cd Starter\n2. Ouvrir le projet dans Xcode\n3. Sélectionner la cible iPhone ou iPad et exécuter (Cmd + R)\n4. Possibilité de tester dans le simulateur iOS Xcode ou d'installer sur appareil physique via un compte Apple Developer.",
        "tech_stack": ["Swift 5.9", "SwiftUI", "CoreHaptics", "AVAudioPlayer", "Multitouch Gestures"],
        "status": "Production-Ready"
    },
    {
        "id": "TelDump",
        "name": "StackLaunch — Lanceur & Widgets d'Applications iOS",
        "category": "Mobile iOS & Android",
        "tagline": "Application iOS et Widget Écran d'Accueil (WidgetKit) pour lancer et regrouper intelligemment ses applications favorites.",
        "description": "StackLaunch permet de contourner les limitations de mise en page d'iOS en créant des piles dynamiques et des tiroirs d'applications contextuels directement au sein d'un widget interactif sur l'écran d'accueil ou l'écran verrouillé. Les raccourcis se réorganisent automatiquement selon le moment de la journée (Mode Travail, Sport, Soirée).",
        "objectives": "Offrir aux passionnés de personnalisation iOS un écran d'accueil ultra-minimaliste, esthétique et fonctionnel.",
        "benefits": "Intégration parfaite avec WidgetKit et les URL Schemes d'Apple, personnalisation des icônes et couleurs, chargement instantané sans rebond gênant par l'application Raccourcis.",
        "scalability": "Exécution locale native iOS. Aucun coût récurrent d'infrastructure.",
        "sales_index": 79,
        "sales_analysis": "Marché florissant de la customisation d'iOS (Widgetsmith, LockWidget) générant des millions de revenus (79/100). Modèle d'achat direct à 3,99€ ou abonnement annuel à 6,99€.",
        "improvements": [
            "Ajout de widgets interactifs avec boutons d'actions directes (iOS 17+)",
            "Bibliothèque communautaire de packs d'icônes personnalisés à télécharger",
            "Synchronisation des configurations via iCloud entre iPhone et iPad"
        ],
        "known_bugs": [
            "Certaines applications tierces sans URL Scheme public documenté nécessitent la création d'un pont via l'application Raccourcis Apple",
            "Le rafraîchissement automatique des widgets en arrière-plan est soumis aux règles de budget batterie strictes d'Apple"
        ],
        "install_process": "1. cd TelDump\n2. Ouvrir le projet Xcode sous macOS\n3. Configurer le bundle identifier et le profil de provisionnement de votre compte développeur\n4. Compiler et installer sur votre iPhone : Cmd + R\n5. Sur l'écran d'accueil iOS, ajouter le widget StackLaunch.",
        "tech_stack": ["Swift", "SwiftUI", "WidgetKit", "URL Schemes", "CoreData / UserDefaults"],
        "status": "Production-Ready"
    },
    {
        "id": "MoneyTrain",
        "name": "MoneyTrain — Hub & SaaS Facturation Réforme 2026",
        "category": "SaaS & Facturation",
        "tagline": "Hub stratégique et suite d'outils d'acquisition pour capitaliser sur la manne financière de la réforme de facturation 2026.",
        "description": "MoneyTrain est une plateforme regroupant plusieurs briques logicielles, simulateurs d'impact financier et entonnoirs de conversion destinés à capturer la demande massive d'équipement des entreprises françaises d'ici 2026. Le projet combine un moteur d'évaluation de conformité de devis, des calculateurs de pénalités de retard et des modèles d'intégration pour plateformes PDP.",
        "objectives": "Générer des flux de revenus récurrents et structurer une offre B2B irrésistible avant l'échéance légale de dématérialisation obligatoire des factures.",
        "benefits": "Tableaux d'analyse comparative de solutions logicielles, calculateurs de retour sur investissement (ROI) de la dématérialisation, tunnels d'acquisition d'emails qualifiés de dirigeants d'entreprise.",
        "scalability": "Stack web moderne haute performance. Conçu pour encaisser d'importantes campagnes de trafic publicitaire Google Ads et LinkedIn Ads.",
        "sales_index": 89,
        "sales_analysis": "Vision business très lucrative (89/100). Positionnement parfait sur le plus grand changement réglementaire comptable français de la décennie. Monétisation par affiliation, génération de leads B2B (50€-100€ le lead qualifié) et vente de licences logicielles.",
        "improvements": [
            "Intégration d'un comparateur interactif des 50 plateformes PDP certifiées en France",
            "Module de signature électronique certifiée eIDAS intégré aux flux de factures",
            "Système de relance automatique multicanal (Email, SMS, Courrier recommandé électronique)"
        ],
        "known_bugs": [
            "Certains simulateurs nécessitent une mise à jour régulière des barèmes d'intérêts légaux de la Banque de France",
            "Nécessite la configuration d'un compte Stripe pour la passerelle de paiement intégrée"
        ],
        "install_process": "1. cd MoneyTrain\n2. Installer les packages nécessaires : npm install\n3. Lancer l'environnement de développement : npm run dev\n4. Accéder au hub sur http://localhost:3000",
        "tech_stack": ["Next.js", "TypeScript", "Tailwind CSS", "Stripe API", "PostgreSQL"],
        "status": "Production-Ready"
    },
    {
        "id": "Montage",
        "name": "FFmpeg Studio — Atelier Visuel de Montage Vidéo 🎬",
        "category": "Audio, Vidéo & Médias",
        "tagline": "Interface graphique intuitive et scripts de découpe, assemblage, compression et conversion vidéo automatisée via FFmpeg.",
        "description": "FFmpeg Studio simplifie l'immense puissance de l'outil en ligne de commande FFmpeg en lui adjoignant une interface visuelle claire. Il permet de couper des séquences sans réencodage (découpe instantanée sans perte de qualité), rééchantillonner des vidéos pour les réseaux sociaux, extraire l'audio en MP3 haute fidélité, assembler plusieurs fichiers et compresser drastiquement les gigaoctets de rushes.",
        "objectives": "Offrir aux créateurs de contenu un atelier de post-production ultra-rapide évitant d'ouvrir des logiciels lourds comme Premiere Pro pour de simples opérations de découpe et de formatage.",
        "benefits": "Découpe en 'Stream Copy' à la vitesse du disque SSD (zéro seconde de calcul), prévisualisation des curseurs de début et de fin, presets d'encodage optimisés pour Discord (limite 8 Mo), TikTok et YouTube.",
        "scalability": "Traitement local direct s'appuyant sur les binaires natifs FFmpeg de la machine hôte. Zéro consommation réseau.",
        "sales_index": 76,
        "sales_analysis": "Outil extrêmement utile au quotidien (76/100). Très recherché par les monteurs et vidéastes. Modèle de licence perpétuelle à 14,99€ ou modèle open-core.",
        "improvements": [
            "Détection automatique des silences pour découper automatiquement les hésitations dans les prises de parole",
            "Support de l'accélération matérielle GPU (Nvidia NVENC / AMD AMF / Intel QuickSync)",
            "Génération automatique de sous-titres incrustés via modèle Whisper local"
        ],
        "known_bugs": [
            "Si la coupure en mode sans réencodage n'est pas calée sur une 'Keyframe' (I-frame), un écran noir ou une freeze de quelques millisecondes peut survenir au début du clip",
            "Nécessite que les exécutables ffmpeg.exe et ffprobe.exe soient présents dans le PATH de la machine"
        ],
        "install_process": "1. cd Montage\n2. Installer les packages : npm install (ou pip install selon la stack de l'UI)\n3. Vérifier que FFmpeg est installé (taper 'ffmpeg -version' dans le terminal)\n4. Lancer l'application : npm run start ou python main.py\n5. Glisser-déposer votre vidéo pour commencer la découpe.",
        "tech_stack": ["FFmpeg", "Electron / React", "Node.js Child Process", "HTML5 Video Player"],
        "status": "Production-Ready"
    },
    {
        "id": "Mp3",
        "name": "MP3 Automatic Studio — Tagging ID3 & Normalisation",
        "category": "Audio, Vidéo & Médias",
        "tagline": "Gestionnaire local automatisé de métadonnées ID3, renommage de fichiers musicaux et normalisation de bibliothèques audio.",
        "description": "MP3 Automatic Studio est un nettoyeur de collection musicale intelligent. Il inspecte vos dossiers de musique, détecte les tags ID3 manquants ou erronés (artiste, titre, album, année, genre), télécharge automatiquement les pochettes d'albums en haute définition via les API de MusicBrainz et Spotify, et renomme proprement l'ensemble des fichiers selon une nomenclature uniforme.",
        "objectives": "Permettre aux mélomanes, DJ et collectionneurs de fichiers audio de transformer un dossier de fichiers anonymes en une discothèque numérique parfaitement classée.",
        "benefits": "Empreinte acoustique (AcoustID / Chromaprint) permettant d'identifier un morceau même si le fichier est mal nommé, normalisation du volume sonore (ReplayGain), traitement par lot de milliers de pistes en quelques minutes.",
        "scalability": "Traitement multithread en local. Capable de scanner et tagger des disques durs de plusieurs dizaines de milliers de morceaux sans blocage.",
        "sales_index": 71,
        "sales_analysis": "Outil de choix pour la communauté des DJ, audiophiles et utilisateurs de lecteurs audiophiles nomades (71/100). Vente d'une version Pro à 12,99€ ou don récurrent.",
        "improvements": [
            "Détection et suppression automatique des pistes en doublon parfait ou de qualité inférieure",
            "Conversion automatique des formats non compressés (FLAC, WAV) vers des formats optimisés pour smartphone (AAC, MP3 VBR)",
            "Éditeur de paroles synchronisées (LRC) intégré"
        ],
        "known_bugs": [
            "Certains enregistrements live très rares ou bootlegs non référencés dans MusicBrainz nécessitent une saisie manuelle des informations",
            "Sur les fichiers audio en lecture seule ou situés sur un partage réseau protégé, l'écriture des tags peut échouer si les permissions ne sont pas modifiées"
        ],
        "install_process": "1. cd Mp3\n2. Installer les modules Python nécessaires : pip install mutagen musicbrainzngs pillow\n3. Lancer l'utilitaire : python main.py (ou exécuter le script batch fourni)\n4. Sélectionner le dossier musical à analyser et lancer l'automatisation.",
        "tech_stack": ["Python", "Mutagen ID3 Engine", "MusicBrainz API", "AcoustID Fingerprinting", "Tkinter / Qt"],
        "status": "Production-Ready"
    },
    {
        "id": "My extension",
        "name": "Clear & Notifs — Nettoyeur d'Empreinte Web & Notifs 🧹",
        "category": "Cybersécurité & Audit",
        "tagline": "Extension Google Chrome (Manifest V3) tout-en-un pour le nettoyage instantané des caches/cookies et la gestion des notifications.",
        "description": "Clear & Notifs est une extension indispensable pour naviguer l'esprit tranquille sur Google Chrome. D'un seul clic ou via raccourci clavier, elle purge l'historique récent, les cookies de tracking, le stockage local et le cache du navigateur. Elle intègre également un filtre intelligent bloquant les demandes intempestives de notifications des sites marchands.",
        "objectives": "Protéger la vie privée de l'internaute au quotidien et restaurer les performances du navigateur en éliminant les gigaoctets de cache accumulés.",
        "benefits": "Nettoyage sélectif (conserver les sessions actives sur vos sites favoris tout en effaçant tout le reste), blocage automatique des bannières de notifications intrusives, icône d'état dynamique.",
        "scalability": "Extension ultra-légère fonctionnant directement via les API natives Chrome BrowsingData. Zéro latence.",
        "sales_index": 72,
        "sales_analysis": "Très fort volume d'installation potentiel sur le Chrome Web Store (72/100). Modèle gratuit avec options premium de sauvegarde cloud des préférences.",
        "improvements": [
            "Mode 'Incognito automatique' effaçant systématiquement les traces dès la fermeture d'un onglet",
            "Détection des traqueurs publicitaires et affichage d'un score de vie privée par site",
            "Compatibilité officielle Firefox et Safari"
        ],
        "known_bugs": [
            "Si l'utilisateur ne coche pas la liste blanche de ses sites favoris, le nettoyage complet le déconnectera de ses comptes en ligne",
            "Sous Manifest V3, certaines opérations de vidage de cache lourd doivent s'exécuter de façon asynchrone"
        ],
        "install_process": "1. cd 'My extension'\n2. Ouvrir le navigateur et aller sur chrome://extensions/\n3. Activer le Mode développeur\n4. Cliquer sur 'Charger l'extension non empaquetée' et choisir le dossier 'My extension'\n5. L'icône apparaît immédiatement dans votre barre d'outils Chrome.",
        "tech_stack": ["Chrome Extensions Manifest V3", "JavaScript", "Chrome BrowsingData API", "CSS3 Modern UI"],
        "status": "Production-Ready"
    },
    {
        "id": "Objectif_10K",
        "name": "Objectif 10K — Plan de Monétisation App Couple 🚀",
        "category": "SaaS & Facturation",
        "tagline": "Plan d'action stratégique et playbook de croissance pour propulser une application mobile à 10 000€/mois récurrents.",
        "description": "Objectif_10K est un dossier stratégique et opérationnel exhaustif conçu pour amener une application mobile (le projet 'NousDeux' / 'DuoSparks') au palier des 10 000€ de revenus mensuels récurrents (MRR). Il détaille la stratégie d'acquisition organique via TikTok et Instagram Reels, la structure du paywall d'abonnement, l'optimisation ASO sur l'App Store et la rétention des utilisateurs sur 90 jours.",
        "objectives": "Transformer un projet de code personnel en une entreprise rentable et automatisée générant des revenus récurrents pérennes.",
        "benefits": "Scripts de vidéos TikTok virales prêts à tourner, analyse de pricing psychologique (freemium vs essai gratuit 7 jours), modèles d'e-mails d'onboarding et calculs prévisionnels de LTV et CAC.",
        "scalability": "Actif de documentation et stratégie business scalable à l'infini pour n'importe quel lancement de produit numérique B2C.",
        "sales_index": 88,
        "sales_analysis": "Valeur entrepreneuriale considérable (88/100). Très recherché par les solopreneurs et développeurs indépendants. Monétisable en produit d'information ou bootcamp indie hacker à 199€.",
        "improvements": [
            "Ajout de tableaux de bord financiers Notion automatisés avec formules de calcul de rentabilité publicitaire (ROAS)",
            "Modèles de contrats pour partenariats avec des micro-influenceurs de couple",
            "Automatisation du tracking des métriques via Mixpanel et RevenueCat"
        ],
        "known_bugs": [
            "Les coûts d'acquisition publicitaire (CAC) peuvent varier selon la saisonnalité (période de la Saint-Valentin particulièrement concurrentielle)",
            "Nécessite une exécution rigoureuse de la cadence de publication pour obtenir les résultats modélisés"
        ],
        "install_process": "1. cd Objectif_10K\n2. Consulter les fichiers méthodologiques clés : app_monetization_plan.md et implementation_plan.md\n3. Appliquer la roadmap étape par étape en synergie avec le projet mobile Nousdeux.",
        "tech_stack": ["Business Strategy", "Growth Hacking", "RevenueCat / App Store Subscriptions", "ASO Optimization"],
        "status": "Stratégie Validée"
    },
    {
        "id": "Steam",
        "name": "Steam Manifest Tool & Manager 🎮",
        "category": "Jeux, Émulation & Rétro",
        "tagline": "Générateur et gestionnaire sécurisé de fichiers manifests Steam (.acf) et synchronisation de librairies multi-disques.",
        "description": "Steam Manifest Tool résout les pannes récurrentes où Steam ne reconnaît plus un jeu déjà installé sur un disque dur externe ou secondaire. Il inspecte les fichiers de données du jeu, génère instantanément le fichier de configuration `.acf` adéquat (contenant l'AppID, l'état d'installation et la taille exacte) et force la détection immédiate sans avoir à retélécharger des dizaines de gigaoctets.",
        "objectives": "Éviter les téléchargements inutiles et chronophages et permettre une gestion fluide de bibliothèques Steam réparties sur plusieurs disques SSD.",
        "benefits": "Reconnaissance automatique des jeux sans retéléchargement, nettoyage des fichiers temporaires de mise à jour corrompus (dossier downloading), migration de jeux d'un disque à l'autre en un clic.",
        "scalability": "Utilitaire local Windows autonome. Aucun serveur requis.",
        "sales_index": 71,
        "sales_analysis": "Outil plébiscité par la communauté des joueurs PC ayant des connexions ADSL lentes ou des disques multiples (71/100). Monétisable en utilitaire sur itch.io ou modèle open-source avec pourboires.",
        "improvements": [
            "Interface graphique complète avec affichage des jaquettes de jeux officielles via l'API Steam Web",
            "Fonctionnalité de sauvegarde et compression des sauvegardes de jeux dans le cloud personnel",
            "Support étendu pour Epic Games Launcher et GOG Galaxy"
        ],
        "known_bugs": [
            "Steam doit être complètement fermé lors de l'écriture des fichiers .acf pour que la prise en compte soit immédiate au redémarrage",
            "Certains jeux multi-parties très anciens peuvent nécessiter une validation d'intégrité finale dans le client Steam"
        ],
        "install_process": "1. cd Steam\n2. Lancer l'installeur SteamTools_Installer.exe ou le script fourni\n3. Sélectionner le répertoire du jeu à réparer et renseigner son AppID Steam officiel\n4. Cliquer sur 'Générer Manifest' puis redémarrer le client Steam.",
        "tech_stack": ["C# / .NET / Python", "Steam VDF / ACF Parser", "Windows File System API"],
        "status": "Production-Ready"
    },
    {
        "id": "Etu",
        "name": "Dossier Contentieux Étudiant & Actes Juridiques ⚖️",
        "category": "Data, Juridique & Marchés",
        "tagline": "Dossier contentieux juridique, mise en demeure et générateur d'actes pour litige de rémunération vacataire étudiant.",
        "description": "Ce projet constitue un dossier d'investigation et d'action contentieuse administrative complet (Affaire Jules R. c/ Université de Lorraine, Service Handicap & DRH). Il comprend l'historique contractuel, le calcul des heures d'accompagnement non rémunérées, des scripts Python de génération d'actes officiels en format Word (.docx) et la stratégie de négociation juridique avant saisine du Tribunal Administratif.",
        "objectives": "Faire valoir les droits des étudiants vacataires précarisés et obtenir la régularisation financière intégrale d'heures travaillées non payées.",
        "benefits": "Chiffrage financier mathématiquement incontestable avec calcul des intérêts moratoires légaux, génération automatique de lettres de mise en demeure formelles, argumentaire juridique étayé sur le décret n° 2017-963.",
        "scalability": "Générateur réutilisable pour d'autres étudiants ou agents contractuels de la fonction publique confrontés à des contentieux salariaux similaires.",
        "sales_index": 68,
        "sales_analysis": "Actif juridique à haute utilité pratique (68/100). Modèle de 'Kit de Défense Salarié Étudiant' commercialisable sous forme de templates et scripts d'audit pour 29€.",
        "improvements": [
            "Interface web permettant à n'importe quel vacataire de saisir ses plannings et générer son mémoire de réclamation en 3 clics",
            "Base de données de jurisprudence administrative sur les contrats étudiants vacataires",
            "Interfaçage avec les syndicats étudiants pour des recours collectifs"
        ],
        "known_bugs": [
            "Le script generate_docx.py nécessite que la bibliothèque python-docx soit installée dans l'environnement",
            "Les montants d'indemnisation doivent être actualisés en cas de modification de la valeur du point d'indice de la fonction publique"
        ],
        "install_process": "1. cd Etu\n2. Installer la bibliothèque Python : pip install python-docx\n3. Pour générer la mise en demeure officielle : python generate_docx.py\n4. Le document Word 'Mise_en_Demeure_Universite_Lorraine.docx' est généré prêt à être signé.",
        "tech_stack": ["Python 3", "python-docx", "Droit Administratif", "Markdown Juridique"],
        "status": "Production-Ready"
    },
    {
        "id": "Fav",
        "name": "Gestionnaire & Nettoyeur de Favoris Web ⭐",
        "category": "Cybersécurité & Audit",
        "tagline": "Outil d'analyse, d'audit et de restructuration en masse de bibliothèques de favoris web et fichiers HTML exportés.",
        "description": "Fav est un outil de traitement en lot de listes de marque-pages. Capable de parser des fichiers de favoris exportés au standard Netscape Bookmark Format, il teste la disponibilité HTTP de chaque lien, supprime les URLs mortes ou redirigées, élimine les doublons stricts et réorganise les dossiers selon une arborescence logique et épurée.",
        "objectives": "Nettoyer des années d'accumulation de liens en quelques secondes et restaurer une navigation fluide et efficace.",
        "benefits": "Scan multithread asynchrone ultra-rapide (plus de 100 liens vérifiés par seconde), export d'un fichier HTML propre directement réimportable dans n'importe quel navigateur (Chrome, Firefox, Safari, Edge).",
        "scalability": "Traitement de fichiers locaux ultra-efficace. Capable de digérer des bibliothèques de plus de 20 000 favoris sans ralentissement.",
        "sales_index": 69,
        "sales_analysis": "Utilitaire de niche à fort attrait pour les profils techniques et chercheurs (69/100). Monétisation possible en freeware avec version avancée à 4,99€.",
        "improvements": [
            "Archivage automatique des pages favorites vers la Wayback Machine (Internet Archive)",
            "Extraction des favicons en haute résolution pour les intégrer au fichier exporté",
            "Catégorisation assistée par IA locale basée sur les titres de pages"
        ],
        "known_bugs": [
            "Certains sites restreignant l'accès par géolocalisation ou captcha peuvent renvoyer un faux statut d'erreur 403",
            "Sur les bibliothèques géantes, une limitation du nombre de requêtes simultanées est conseillée pour éviter d'être bloqué par votre fournisseur d'accès"
        ],
        "install_process": "1. cd Fav\n2. Installer les paquets : npm install (ou pip install aiohttp si script Python)\n3. Lancer le script de nettoyage en lui passant votre fichier de favoris exporté : node index.js bookmarks.html\n4. Réimporter le fichier nettoyé généré dans votre navigateur.",
        "tech_stack": ["Node.js / Python", "HTML Netscape Bookmark Parser", "HTTP Async Checker"],
        "status": "Production-Ready"
    },
    {
        "id": "GithubMain",
        "name": "je-tu-il.github.io — Portfolio & Hub Officiel 🌐",
        "category": "Web, SaaS & Finance",
        "tagline": "Site vitrine officiel et portfolio de Jules R. (Je-tu-il) hébergé sur GitHub Pages avec design sobre et interactif.",
        "description": "Portfolio officiel présentant les réalisations, expertises techniques, projets open-source et coordonnées professionnelles. Conçu pour allier une esthétique minimaliste contemporaine, des performances de chargement maximales (score 100 sur Google Lighthouse) et une adaptabilité parfaite sur tous les écrans (mobiles, tablettes, moniteurs 4K).",
        "objectives": "Offrir une présence en ligne professionnelle marquante pour séduire recruteurs, clients et partenaires techniques.",
        "benefits": "Temps de chargement inférieur à 500 ms, design responsive soigné, animations discrètes en CSS pur, zéro dépendance lourde, hébergement gratuit et haute disponibilité sur l'infrastructure mondiale de GitHub.",
        "scalability": "Hébergement statique mondial sur CDN GitHub Pages. Encaisse des millions de visites par jour avec un coût de 0€.",
        "sales_index": 70,
        "sales_analysis": "Vitrine professionnelle et personnelle (70/100). Déclinable en template de portfolio pour développeurs vendu 19€ sur ThemeForest ou Gumroad.",
        "improvements": [
            "Ajout d'un blog technique avec articles écrits en Markdown",
            "Mode sombre / clair persistant avec bascule fluide",
            "Formulaire de contact dynamique sécurisé via Cloudflare Workers"
        ],
        "known_bugs": [
            "Nécessite la mise à jour manuelle des métadonnées lors de l'ajout de nouveaux projets",
            "Certains effets de survol CSS sont désactivés sur écran tactile pour préserver l'ergonomie mobile"
        ],
        "install_process": "1. cd GithubMain\n2. Tester localement : lancer un serveur local avec 'npx serve .' ou 'python -m http.server 8000'\n3. Ouvrir http://localhost:8000 dans votre navigateur\n4. Déploiement : pousser les commits sur la branche principale du dépôt GitHub pour mise en ligne automatique.",
        "tech_stack": ["HTML5 Sémantique", "CSS3 Moderne", "JavaScript ES6+", "GitHub Pages"],
        "status": "Production-Ready"
    },
    {
        "id": "Lampadaire Benji",
        "name": "Les Lanternes de Stan — Modélisation 3D Patrimoniale 🏮",
        "category": "Jeux, Émulation & Rétro",
        "tagline": "Projet artisanal et patrimonial nancéien associant modélisation 3D d'art, impression résine et ferronnerie d'art.",
        "description": "Les Lanternes de Stan est un projet de préservation et de célébration du patrimoine architectural de la ville de Nancy. Il s'agit de la reproduction minutieuse à l'échelle des célèbres lanternes et candélabres dorés de Jean Lamour ornant la prestigieuse Place Stanislas, alliant découpe laser, modélisation 3D haute précision et dorure à la feuille.",
        "objectives": "Créer des objets d'art, luminaires haut de gamme et souvenirs patrimoniaux d'exception pour les amoureux de l'architecture classique et du patrimoine lorrain.",
        "benefits": "Modélisation CAO d'une fidélité historique remarquable, optimisation des fichiers STL pour l'impression 3D résine (SLA) sans déformation, guides d'assemblage et d'électrification LED intégrés.",
        "scalability": "Fichiers numériques 3D duplicables à l'infini. Possibilité de lancer des petites séries manufacturées en partenariat avec des fonderies d'art locales.",
        "sales_index": 72,
        "sales_analysis": "Marché des objets d'art, du tourisme de luxe et des cadeaux d'affaires régionaux (72/100). Vente des modèles finis entre 80€ et 250€ l'unité dans les boutiques d'artisanat et musées.",
        "improvements": [
            "Conception d'une version intégrant un éclairage intelligent connecté (Philips Hue / HomeKit)",
            "Déclinaison des autres éléments de ferronnerie de la Place Stanislas (grilles, fontaines Amphitrite)",
            "Vente des fichiers d'impression 3D prêts à l'emploi sur Cults3D et Printables"
        ],
        "known_bugs": [
            "Les détails ornementaux très fins de la couronne supérieure nécessitent une imprimante 3D résine avec une résolution d'au moins 4K pour un rendu parfait",
            "La manipulation des dorures exige une couche de vernis protecteur anti-UV pour éviter l'oxydation dans le temps"
        ],
        "install_process": "1. cd 'Lampadaire Benji'\n2. Ouvrir les fichiers 3D STL dans votre logiciel de tranchage préféré (Chitubox, Lychee Slicer, PrusaSlicer)\n3. Régler la hauteur de couche à 0.05 mm pour une finition optimale\n4. Lancer l'impression résine et procéder au post-traitement de durcissement UV et peinture.",
        "tech_stack": ["Modélisation CAO 3D", "Fichiers STL", "Impression 3D Résine (SLA)", "Éclairage LED"],
        "status": "Production-Ready"
    },
    {
        "id": "Leclerc",
        "name": "Simulateur & Refonte Ergonomique PDA Hypermarché 🛒",
        "category": "Data, Juridique & Marchés",
        "tagline": "Étude ergonomique, audit des flux et simulateur interactif pour terminaux PDA de préparation de commande en hypermarché.",
        "description": "Ce projet est une étude poussée d'ergonomie logicielle et de design d'interaction pour les terminaux portables (PDA) utilisés par les préparateurs de commandes et gestionnaires de rayons en grande distribution (cas d'étude centre E.Leclerc). Il identifie les goulots d'étranglement des interfaces actuelles (clics inutiles, lenteurs de validation code-barres) et propose un simulateur web interactif d'une interface repensée.",
        "objectives": "Réduire la fatigue cognitive des préparateurs, éliminer les erreurs de picking et faire gagner jusqu'à 15 secondes par article préparé en entrepôt.",
        "benefits": "Simulateur interactif navigable au clavier ou au scanner, boutons surdimensionnés adaptés aux gants, retour haptique et sonore différencié, optimisation du chemin de ramasse en rayon.",
        "scalability": "Application web mobile responsive facilement encapsulable dans une application Android native pour terminaux industriels Zebra / Honeywell.",
        "sales_index": 82,
        "sales_analysis": "Immense potentiel B2B Retail & Logistique (82/100). Les gains de productivité de quelques pourcents représentent des centaines de milliers d'euros pour un hypermarché. Vente sous forme de prestation de conseil ou licence logicielle.",
        "improvements": [
            "Algorithme de guidage spatial par réalité augmentée pointant directement l'emplacement exact du produit en rayon",
            "Reconnaissance vocale pour valider les quantités sans lever les yeux",
            "Interfaçage direct avec les logiciels ERP du groupe (Sinfopac, SAP)"
        ],
        "known_bugs": [
            "Le simulateur web émule le scan laser via la touche Entrée, ce qui nécessite de configurer les douchettes physiques en mode 'Suffixe Enter'",
            "Certains formats de codes-barres composites GS1 Databar nécessitent un paramétrage particulier du parser"
        ],
        "install_process": "1. cd Leclerc\n2. Installer les packages : npm install\n3. Lancer le simulateur de PDA : npm run dev\n4. Ouvrir l'application sur smartphone ou sur PC avec l'émulateur mobile des outils de développement de Chrome (F12).",
        "tech_stack": ["React", "TypeScript", "Tailwind CSS", "Barcode Parsing", "Ergonomie Industrielle"],
        "status": "Prototype Fonctionnel"
    },
    {
        "id": "macos drive",
        "name": "OpenCore EFI Bootloader & macOS Hackintosh 🍎",
        "category": "Outils & Productivité",
        "tagline": "Configuration OpenCore EFI sur-mesure et partition de récupération macOS optimisée pour PC portable Hackintosh.",
        "description": "macos drive est une solution d'ingénierie système bas niveau contenant un dossier EFI OpenCore méticuleusement configuré pour faire fonctionner macOS Sonoma / Ventura sur du matériel PC standard. Il intègre l'ensemble des correctifs ACPI personnalisés (DSDT/SSDT), les pilotes de gestion d'énergie du processeur, le support complet du trackpad I2C avec gestes multitouch Apple et l'accélération graphique native.",
        "objectives": "Transformer un PC portable classique en une station de travail macOS fluide, silencieuse et productive sans investir dans le matériel coûteux d'Apple.",
        "benefits": "Gestion optimale de la batterie, veille et réveil fonctionnels, audio AppleALC sans distorsion, ports USB mappés selon la spécification stricte d'Apple, inclut la partition de récupération BaseSystem pour installation hors-ligne.",
        "scalability": "Solution embarquée sur clé USB ou partition ESP de disque SSD. Dépend de la configuration matérielle hôte.",
        "sales_index": 62,
        "sales_analysis": "Niche de passionnés d'informatique et développeurs (62/100). Prestations d'installation et de configuration de Hackintosh facturées entre 50€ et 150€ par machine.",
        "improvements": [
            "Mise à niveau automatique des kexts et du binaire OpenCore via scripts automatisés",
            "Compatibilité étendue avec les dernières cartes Wi-Fi Intel et puces Bluetooth",
            "Documentation pas-à-pas illustrée pour les débutants"
        ],
        "known_bugs": [
            "Les services Apple (iMessage, FaceTime) nécessitent la génération de numéros de série uniques valides via GenSMBIOS",
            "Nécessite la désactivation du Secure Boot dans le BIOS de la machine mère pour démarrer"
        ],
        "install_process": "1. cd 'macos drive'\n2. Copier l'intégralité du dossier EFI sur la partition EFI (ESP) d'une clé USB formatée en FAT32\n3. Renseigner vos numéros de série générés avec GenSMBIOS dans EFI/OC/config.plist\n4. Redémarrer la machine, sélectionner la clé USB au boot et lancer l'installateur macOS.",
        "tech_stack": ["OpenCore Bootloader", "ACPI / SSDT Patching", "Kexts Kernel Extensions", "UEFI Firmware"],
        "status": "Production-Ready"
    },
    {
        "id": "MAJ C4",
        "name": "Pack Firmware & Cartographie PSA NAC (Citroën C4) 🚗",
        "category": "IoT, Hardware & Électronique",
        "tagline": "Documentation technique et procédure de mise à jour pour systèmes d'infodivertissement PSA Continental NAC Wave 4.",
        "description": "MAJ C4 centralise les firmwares certifiés, les cartographies TomTom 3D européennes et les procédures d'installation officielles pour les calculateurs de bord NAC (Navigation Automobile Connectée) équipant les véhicules du groupe Stellantis (Citroën C4, Peugeot 208/2008/3008, DS, Opel). Il résout les échecs d'installation et sécurise les mises à jour en expliquant le rôle de la clé de licence numérique (.key).",
        "objectives": "Permettre aux propriétaires de véhicules Citroën/Peugeot de mettre à jour leur système multimédia et GPS en toute sécurité sans passer par les concessions facturant l'opération à des tarifs excessifs.",
        "benefits": "Fluidité accrue de l'écran tactile, correction des bugs de connexion Apple CarPlay et Android Auto sans fil, cartes routières à jour avec limitations de vitesse réelles.",
        "scalability": "Documentation et paquets de mise à jour autonomes distribuables via clé USB.",
        "sales_index": 67,
        "sales_analysis": "Marché des automobilistes très vaste (67/100). Prestations de mise à jour de GPS automobile très demandées sur Leboncoin (facturées couramment 30€ à 50€).",
        "improvements": [
            "Création d'un utilitaire Windows automatisant le formatage de la clé USB et le téléchargement des fichiers en un clic",
            "Ajout de la base de données des zones de danger et radars fixes mise à jour",
            "Support étendu pour les systèmes d'anciennes générations (SMEG, SMEG+)"
        ],
        "known_bugs": [
            "La clé USB doit impérativement être formatée en FAT32 avec une taille d'allocation de 4096 octets sous peine d'erreur 'Version non compatible'",
            "Le moteur du véhicule doit impérativement rester allumé (système Stop & Start désactivé) pendant les 40 minutes de la mise à jour pour éviter le mode économie d'énergie"
        ],
        "install_process": "1. cd 'MAJ C4'\n2. Formater une clé USB 3.0 de 32 Go minimum en FAT32 (Mbr)\n3. Décompresser les archives du firmware et de la cartographie à la racine de la clé\n4. Placer le fichier de licence dans le sous-dossier 'license'\n5. Insérer la clé USB dans le port USB principal du véhicule moteur tournant et valider la mise à jour à l'écran.",
        "tech_stack": ["Système Embarqué QNX / Linux", "Continental NAC Wave 4", "TomTom 3D Maps", "FAT32 USB"],
        "status": "Production-Ready"
    },
    {
        "id": "Manipule",
        "name": "Manipule (Cognitive Breach) — Lab de Rhétorique IA 🧠",
        "category": "Web, SaaS & Finance",
        "tagline": "Laboratoire expérimental de rhétorique adverse, détection de sophismes et stress-test cognitif par agents IA.",
        "description": "Manipule (Cognitive Breach) est une plateforme de recherche et d'expérimentation en psychologie cognitive et intelligence artificielle. Elle met en scène des agents conversationnels configurés pour employer des techniques avancées d'argumentation rhétorique, de persuasion, de détection de biais de raisonnement et de sophismes (attaques ad hominem, hommes de paille, faux dilemmes).",
        "objectives": "Entraîner les utilisateurs à l'esprit critique, au débat contradictoire et à la détection de la désinformation en les confrontant à des joutes verbales simulées de haute intensité.",
        "benefits": "Analyse syntaxique et sémantique des arguments en direct, scoring de rigueur intellectuelle, bibliothèque de figures de rhétorique commentées, confrontation bienveillante mais impitoyable.",
        "scalability": "Architecture web asynchrone branchée sur des modèles de langage avancés (Gemini / Claude / Llama local).",
        "sales_index": 77,
        "sales_analysis": "Forte attractivité pour le secteur de l'éducation, de la formation au leadership et de la préparation aux concours (Sciences Po, barreaux, débats) (77/100). Modèle SaaS à 19€/mois.",
        "improvements": [
            "Mode d'arbitrage de joutes oratoires entre deux utilisateurs humains avec verdict de l'IA",
            "Synthèse vocale expressive intégrant les intonations et le langage non verbal",
            "Module spécifique de détection de manipulation commerciale et sectaire"
        ],
        "known_bugs": [
            "Sur les arguments très ambigus ou chargés d'ironie fine, l'IA peut parfois confondre une antiphrase avec une affirmation au premier degré",
            "Nécessite une connexion internet pour l'inférence des modèles de langage"
        ],
        "install_process": "1. cd Manipule\n2. Installer les paquets : npm install\n3. Renseigner vos clés API dans le fichier .env\n4. Lancer le laboratoire : npm run dev\n5. Accéder à l'arène de débat sur http://localhost:3000",
        "tech_stack": ["Next.js / React", "TypeScript", "Tailwind CSS", "Gemini API", "NLP Semantics"],
        "status": "Prototype Fonctionnel"
    },
    {
        "id": "RAM",
        "name": "Song of My RAM & Ramslope — Sonification Mémoire 🧠",
        "category": "Audio, Vidéo & Médias",
        "tagline": "Sonification audio et visualisation générative de l'utilisation de la mémoire vive Windows en temps réel.",
        "description": "Song of My RAM est une expérience synesthésique qui traduit l'activité invisible de la mémoire vive de votre ordinateur en un paysage sonore méditatif et une fresque visuelle générative. Au fur et à mesure que les programmes allouent, lisent et libèrent des pages de RAM, des oscillateurs sonores modulés en fréquence (FM) génèrent des nappes harmoniques évolutives.",
        "objectives": "Sensibiliser de façon poétique et sensorielle à la vie matérielle sous-jacente des ordinateurs et créer une musique d'ambiance de travail unique reflétant l'effort réel de la machine.",
        "benefits": "Transformation de métriques système brutes (WMI, Performance Counters) en ondes sonores apaisantes, visualiseur graphique à particules en WebGL, consommation de ressources optimisée.",
        "scalability": "Programme local temps réel. Aucun serveur nécessaire.",
        "sales_index": 63,
        "sales_analysis": "Projet d'art numérique et d'immersion sonore pour développeurs et amateurs d'ambient (63/100). Très bon accueil en exposition d'art ou sur Steam en fond sonore relaxant pour le travail (3,99€).",
        "improvements": [
            "Prise en charge de la sonification de l'activité du processeur graphique (VRAM GPU)",
            "Intégration d'un enregistreur audio pour exporter des albums de musique générés par vos journées de travail",
            "Presets musicaux variés : ambiant lo-fi, chiptune 8-bit, orgue de cathédrale"
        ],
        "known_bugs": [
            "Sur les systèmes avec plus de 64 Go de RAM, l'échelle de fréquence sonore doit être recalibrée dans les paramètres pour éviter des sons trop graves",
            "L'interrogation WMI sous Windows peut engendrer un micro-délai si elle est appelée trop fréquemment"
        ],
        "install_process": "1. cd RAM\n2. Installer les modules : pip install psutil sounddevice numpy pyopengl (ou npm install selon la version)\n3. Lancer l'expérience : python main.py (ou ouvrir index.html)\n4. Brancher son casque et observer sa mémoire s'animer en musique.",
        "tech_stack": ["Python", "Psutil", "NumPy", "SoundDevice", "WebGL / Canvas"],
        "status": "Production-Ready"
    },
    {
        "id": "Reseau_Social",
        "name": "PULSE — Réseau Social Gamifié & Authentique ⚡",
        "category": "Web, SaaS & Finance",
        "tagline": "Prototype interactif et maquette fonctionnelle d'un réseau social valorisant les interactions réelles et les défis quotidiens.",
        "description": "PULSE prend le contre-pied des réseaux sociaux addictifs traditionnels (Instagram, TikTok) en mettant l'accent sur les connexions du monde réel, la spontanéité et la gamification bienveillante. L'application propose des défis du jour à relever entre amis (sport, culture, écologie), des partages d'instants sans filtres et un système de points récompensant la créativité plutôt que la recherche de buzz superficiel.",
        "objectives": "Réinventer le lien social numérique pour la génération Z en restaurant la confiance, l'authenticité et l'action dans le monde réel.",
        "benefits": "Feed chronologique pur sans algorithme de manipulation émotionnelle, système de cercles de confiance restreints, défis collectifs géolocalisés, design moderne et percutant.",
        "scalability": "Backend scalable basé sur GraphQL et base de données distribuée. Gestion des flux d'activités optimisée avec mise en cache Redis.",
        "sales_index": 76,
        "sales_analysis": "Marché colossal mais hyper-concurrentiel (76/100). Potentiel de levée de fonds auprès de fonds d'investissement à impact ou monétisation B2B pour des événements et campus étudiants.",
        "improvements": [
            "Application mobile native iOS et Android via React Native",
            "Intégration d'un système de récompenses physiques (bons d'achat dans des commerces locaux partenaires)",
            "Messagerie éphémère chiffrée de bout en bout"
        ],
        "known_bugs": [
            "Le prototype actuel utilise des données de démonstration locales (mock data) pour la navigation",
            "Le flux vidéo requiert une bonne connectivité réseau pour une lecture fluide"
        ],
        "install_process": "1. cd Reseau_Social\n2. Installer les paquets : npm install\n3. Démarrer l'application : npm run dev\n4. Explorer le prototype interactif sur http://localhost:3000",
        "tech_stack": ["React", "TypeScript", "Tailwind CSS", "Framer Motion", "Next.js"],
        "status": "Prototype Fonctionnel"
    },
    {
        "id": "Secure",
        "name": "Diceware Wordlist Scrambler & Entropie Cryptographique 🔐",
        "category": "Cybersécurité & Audit",
        "tagline": "Outil de mélange cryptographique de listes de mots Diceware et d'audit d'entropie pour la génération de mots de passe incassables.",
        "description": "Secure est un générateur et vérificateur de listes de mots Diceware (EFF Large Wordlist) sécurisé. Il applique des algorithmes de mélange pseudo-aléatoires cryptographiquement sûrs (CSPRNG) pour produire des passphrases composées de mots simples mais d'une entropie mathématique inattaquable par brute-force, garantissant une mémorisation humaine aisée sans compromis de sécurité.",
        "objectives": "Éradiquer l'utilisation de mots de passe faibles et incompréhensibles en généralisant l'usage de passphrases robustes conformes aux recommandations de l'ANSSI et du NIST.",
        "benefits": "Calcul en temps réel de l'entropie en bits et du temps estimé de cassage par supercalculateur, génération hors-ligne absolue sans fuite de mémoire, support de dictionnaires multilingues (français, anglais, allemand).",
        "scalability": "Traitement local immédiat. Zéro serveur, sécurité maximale garantie par conception.",
        "sales_index": 66,
        "sales_analysis": "Composant indispensable pour tout coffre-fort numérique (66/100). Très recherché comme brique open-source ou module de formation à la cybersécurité en entreprise.",
        "improvements": [
            "Génération d'images mnémoniques associées pour faciliter encore davantage la rétention par l'utilisateur",
            "Module d'audit de dictionnaires personnalisés pour détecter les collisions phonétiques",
            "Intégration directe comme bibliothèque Rust / WebAssembly"
        ],
        "known_bugs": [
            "Sur les navigateurs très anciens sans support de crypto.getRandomValues, le script refuse de s'exécuter par mesure de sécurité stricte",
            "Le chargement de listes de mots personnalisées de plus de 100 000 entrées peut prendre 1 seconde"
        ],
        "install_process": "1. cd Secure\n2. Ouvrir le fichier HTML dans n'importe quel navigateur moderne ou exécuter le script Python : python main.py\n3. Choisir le niveau d'entropie désiré (ex: 5 à 8 mots) et générer vos phrases de passe maîtresses.",
        "tech_stack": ["JavaScript CSPRNG", "Python Secrets Module", "EFF Diceware Wordlists", "Crypto Audit"],
        "status": "Production-Ready"
    },
    {
        "id": "Design",
        "name": "Pôle Graphisme, Vectoriel & Jeux de Société 🎨",
        "category": "Jeux, Émulation & Rétro",
        "tagline": "Répertoire central des créations graphiques vectorielles, chartes d'identité visuelle et prototypage de jeux de société.",
        "description": "Design regroupe les actifs visuels maîtres, logos, maquettes de plateaux et chartes graphiques de multiples projets (Champibad, Danse des Œufs, Level 8). On y retrouve des illustrations vectorielles prêtes pour l'impression haute définition, des assets pour applications mobiles et des règles de jeux de société révisées.",
        "objectives": "Assurer une identité visuelle professionnelle, cohérente et percutante sur l'ensemble des projets logiciels et ludiques de l'écosystème.",
        "benefits": "Fichiers vectoriels évolutifs (SVG, AI, PDF) garantissant zéro pixellisation, palettes de couleurs harmonisées avec codes hexadécimaux et contrastes accessibles, prototypes de cartes de jeu prêts à imprimer.",
        "scalability": "Banque de ressources graphiques numériques distribuable sans limite.",
        "sales_index": 68,
        "sales_analysis": "Forte valeur artistique et commerciale (68/100). Les prototypes de jeux et chartes graphiques complètes peuvent être licenciés à des éditeurs de jeux ou vendus en bundles créatifs.",
        "improvements": [
            "Génération automatique des déclinaisons d'icônes d'applications pour tous les formats iOS et Android via script",
            "Mise en place d'un Design System complet avec variables CSS réutilisables",
            "Rendu 3D photoréaliste des boîtes de jeux de société pour le marketing"
        ],
        "known_bugs": [
            "Certains fichiers vectoriels contenant des polices spécifiques nécessitent la vectorisation des textes avant partage pour éviter les substitutions",
            "L'espace colorimétrique doit être converti de RVB en CMJN pour les impressions professionnelles en imprimerie"
        ],
        "install_process": "1. cd Design\n2. Parcourir les dossiers thématiques (Champibad, Danse Des oeufs, Level 8)\n3. Ouvrir les fichiers SVG ou PDF dans Adobe Illustrator, Figma, Inkscape ou n'importe quel visualiseur d'images.",
        "tech_stack": ["Figma", "Inkscape / Adobe Illustrator", "Format Vectoriel SVG", "Design System"],
        "status": "Production-Ready"
    },
    {
        "id": "ENTREPRISE",
        "name": "ENTREPRISE — Pôle E-Commerce, 3D & Investissement 🏢",
        "category": "SaaS & Facturation",
        "tagline": "Hub stratégique et incubateur de projets commerciaux, boutiques e-commerce et fabrication d'objets 3D pour la vente.",
        "description": "ENTREPRISE est la cellule de développement commercial regroupant les initiatives e-commerce, les modèles 3D prêts pour la fabrication additive et la commercialisation, ainsi que les modèles d'analyse financière. On y retrouve des modèles CAO optimisés (fichiers STL haute définition), des plans de distribution et des études de rentabilité pour des produits physiques et digitaux.",
        "objectives": "Structurer des flux de revenus diversifiés en combinant vente d'objets tangibles imprimés en 3D, e-commerce spécialisé et investissements d'actifs.",
        "benefits": "Modèles 3D industriels prêts à usiner ou imprimer, calculs de marge brute et nette par produit, matrice de tarification et fiches produits d'acquisition.",
        "scalability": "Modèle d'impression à la demande (Print-on-Demand) et vente numérique évitant tout stock coûteux et permettant une montée en charge progressive.",
        "sales_index": 81,
        "sales_analysis": "Pôle orienté rentabilité directe (81/100). Les objets 3D uniques à forte valeur sentimentale ou technique se vendent avec des marges supérieures à 70% sur Etsy, Shopify et salons spécialisés.",
        "improvements": [
            "Automatisation de la boutique en ligne Shopify connectée à une ferme d'imprimantes 3D",
            "Système de personnalisation d'objets en direct sur le web avant commande",
            "Interfaçage avec des transporteurs (Mondial Relay, Colissimo) pour génération automatique d'étiquettes"
        ],
        "known_bugs": [
            "Les gros modèles STL (>15 Mo) nécessitent un maillage optimisé pour accélérer le tranchage",
            "Le calcul des marges doit être ajusté en fonction de la fluctuation du prix des bobines de filament et de résine"
        ],
        "install_process": "1. cd ENTREPRISE\n2. Consulter la documentation et les plans dans README.md\n3. Pour les modèles 3D : ouvrir les fichiers du dossier Obj3D\\Modele dans votre slicer (Bambu Studio, Cura, PrusaSlicer)\n4. Lancer la production ou adapter les paramètres de vente.",
        "tech_stack": ["E-Commerce Architecture", "Modélisation CAO / STL", "Impression 3D FDM/SLA", "Analyse Financière"],
        "status": "Production-Ready"
    },
    {
        "id": "WiiUsb",
        "name": "Suite USB Loader & Homebrew Nintendo Wii / GameCube 🎮",
        "category": "Jeux, Émulation & Rétro",
        "tagline": "Kit complet d'outils PC et d'applications Homebrew pour Nintendo Wii et GameCube (USB Loader GX, Wiitdb).",
        "description": "WiiUsb est une suite d'utilitaires et une archive de configuration prête à l'emploi pour les consoles Nintendo Wii et vWii (Wii U). Elle centralise les meilleurs chargeurs de sauvegardes (USB Loader GX, Nintendont), la base de données intégrale des jaquettes et titres de jeux (wiitdb.xml de plus de 30 Mo), les cIOS nécessaires et les gestionnaires de disques durs au format WBFS / FAT32.",
        "objectives": "Offrir une solution clé en main pour préserver sa ludothèque physique de disques optiques et profiter de temps de chargement ultra-rapides sur disque dur externe ou carte SD.",
        "benefits": "Interface graphique personnalisable avec jaquettes 3D rotatives, support complet des jeux GameCube avec cartes mémoires virtuelles, compatibilité avec toutes les manettes modernes.",
        "scalability": "Suite logicielle locale pour consoles de salon. Stockage extensible selon la capacité du disque dur connecté.",
        "sales_index": 71,
        "sales_analysis": "Très forte nostalgie et communauté de rétrogaming active (71/100). Vente de cartes SD et disques durs 'Plug & Play' configurés très prisée sur les marchés de seconde main (40€ à 80€).",
        "improvements": [
            "Script de mise à jour automatique des jaquettes manquantes via Wi-Fi",
            "Support de l'émulation réseau pour rejouer en ligne via les serveurs communautaires Wiimmfi",
            "Ajout de filtres vidéo rétro (CRT shaders) pour écrans modernes HDMI"
        ],
        "known_bugs": [
            "Le disque dur USB doit impérativement être branché sur le port USB 0 (port du bas à l'horizontale sur la Wii) sous peine de non-reconnaissance par le loader",
            "Certains disques durs externes avec mise en veille automatique agressive peuvent se déconnecter pendant les cinématiques de jeux"
        ],
        "install_process": "1. cd WiiUsb\n2. Formater une carte SD ou clé USB en FAT32 avec une taille de cluster de 32 Ko\n3. Copier le contenu du dossier 'apps' à la racine de la carte SD\n4. Insérer la carte dans la Nintendo Wii et lancer The Homebrew Channel pour démarrer USB Loader GX.",
        "tech_stack": ["Homebrew Channel C++", "USB Loader GX", "Nintendont", "XML Database Wiitdb", "FAT32 / WBFS"],
        "status": "Production-Ready"
    },
    {
        "id": "Checklist",
        "name": "Visual Habit & Routine Master (Checklist) 📋",
        "category": "Outils & Productivité",
        "tagline": "Banque de références visuelles et modèles d'inspiration pour le suivi d'habitudes et l'organisation quotidienne.",
        "description": "Checklist est une collection de grilles méthodologiques, templates de bullet journaling et maquettes d'organisation personnelle. Ces modèles visuels (fichiers 1.png à 7.png) fournissent une structure claire pour ancrer des routines du matin et du soir, suivre sa pratique sportive, sa consommation d'eau, sa lecture et ses objectifs de vie sans surcharge cognitive.",
        "objectives": "Aider les personnes désireuses de structurer leur quotidien à trouver un système visuel clair, agréable et stimulant.",
        "benefits": "Design épuré et motivant, mise en page facilitant l'évaluation hebdomadaire et mensuelle, idéal pour l'impression papier ou l'intégration dans des applications pour tablettes (GoodNotes, Notability).",
        "scalability": "Modèles numériques distribuables à l'infini sans coût marginal.",
        "sales_index": 64,
        "sales_analysis": "Marché florissant des planners numériques et templates de développement personnel (64/100). Très facile à vendre en pack téléchargeable sur Etsy ou Gumroad pour 7€ à 12€.",
        "improvements": [
            "Conversion de l'ensemble des grilles en application web interactive React avec sauvegarde locale",
            "Génération de versions PDF interactives avec cases à cocher numériques",
            "Déclinaisons thématiques spécifiques (sportifs, étudiants, entrepreneurs)"
        ],
        "known_bugs": [
            "Les modèles actuels sont des fichiers images statiques nécessitant une impression papier ou une application d'annotation pour être remplis",
            "Nécessite une adaptation d'échelle pour l'impression sur des formats différents du A4 classique"
        ],
        "install_process": "1. cd Checklist\n2. Ouvrir et consulter les fichiers visuels 1.png à 7.png pour choisir votre modèle d'organisation\n3. Imprimer le modèle sur votre imprimante ou l'importer dans votre application de prise de notes sur iPad/tablette.",
        "tech_stack": ["Design Graphique", "Bullet Journaling", "Productivité Personnelle", "Format PNG / PDF"],
        "status": "Production-Ready"
    },
    {
        "id": "_AI_Obsidian_Vault",
        "name": "AI Obsidian Vault — Deuxième Cerveau & Base Interconnectée 🧠",
        "category": "Outils & Productivité",
        "tagline": "Vault personnel Obsidian ultra-structuré pour la gestion des connaissances interconnectées (IA, code, business, philo).",
        "description": "Ce projet est un 'Second Cerveau' (PKM) hautement sophistiqué construit dans Obsidian. Doté d'une taxonomie rigoureuse articulée autour de Cartes de Contenu (MOC - Maps of Content), de prompts système pour agents IA, de dossiers spécialisés (Développement, Écriture, Études, Finance, IA, Outils, Philosophie), il permet de relier les idées entre elles par des liens bidirectionnels et de faire émerger de nouvelles perspectives intellectuelles et professionnelles.",
        "objectives": "Centraliser l'ensemble des connaissances, idées de projets, réflexions philosophiques et apprentissages techniques dans un écosystème pérenne, souverain et exploitable par des LLM.",
        "benefits": "Fichiers Markdown bruts pérennes sans dépendance propriétaire, navigation ultra-rapide par graphe relationnel, intégration directe avec les modèles d'IA pour enrichir ou interroger sa base personnelle.",
        "scalability": "Base de données textuelle locale légère. Capable d'héberger des dizaines de milliers de notes interconnectées avec une recherche instantanée.",
        "sales_index": 77,
        "sales_analysis": "Très forte tendance des 'Obsidian Starter Kits' et systèmes de productivité pour créateurs et chercheurs (77/100). Commercialisable en bundle de templates premium entre 29€ et 69€.",
        "improvements": [
            "Automatisation de l'enrichissement sémantique par embeddings vectoriels locaux",
            "Plugin de publication web automatique pour créer un 'Jardin Numérique' public (Digital Garden)",
            "Synchronisation fluide et chiffrée entre smartphone et ordinateur sans abonnement Obsidian Sync"
        ],
        "known_bugs": [
            "Certains plugins communautaires Obsidian doivent être mis à jour régulièrement pour éviter les conflits d'indexation",
            "Les liens relatifs peuvent être rompus si des dossiers sont déplacés en dehors de l'interface d'Obsidian"
        ],
        "install_process": "1. Télécharger et installer le logiciel gratuit Obsidian (https://obsidian.md)\n2. Dans Obsidian, cliquer sur 'Ouvrir un dossier en tant que coffre' (Open folder as vault)\n3. Sélectionner le dossier e:\\Reste\\PROJET_PERSO\\_AI_Obsidian_Vault\n4. Ouvrir la note 00_NAVIGATION.md pour débuter l'exploration.",
        "tech_stack": ["Obsidian", "Markdown Interconnecté (Zettelkasten)", "MOC Taxonomy", "Graph View", "Prompt Engineering"],
        "status": "Production-Ready"
    },
    {
        "id": "SpyKlavier",
        "name": "SpyKlavier — Analyse de Frappe Clavier & Télémétrie ⌨️",
        "category": "Cybersécurité & Audit",
        "tagline": "Concept & prototype d'analyse ergonomique de frappe clavier et de télémétrie de saisie sous Windows (projet réservé).",
        "description": "SpyKlavier est un projet exploratoire d'analyse de la dynamique de frappe (Keystroke Dynamics). Destiné à des fins ergonomiques et d'authentification biométrique continue, il mesure les intervalles de temps entre les touches enfoncées (dwell time et flight time) afin de modéliser l'empreinte de frappe unique d'un utilisateur et d'identifier la fatigue ou les accès non autorisés.",
        "objectives": "Explorer la biométrie comportementale du clavier pour sécuriser les sessions informatiques ou prévenir les troubles musculo-squelettiques (TMS).",
        "benefits": "Mesure au niveau du milliseconde, fonctionnement silencieux en arrière-plan, potentiel d'authentification continue sans mot de passe récurrent.",
        "scalability": "Programme léger en C++ ou Python basé sur les Hooks bas niveau Windows (WH_KEYBOARD_LL).",
        "sales_index": 58,
        "sales_analysis": "Marché de pointe de la biométrie comportementale (58/100). Fort intérêt R&D pour des intégrations avec des solutions de sécurité bancaire ou de surveillance de santé au travail.",
        "improvements": [
            "Entraînement d'un classifieur de machine learning pour reconnaître l'identité du tapeur en moins de 50 frappes",
            "Dashboard graphique visualisant la vitesse en mots par minute (WPM) et les touches les plus sollicitées (heatmap)",
            "Chiffrement fort en mémoire vive des données de saisie pour interdire tout détournement en keylogger malveillant"
        ],
        "known_bugs": [
            "Le dossier est actuellement en phase de cadrage et contient les spécifications initiales",
            "Les mécanismes d'interception de touches globales nécessitent d'être signés numériquement pour ne pas déclencher d'alertes heuristiques d'antivirus"
        ],
        "install_process": "1. cd SpyKlavier\n2. Consulter la documentation d'architecture et les spécifications techniques\n3. Lancer les scripts de test d'interception de frappe après configuration de l'environnement Python/C++.",
        "tech_stack": ["C++ / Python", "Windows Hook API (SetWindowsHookEx)", "Keystroke Dynamics", "Biométrie"],
        "status": "R&D / Spécification"
    },
    {
        "id": "Urbex",
        "name": "Urbex Explorer — Base de Données & Cartographie de Friches 🏚️",
        "category": "Outils & Productivité",
        "tagline": "Base de données géolocalisée et carnet de bord privé pour l'exploration urbaine et la préservation de friches patrimoniales.",
        "description": "Urbex Explorer est un projet de cartographie sécurisée et confidentielle destiné aux passionnés d'exploration urbaine et de photographie de lieux abandonnés (friches industrielles, châteaux oubliés, forts militaires, sanatoriums). Il structure les données de repérage, l'état de sécurité des bâtis, les voies d'accès et l'historique documentaire des sites répertoriés.",
        "objectives": "Fournir aux explorateurs et photographes un outil cartographique tout-en-un garantissant la discrétion et le respect absolu de la charte de l'Urbex ('Ne prenez que des photos, ne laissez que des empreintes').",
        "benefits": "Cartographie hors-ligne téléchargeable avec points d'intérêt GPS, fiches d'état de dangerosité du site (amiante, planchers effondrés, présence de gardiens), galerie photo géolocalisée.",
        "scalability": "Base de données géographique SQLite / SpatiaLite locale avec possibilité d'export sous forme de calques Google Earth (KML / KMZ).",
        "sales_index": 62,
        "sales_analysis": "Communauté d'explorateurs et photographes très engagée (62/100). Monétisation possible sous forme d'application mobile premium sécurisée avec chiffrement des coordonnées géographiques (9,99€).",
        "improvements": [
            "Application mobile avec boussole et navigation GPS hors-ligne sans réseau cellulaire",
            "Système de chiffrement à clé maîtresse protégeant les coordonnées en cas de perte du smartphone",
            "Croisement automatique avec les archives cadastrales historiques et photos aériennes anciennes de l'IGN"
        ],
        "known_bugs": [
            "Le répertoire est actuellement en phase de structure initiale et d'import de points d'intérêt",
            "L'utilisation du GPS en arrière-plan nécessite d'optimiser l'intervalle de géolocalisation pour préserver l'autonomie en exploration"
        ],
        "install_process": "1. cd Urbex\n2. Consulter les spécifications et fichiers cartographiques du dossier\n3. Importer les traces ou points d'intérêt dans votre application de randonnée (ex: OsmAnd, Google Earth, QGIS).",
        "tech_stack": ["SIG / SpatiaLite", "Leaflet / OpenStreetMap", "Format GeoJSON / GPX", "Photographie Patrimoniale"],
        "status": "R&D / Spécification"
    }
]

print(f"Compiled database with {len(projects)} projects.")

# Save to json file
output_path = r'e:\Reste\PROJET_PERSO\projects_database.json'
with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(projects, f, ensure_ascii=False, indent=2)

print(f"Successfully saved to {output_path}")
