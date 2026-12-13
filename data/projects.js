window.PROJECTS_DATA = [
  {
    "id": "passapp-coffre-fort-d-centralis-local-first",
    "title": "PassApp — Coffre-Fort Décentralisé Local-First",
    "tagline": "Gestionnaire de mots de passe souverain, décentralisé et multiplateforme bâti en Rust et Tauri avec chiffrement militaire.",
    "category": "mobile",
    "categoryLabel": "Applications Mobiles",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/PassApp",
    "techStack": [
      "Rust",
      "Tauri v2",
      "React",
      "TypeScript",
      "Argon2id",
      "XChaCha20-Poly1305"
    ],
    "icon": "📱",
    "description": "PassApp est un gestionnaire d'identifiants et de secrets de haute sécurité conçu selon le paradigme 'Local-First' et 'Zero-Knowledge'. Développé avec un cœur cryptographique en Rust et une interface utilisateur ultra-réactive propulsée par Tauri et React, il garantit que les clés maîtresses et les coffres-forts ne quittent jamais l'appareil de l'utilisateur sans un chiffrement préalable de bout en bout.",
    "features": [
      "Offrir une alternative souveraine et transparente aux solutions cloud propriétaires (1Password, Bitwarden, LastPass), en éliminant les risques de compromission serveur centrale et en redonnant le contrôle total des données aux utilisateurs.",
      "Dérivation de clé ultra-robuste avec Argon2id, chiffrement authentifié XChaCha20-Poly1305, détection d'identifiants compromis via l'API HaveIBeenPwned en k-Anonymat, générateur d'entropie avec mots de passe Diceware et synchronisation P2P chiffrée optionnelle.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "95/100",
    "folder": "02_APPLICATIONS_MOBILES",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/PassApp/archive/refs/heads/main.zip",
    "jacket": "assets/jackets/passapp.jpg"
  },
  {
    "id": "nousdeux-application-mobile-couple-intimit",
    "title": "NousDeux — Application Mobile Couple & Intimité",
    "tagline": "Application mobile gamifiée pour couples, combinant questions quotidiennes, quiz d'intimité, calendrier partagé et streaks.",
    "category": "mobile",
    "categoryLabel": "Applications Mobiles",
    "status": "Production",
    "isRunnable": true,
    "runnableUrl": "https://nousdeux.app/",
    "githubUrl": "https://github.com/je-tu-il/NousDeux",
    "techStack": [
      "React Native",
      "Expo SDK 56",
      "TypeScript",
      "Firebase Auth & Firestore",
      "Expo Notifications"
    ],
    "icon": "📱",
    "description": "NousDeux est une application mobile développée sous React Native et Expo (SDK 56) dédiée à la consolidation du lien amoureux et à la complicité au sein du couple. Chaque jour, les deux partenaires reçoivent une question synchronisée dont les réponses ne sont révélées que lorsque les deux ont répondu. L'application propose des jeux de rôle, des quiz de connaissance mutuelle, un tableau de souhaits commun et un suivi d'anniversaires et de dates clés.",
    "features": [
      "Créer un rituel quotidien positif et ludique pour les couples, stimuler les discussions profondes et désamorcer la routine grâce à la gamification et aux défis bienveillants.",
      "Notifications push synchronisées en temps réel, design épuré et chaleureux, questions catégorisées par niveau d'engagement (découverte, projets de vie, sexualité, humour), widgets pour écran d'accueil iOS et Android.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "02_APPLICATIONS_MOBILES",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/NousDeux/archive/refs/heads/main.zip",
    "jacket": "assets/jackets/nousdeux.jpg"
  },
  {
    "id": "securepdf-redactor-caviardage-anonymisation-locale",
    "title": "SecurePDF Redactor — Caviardage & Anonymisation Locale",
    "tagline": "Suite web sécurisée de caviardage cryptographique, détection OCR et suppression irréversible de données confidentielles dans les PDF.",
    "category": "3d-hardware",
    "categoryLabel": "Entreprise, 3D & E-commerce",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/HidePdf",
    "techStack": [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "PDF-lib",
      "Tesseract.js WASM"
    ],
    "icon": "🏢",
    "description": "SecurePDF Redactor (HidePdf) est un outil de caviardage de documents PDF fonctionnant intégralement en local dans le navigateur de l'utilisateur grâce à WebAssembly, PDF-lib et Tesseract.js. Contrairement aux outils en ligne traditionnels qui téléversent les documents sur des serveurs distants, HidePdf garantit qu'aucune donnée ne transite sur le réseau. Il efface réellement les calques de texte sous-jacents, les métadonnées cachées et aplatit les images pour interdire toute rétro-ingénierie.",
    "features": [
      "Fournir aux professions réglementées (avocats, juristes, banquiers, médecins, administrations) une solution gratuite et souveraine d'anonymisation de documents sensibles conforme au RGPD et au secret professionnel.",
      "Reconnaissance optique de caractères (OCR) intégrée en français et anglais, détection automatique de numéros de sécurité sociale, cartes bancaires et emails par regex, suppression irréversible des couches vectorielles masquées.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "04_PROJETS_ENTREPRISE_ET_3D",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/HidePdf/archive/refs/heads/main.zip"
  },
  {
    "id": "launcher-app-lanceur-universel-windows-ultra-rapide",
    "title": "Launcher App — Lanceur Universel Windows Ultra-Rapide",
    "tagline": "Le lanceur d'applications universel, élégant et personnalisable pour Windows (alternative moderne à Raycast et Alfred).",
    "category": "desktop",
    "categoryLabel": "Applications Desktop",
    "status": "Production",
    "isRunnable": true,
    "runnableUrl": "projects/launcher-sim/index.html",
    "githubUrl": "https://github.com/je-tu-il/Launcher-app",
    "techStack": [
      "Electron / TypeScript",
      "React",
      "Node.js API système",
      "Windows Native APIs"
    ],
    "icon": "🖥️",
    "description": "Launcher App est un utilitaire système moderne pour Windows offrant une barre de recherche unifiée accessible par raccourci clavier global (Alt + Espace). Inspiré par l'expérience de Raycast sur macOS, il permet d'ouvrir instantanément des logiciels, indexer des fichiers, lancer des calculs mathématiques, rechercher sur le web et exécuter des commandes système sans jamais quitter le clavier.",
    "features": [
      "Décupler la productivité des utilisateurs Windows en remplaçant le menu Démarrer lent et encombré par une interface fluide à 120 FPS dotée d'une architecture de plugins extensibles.",
      "Indexation ultra-rapide en mémoire vive, recherche floue (fuzzy search) avec tolérance aux fautes de frappe, calculatrice instantanée, gestionnaire d'onglets et de raccourcis personnalisables, thèmes graphiques néomorphiques et sombres.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "01_APPLICATIONS_DESKTOP",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Launcher-app/archive/refs/heads/main.zip"
  },
  {
    "id": "sitrun-simulateur-injecteur-de-traces-strava",
    "title": "SitRun — Simulateur & Injecteur de Traces Strava",
    "tagline": "Générateur et injecteur de parcours sportifs GPX/FIT réalistes pour alimenter vos comptes Strava ou Garmin depuis votre canapé.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Live Demo",
    "isRunnable": true,
    "runnableUrl": "projects/sitrun/index.html",
    "githubUrl": "https://github.com/je-tu-il/SitRun",
    "techStack": [
      "Vue.js / React",
      "Leaflet / MapLibre",
      "TypeScript",
      "GPX/FIT Parser",
      "Elevation APIs"
    ],
    "icon": "🎮",
    "description": "SitRun est une application ludique et technique conçue pour générer des fichiers d'activités sportives (course à pied, cyclisme, trail, randonnée) avec une simulation biomécanique ultra-réaliste. L'application calcule les variations de vitesse en fonction du dénivelé réel du terrain (SRTM), génère des variations cardiaques cohérentes, simule les micro-arrêts aux feux rouges et produit des fichiers conformes aux standards GPX et FIT prêts pour l'export.",
    "features": [
      "Tester des intégrations d'API sportives tierces sans devoir courir des marathons, simuler des parcours avant une épreuve réelle, ou préserver ses séries d'activité lors de blessures.",
      "Modèle physique réaliste intégrant puissance en watts, cadence de pédalage ou de foulée, fréquence cardiaque corrélée à l'effort de pente, tracé sur carte interactive OpenStreetMap et export direct.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/SitRun/archive/refs/heads/main.zip"
  },
  {
    "id": "time-travel-investing-simulator",
    "title": "Time Travel Investing Simulator 🕰️📈",
    "tagline": "Simulateur immersif de trading historique pour revivre les grandes crises et bull runs boursiers avec les flux de presse d'époque.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Live Demo",
    "isRunnable": true,
    "runnableUrl": "projects/trading-training/index.html",
    "githubUrl": "https://github.com/je-tu-il/TradingTraining",
    "techStack": [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Lightweight Charts",
      "Python"
    ],
    "icon": "🎮",
    "description": "Time Travel Investing Simulator plonge l'utilisateur dans les marchés financiers passés (krach de 1929, bulle Internet de 2000, crise des subprimes de 2008, rallye crypto de 2020). L'utilisateur dispose d'un capital initial et doit prendre des décisions d'achat/vente au jour le jour en se basant sur les véritables graphiques de cours historiques et les manchettes de presse réelles de l'époque, sans connaître l'avenir.",
    "features": [
      "Former les investisseurs particuliers et étudiants en finance à la psychologie des marchés, à la gestion du risque et à la résilience émotionnelle face aux retournements économiques.",
      "Graphiques chandeliers interactifs en temps réel, fil d'actualités immersif d'époque, calcul automatique du ratio de Sharpe, du drawdown maximal et comparaison de performance avec un indice Buy & Hold passif.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/TradingTraining/archive/refs/heads/main.zip"
  },
  {
    "id": "d-mineur-ultime-web-minesweeper-global",
    "title": "Démineur Ultime — Web Minesweeper Global 💣",
    "tagline": "Plateforme multijoueur complète et compétitive de Démineur avec tournois en ligne, classements mondiaux et anti-triche.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Live Demo",
    "isRunnable": true,
    "runnableUrl": "projects/demineur/index.html",
    "githubUrl": "https://github.com/je-tu-il/web-minesweeper-global",
    "techStack": [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "WebSockets",
      "Canvas API"
    ],
    "icon": "🎮",
    "description": "Démineur Ultime réinvente le jeu classique de Windows sous la forme d'un esport moderne sur le web. Il intègre des grilles 100% solvables sans devinette (No-Guessing algorithm), un mode multijoueur temps réel (Battle Royale de démineurs), des replays frame-par-frame avec détection de clics suspects, des thèmes visuels rétro et cyberpunk, et des classements mondiaux vérifiés.",
    "features": [
      "Fédérer la communauté internationale des joueurs de démineur sur une plateforme moderne, fluide, sécurisée et adaptée au jeu compétitif sur ordinateur et mobile.",
      "Moteur sans hasard (solvable à 100% par logique pure), calcul précis du 3BV (indicateur mondial de difficulté), replay interactif, profils de joueurs complets avec graphiques de progression et statistiques de clics par seconde.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/web-minesweeper-global/archive/refs/heads/main.zip"
  },
  {
    "id": "opticontrat-ai-audit-intelligent-de-contrats-paie",
    "title": "OptiContrat AI — Audit Intelligent de Contrats & Paie",
    "tagline": "Plateforme SaaS d'analyse juridique et financière automatisée des contrats de travail, devis et bulletins de paie par IA.",
    "category": "3d-hardware",
    "categoryLabel": "Entreprise, 3D & E-commerce",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/OptiContrat",
    "techStack": [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "PDF Parser",
      "Gemini API",
      "Prisma"
    ],
    "icon": "🏢",
    "description": "OptiContrat AI est une solution d'intelligence artificielle juridique qui décortique en quelques secondes les clauses contractuelles complexes, détecte les anomalies financières sur les fiches de paie (heures supplémentaires non majorées, cotisations erronées, non-respect de convention collective) et formule des recommandations de négociation claires.",
    "features": [
      "Rétablir l'équilibre d'information entre salariés/indépendants et employeurs/donneurs d'ordres en rendant le droit du travail et la comptabilité sociale instantanément intelligibles.",
      "Détection automatique des clauses illégales ou abusives (non-concurrence sans contrepartie financière, forfaits jours non conformes), simulateur financier d'impact net, modèles de courriers de réclamation prêts à l'envoi.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "04_PROJETS_ENTREPRISE_ET_3D",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/OptiContrat/archive/refs/heads/main.zip"
  },
  {
    "id": "cvmodule-diteur-modulaire-de-cv-local",
    "title": "CvModule — Éditeur Modulaire de CV Local",
    "tagline": "Application web d'édition de CV modulaires et interactifs avec réagencement dynamique de blocs et export PDF haute fidélité.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Live Demo",
    "isRunnable": true,
    "runnableUrl": "projects/cv-module/index.html",
    "githubUrl": "https://github.com/je-tu-il/CvModule",
    "techStack": [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "jspdf",
      "html2canvas"
    ],
    "icon": "🎮",
    "description": "CvModule est un atelier de conception de curriculum vitæ conçu pour les candidats exigeants. Grâce à une architecture basée sur des composants déplaçables et personnalisables (expériences, formation, compétences, projets open-source, publications), l'utilisateur compose des CV ciblés en quelques clics tout en conservant une cohérence typographique irréprochable.",
    "features": [
      "Permettre aux chercheurs d'emploi de créer et d'adapter instantanément leur CV à différentes offres sans avoir à tout reformater dans Word ou Canva.",
      "Prévisualisation en temps réel fidèle au pixel, export PDF vectoriel net et lisible par les robots de recrutement (ATS-friendly), sauvegarde locale des profils en format JSON réutilisable, thèmes élégants et sobres.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/CvModule/archive/refs/heads/main.zip"
  },
  {
    "id": "dualaudio-routage-audio-par-oreille-pour-casque",
    "title": "DualAudio — Routage Audio par Oreille pour Casque",
    "tagline": "Deux pistes au casque, une par oreille, avec volume indépendant et export WAV stéréo.",
    "category": "desktop",
    "categoryLabel": "Applications Desktop",
    "status": "Production",
    "isRunnable": true,
    "runnableUrl": "projects/dual-audio/index.html",
    "githubUrl": "https://github.com/je-tu-il/Dual-Audio",
    "techStack": [
      "Python 3.10+",
      "FastAPI",
      "SoundDevice",
      "NumPy",
      "WebSockets",
      "HTML5 Audio API"
    ],
    "icon": "🖥️",
    "description": "DualAudio révolutionne l'utilisation du casque audio sur PC en permettant de séparer distinctement les applications sonores. Vous pouvez par exemple écouter un podcast ou une vidéo YouTube dans l'oreille gauche tout en conservant les sons d'un jeu vidéo ou d'une réunion professionnelle dans l'oreille droite, avec un contrôle indépendant du volume, de la balance et de l'égalisation.",
    "features": [
      "Optimiser le multitâche sonore des utilisateurs de casque sans avoir besoin d'acheter un mixeur matériel coûteux.",
      "Panneau de contrôle web ultra-moderne, détection automatique des cartes son et périphériques de sortie, réglage indépendant du gain gauche/droite, isolation phonique parfaite entre les canaux.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "01_APPLICATIONS_DESKTOP",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Dual-Audio/archive/refs/heads/main.zip"
  },
  {
    "id": "scanall-scanner-r-seau-audit-logiciel-windows",
    "title": "ScanAll — Scanner Réseau & Audit Logiciel Windows",
    "tagline": "Mini-logiciel simple, rapide et complet pour scanner le réseau local, cartographier les machines et auditer les versions de logiciels.",
    "category": "desktop",
    "categoryLabel": "Applications Desktop",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/ScanAll",
    "techStack": [
      "Python 3.11+",
      "PyQt5 / Tkinter",
      "Scapy",
      "Socket Windows API",
      "WMI"
    ],
    "icon": "🖥️",
    "description": "ScanAll est un utilitaire d'audit réseau et système pour Windows. En un clic, il balaie la plage d'adresses IP locale, identifie les hôtes actifs, résout leurs adresses MAC et noms d'hôtes, détecte les ports ouverts (HTTP, SSH, SMB, RDP) et dresse un inventaire des logiciels installés sur la machine hôte pour alerter sur les versions obsolètes.",
    "features": [
      "Fournir aux administrateurs réseau et passionnés d'informatique un outil léger, sans installation et sans dépendances lourdes pour visualiser l'état de leur réseau.",
      "Balayage multithread ultra-rapide (moins de 5 secondes pour une plage /24), interface graphique intuitive, export des rapports d'audit en JSON et CSV, consommation mémoire quasi nulle.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "01_APPLICATIONS_DESKTOP",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/ScanAll/archive/refs/heads/main.zip"
  },
  {
    "id": "ledcheat-pro-contr-leur-clavier-led-polyvalent",
    "title": "LedCheat Pro — Contrôleur Clavier LED Polyvalent",
    "tagline": "Application Windows pour détourner les LED du clavier physique (Caps/Num/Scroll Lock) en indicateurs visuels et télégraphe.",
    "category": "hardware",
    "categoryLabel": "Hardware, IoT & Calcs",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/LedCheat",
    "techStack": [
      "Python",
      "Win32 API",
      "ctypes / user32.dll",
      "Tkinter Modern UI"
    ],
    "icon": "📦",
    "description": "LedCheat Pro est un utilitaire ingénieux qui prend le contrôle des voyants LED physiques de votre clavier (Verrouillage Majuscule, Verrouillage Numérique, Arrêt Défilement) via l'API Windows (User32 SendInput). Il transforme ces indicateurs discrets en système de notification muet, stroboscope visuel ou émetteur de messages en code Morse.",
    "features": [
      "Créer un canal de notification physique discret et silencieux pour les gamers ou utilisateurs en réunion, ou servir d'outil de signalisation cryptée.",
      "Modulation de fréquence d'impulsion, défilement d'animations lumineuses (chenillard, respiration), traduction automatique de texte en Morse lumineux, contrôle de l'état sans perturber la saisie de texte normale.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "05_HARDWARE_IOT_ET_CALCULATRICES",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/LedCheat/archive/refs/heads/main.zip"
  },
  {
    "id": "teleprompter-pro-prompteur-vid-o-studio-broadcast",
    "title": "Teleprompter Pro — Prompteur Vidéo Studio Broadcast",
    "tagline": "Prompteur web professionnel autonome avec défilement vocalement synchronisé et télécommande mobile à distance.",
    "category": "docs",
    "categoryLabel": "Documentation & Savoirs",
    "status": "Production",
    "isRunnable": true,
    "runnableUrl": "projects/teleprompter/index.html",
    "githubUrl": "https://github.com/je-tu-il/Prompting",
    "techStack": [
      "JavaScript ES6+",
      "Web Speech Recognition API",
      "WebRTC",
      "CSS3 Flip Transforms"
    ],
    "icon": "📦",
    "description": "Teleprompter Pro est un outil de studio broadcast conçu pour les vidéastes, journalistes, conférenciers et créateurs YouTube. Développé pour fonctionner dans n'importe quel navigateur sans installer de logiciel lourd, il offre une lisibilité parfaite, la prise en charge des miroirs physiques (mode inversion miroir horizontal et vertical) et le contrôle à distance depuis un smartphone.",
    "features": [
      "Permettre de réciter des textes avec naturel et fluidité face caméra en éliminant les hésitations et les pertes de regard.",
      "Reconnaissance vocale embarquée (le texte défile au rythme exact de votre diction), réglage fin de la vitesse et de la taille de police, mode prompteur miroir pour vitre sans tain, télécommande QR code via WebRTC.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "07_PORTFOLIO_ET_DOCS",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Prompting/archive/refs/heads/main.zip"
  },
  {
    "id": "zwift-offline-zoffline-mulateur-serveur-cyclisme",
    "title": "Zwift Offline (zoffline) — Émulateur & Serveur Cyclisme",
    "tagline": "Émulateur et serveur local autonome permettant de rouler sur Zwift avec son home-trainer sans abonnement cloud.",
    "category": "security",
    "categoryLabel": "Extensions, Securite & Scripts",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/Zwift",
    "techStack": [
      "Python 3",
      "Cryptographie SSL/TLS",
      "Protocol Buffers (Protobuf)",
      "ANT+ / Bluetooth FE-C",
      "Windows Networking"
    ],
    "icon": "📦",
    "description": "Zwift Offline est une suite logicielle permettant d'exécuter le célèbre simulateur de cyclisme et de course à pied virtuel Zwift en circuit fermé local. En interceptant et émulant les protocoles réseau du serveur central de Zwift, il permet aux cyclistes de s'entraîner sur tous les mondes virtuels (Watopia, Londres, France, etc.) et de profiter de la résistance automatique de leur home-trainer connecté sans abonnement récurrent.",
    "features": [
      "Permettre aux passionnés de cyclisme de continuer à s'entraîner en période de coupure budgétaire ou sans connexion internet stable.",
      "Prise en charge complète des protocoles Bluetooth Smart et ANT+ FE-C, enregistrement exact des fichiers FIT à la fin de la séance, choix libre de n'importe quel monde ou parcours sans restriction de calendrier.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "06_EXTENSIONS_ET_SCRIPTS",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Zwift/archive/refs/heads/main.zip"
  },
  {
    "id": "fingerpick-compagnon-ios-pour-jeux-de-soci-t",
    "title": "FingerPick — Compagnon iOS pour Jeux de Société 🎲",
    "tagline": "Application iOS native (Swift/SwiftUI) pour jeux de société : tirage au sort tactile, premier joueur, dés et minuteurs.",
    "category": "mobile",
    "categoryLabel": "Applications Mobiles",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/StarterPlayer",
    "techStack": [
      "Swift 5.9",
      "SwiftUI",
      "CoreHaptics",
      "AVAudioPlayer",
      "Multitouch Gestures"
    ],
    "icon": "📱",
    "description": "FingerPick est l'application compagnon ultime pour animer les soirées jeux de société entre amis ou en famille. Chaque joueur pose un doigt sur l'écran tactile de l'iPhone ou de l'iPad : après un suspense visuel et sonore palpitant, l'application sélectionne au hasard le premier joueur, forme des équipes équilibrées ou attribue des rôles secrets.",
    "features": [
      "Remplacer les disputes de début de partie ('Qui commence ?') par une interaction tactile moderne, ludique et immédiate.",
      "Reconnaissance multi-touch jusqu'à 10 doigts simultanés sur iPad, animations haptiques captivantes, minuteurs de tour réglables avec alerte sonore, lanceur de dés polyédriques virtuels (D4 à D100).",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "02_APPLICATIONS_MOBILES",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/StarterPlayer/archive/refs/heads/main.zip"
  },
  {
    "id": "stacklaunch-lanceur-widgets-d-applications-ios",
    "title": "StackLaunch — Lanceur & Widgets d'Applications iOS",
    "tagline": "Application iOS et Widget Écran d'Accueil (WidgetKit) pour lancer et regrouper intelligemment ses applications favorites.",
    "category": "mobile",
    "categoryLabel": "Applications Mobiles",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/Dump-phone",
    "techStack": [
      "Swift",
      "SwiftUI",
      "WidgetKit",
      "URL Schemes",
      "CoreData / UserDefaults"
    ],
    "icon": "📱",
    "description": "StackLaunch permet de contourner les limitations de mise en page d'iOS en créant des piles dynamiques et des tiroirs d'applications contextuels directement au sein d'un widget interactif sur l'écran d'accueil ou l'écran verrouillé. Les raccourcis se réorganisent automatiquement selon le moment de la journée (Mode Travail, Sport, Soirée).",
    "features": [
      "Offrir aux passionnés de personnalisation iOS un écran d'accueil ultra-minimaliste, esthétique et fonctionnel.",
      "Intégration parfaite avec WidgetKit et les URL Schemes d'Apple, personnalisation des icônes et couleurs, chargement instantané sans rebond gênant par l'application Raccourcis.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "02_APPLICATIONS_MOBILES",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Dump-phone/archive/refs/heads/main.zip"
  },
  {
    "id": "ffmpeg-studio-atelier-visuel-de-montage-vid-o",
    "title": "FFmpeg Studio — Atelier Visuel de Montage Vidéo 🎬",
    "tagline": "Interface graphique intuitive et scripts de découpe, assemblage, compression et conversion vidéo automatisée via FFmpeg.",
    "category": "concepts",
    "categoryLabel": "Laboratoire & R&D",
    "status": "Production",
    "isRunnable": true,
    "runnableUrl": "projects/ffmpeg-studio/index.html",
    "githubUrl": "https://github.com/je-tu-il/Montage",
    "techStack": [
      "FFmpeg",
      "Electron / React",
      "Node.js Child Process",
      "HTML5 Video Player"
    ],
    "icon": "🧪",
    "description": "FFmpeg Studio simplifie l'immense puissance de l'outil en ligne de commande FFmpeg en lui adjoignant une interface visuelle claire. Il permet de couper des séquences sans réencodage (découpe instantanée sans perte de qualité), rééchantillonner des vidéos pour les réseaux sociaux, extraire l'audio en MP3 haute fidélité, assembler plusieurs fichiers et compresser drastiquement les gigaoctets de rushes.",
    "features": [
      "Offrir aux créateurs de contenu un atelier de post-production ultra-rapide évitant d'ouvrir des logiciels lourds comme Premiere Pro pour de simples opérations de découpe et de formatage.",
      "Découpe en 'Stream Copy' à la vitesse du disque SSD (zéro seconde de calcul), prévisualisation des curseurs de début et de fin, presets d'encodage optimisés pour Discord (limite 8 Mo), TikTok et YouTube.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "08_ARCHIVES_ET_DIVERS",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Montage/archive/refs/heads/main.zip"
  },
  {
    "id": "mp3-automatic-studio-tagging-id3-normalisation",
    "title": "MP3 Automatic Studio — Tagging ID3 & Normalisation",
    "tagline": "Gestionnaire local automatisé de métadonnées ID3, renommage de fichiers musicaux et normalisation de bibliothèques audio.",
    "category": "desktop",
    "categoryLabel": "Applications Desktop",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/Mp3",
    "techStack": [
      "Python",
      "Mutagen ID3 Engine",
      "MusicBrainz API",
      "AcoustID Fingerprinting",
      "Tkinter / Qt"
    ],
    "icon": "🖥️",
    "description": "MP3 Automatic Studio est un nettoyeur de collection musicale intelligent. Il inspecte vos dossiers de musique, détecte les tags ID3 manquants ou erronés (artiste, titre, album, année, genre), télécharge automatiquement les pochettes d'albums en haute définition via les API de MusicBrainz et Spotify, et renomme proprement l'ensemble des fichiers selon une nomenclature uniforme.",
    "features": [
      "Permettre aux mélomanes, DJ et collectionneurs de fichiers audio de transformer un dossier de fichiers anonymes en une discothèque numérique parfaitement classée.",
      "Empreinte acoustique (AcoustID / Chromaprint) permettant d'identifier un morceau même si le fichier est mal nommé, normalisation du volume sonore (ReplayGain), traitement par lot de milliers de pistes en quelques minutes.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "01_APPLICATIONS_DESKTOP",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Mp3/archive/refs/heads/main.zip"
  },
  {
    "id": "clear-notifs-nettoyeur-d-empreinte-web-notifs",
    "title": "Clear & Notifs — Nettoyeur d'Empreinte Web & Notifs 🧹",
    "tagline": "Extension Google Chrome (Manifest V3) tout-en-un pour le nettoyage instantané des caches/cookies et la gestion des notifications.",
    "category": "security",
    "categoryLabel": "Extensions, Securite & Scripts",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/My-extension",
    "techStack": [
      "Chrome Extensions Manifest V3",
      "JavaScript",
      "Chrome BrowsingData API",
      "CSS3 Modern UI"
    ],
    "icon": "📦",
    "description": "Clear & Notifs est une extension indispensable pour naviguer l'esprit tranquille sur Google Chrome. D'un seul clic ou via raccourci clavier, elle purge l'historique récent, les cookies de tracking, le stockage local et le cache du navigateur. Elle intègre également un filtre intelligent bloquant les demandes intempestives de notifications des sites marchands.",
    "features": [
      "Protéger la vie privée de l'internaute au quotidien et restaurer les performances du navigateur en éliminant les gigaoctets de cache accumulés.",
      "Nettoyage sélectif (conserver les sessions actives sur vos sites favoris tout en effaçant tout le reste), blocage automatique des bannières de notifications intrusives, icône d'état dynamique.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "06_EXTENSIONS_ET_SCRIPTS",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/My-extension/archive/refs/heads/main.zip"
  },
  {
    "id": "je-tu-il-github-io-portfolio-hub-officiel",
    "title": "je-tu-il.github.io — Portfolio & Hub Officiel 🌐",
    "tagline": "Site vitrine officiel et portfolio de Jules R. (Je-tu-il) hébergé sur GitHub Pages avec design sobre et interactif.",
    "category": "docs",
    "categoryLabel": "Documentation & Savoirs",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/je-tu-il.github.io",
    "techStack": [
      "HTML5 Sémantique",
      "CSS3 Moderne",
      "JavaScript ES6+",
      "GitHub Pages"
    ],
    "icon": "📦",
    "description": "Portfolio officiel présentant les réalisations, expertises techniques, projets open-source et coordonnées professionnelles. Conçu pour allier une esthétique minimaliste contemporaine, des performances de chargement maximales (score 100 sur Google Lighthouse) et une adaptabilité parfaite sur tous les écrans (mobiles, tablettes, moniteurs 4K).",
    "features": [
      "Offrir une présence en ligne professionnelle marquante pour séduire recruteurs, clients et partenaires techniques.",
      "Temps de chargement inférieur à 500 ms, design responsive soigné, animations discrètes en CSS pur, zéro dépendance lourde, hébergement gratuit et haute disponibilité sur l'infrastructure mondiale de GitHub.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "07_PORTFOLIO_ET_DOCS",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/je-tu-il.github.io/archive/refs/heads/main.zip"
  },
  {
    "id": "song-of-my-ram-ramslope-sonification-m-moire",
    "title": "Song of My RAM & Ramslope — Sonification Mémoire 🧠",
    "tagline": "Sonification audio et visualisation générative de l'utilisation de la mémoire vive Windows en temps réel.",
    "category": "desktop",
    "categoryLabel": "Applications Desktop",
    "status": "Production",
    "isRunnable": true,
    "runnableUrl": "projects/song-of-ram/index.html",
    "githubUrl": "https://github.com/je-tu-il/Song-of-my-Ram",
    "techStack": [
      "Python",
      "Psutil",
      "NumPy",
      "SoundDevice",
      "WebGL / Canvas"
    ],
    "icon": "🖥️",
    "description": "Song of My RAM est une expérience synesthésique qui traduit l'activité invisible de la mémoire vive de votre ordinateur en un paysage sonore méditatif et une fresque visuelle générative. Au fur et à mesure que les programmes allouent, lisent et libèrent des pages de RAM, des oscillateurs sonores modulés en fréquence (FM) génèrent des nappes harmoniques évolutives.",
    "features": [
      "Sensibiliser de façon poétique et sensorielle à la vie matérielle sous-jacente des ordinateurs et créer une musique d'ambiance de travail unique reflétant l'effort réel de la machine.",
      "Transformation de métriques système brutes (WMI, Performance Counters) en ondes sonores apaisantes, visualiseur graphique à particules en WebGL, consommation de ressources optimisée.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "01_APPLICATIONS_DESKTOP",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Song-of-my-Ram/archive/refs/heads/main.zip"
  },
  {
    "id": "pulse-r-seau-social-gamifi-authentique",
    "title": "PULSE — Réseau Social Gamifié & Authentique ⚡",
    "tagline": "Prototype interactif et maquette fonctionnelle d'un réseau social valorisant les interactions réelles et les défis quotidiens.",
    "category": "concepts",
    "categoryLabel": "Laboratoire & R&D",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/Reseau_Social",
    "techStack": [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Framer Motion",
      "Next.js"
    ],
    "icon": "🧪",
    "description": "PULSE prend le contre-pied des réseaux sociaux addictifs traditionnels (Instagram, TikTok) en mettant l'accent sur les connexions du monde réel, la spontanéité et la gamification bienveillante. L'application propose des défis du jour à relever entre amis (sport, culture, écologie), des partages d'instants sans filtres et un système de points récompensant la créativité plutôt que la recherche de buzz superficiel.",
    "features": [
      "Réinventer le lien social numérique pour la génération Z en restaurant la confiance, l'authenticité et l'action dans le monde réel.",
      "Feed chronologique pur sans algorithme de manipulation émotionnelle, système de cercles de confiance restreints, défis collectifs géolocalisés, design moderne et percutant.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "08_ARCHIVES_ET_DIVERS",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Reseau_Social/archive/refs/heads/main.zip"
  },
  {
    "id": "diceware-wordlist-scrambler-entropie-cryptographique",
    "title": "Diceware Wordlist Scrambler & Entropie Cryptographique 🔐",
    "tagline": "Outil de mélange cryptographique de listes de mots Diceware et d'audit d'entropie pour la génération de mots de passe incassables.",
    "category": "concepts",
    "categoryLabel": "Laboratoire & R&D",
    "status": "Production",
    "isRunnable": true,
    "runnableUrl": "projects/password-generator/index.html",
    "githubUrl": "https://github.com/je-tu-il/Secure",
    "techStack": [
      "JavaScript CSPRNG",
      "Python Secrets Module",
      "EFF Diceware Wordlists",
      "Crypto Audit"
    ],
    "icon": "🧪",
    "description": "Secure est un générateur et vérificateur de listes de mots Diceware (EFF Large Wordlist) sécurisé. Il applique des algorithmes de mélange pseudo-aléatoires cryptographiquement sûrs (CSPRNG) pour produire des passphrases composées de mots simples mais d'une entropie mathématique inattaquable par brute-force, garantissant une mémorisation humaine aisée sans compromis de sécurité.",
    "features": [
      "Éradiquer l'utilisation de mots de passe faibles et incompréhensibles en généralisant l'usage de passphrases robustes conformes aux recommandations de l'ANSSI et du NIST.",
      "Calcul en temps réel de l'entropie en bits et du temps estimé de cassage par supercalculateur, génération hors-ligne absolue sans fuite de mémoire, support de dictionnaires multilingues (français, anglais, allemand).",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "08_ARCHIVES_ET_DIVERS",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Secure/archive/refs/heads/main.zip"
  },
  {
    "id": "atlas-urbex-grand-est",
    "title": "Atlas Urbex Grand Est",
    "tagline": "Cartographie Interactive, Fiches Analytiques, Notes /20 & Sécurité",
    "category": "concepts",
    "categoryLabel": "Laboratoire & R&D",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/Urbex",
    "techStack": [
      "Python 3.11",
      "Leaflet.js / CartoDB",
      "FastAPI",
      "GPX XML Engine",
      "Docker"
    ],
    "icon": "🧪",
    "description": "Plateforme cartographique complète répertoriant les sites d'exploration urbaine du Grand Est : 29 spots vérifiés avec coordonnées GPS précises, galeries photos, avis d'explorateurs, indices de danger et accessibilité, conseils de sécurité et export GPX pour GPS de terrain.",
    "features": [
      [
        "Cartographie interactive Leaflet des friches régionales",
        "Fiches techniques avec notes /20 et niveaux de risque",
        "Export GPX universel & système d'avis communautaires"
      ],
      [
        "Localisation précise sans dérive",
        "Conseils d'accès et d'équipement fiables",
        "Interface ultra-fluide avec filtres multicritères"
      ],
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "08_ARCHIVES_ET_DIVERS",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Urbex/archive/refs/heads/main.zip"
  },
  {
    "id": "clock-of-hour-horloge-design-minimaliste-multi-os",
    "title": "Clock-of-Hour — Horloge Design & Minimaliste Multi-OS",
    "tagline": "Horloge de bureau plein écran ultra-épurée pour le streaming, le focus Pomodoro et les studios.",
    "category": "desktop",
    "categoryLabel": "Applications Desktop",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/Clock-of-hour",
    "techStack": [
      "Python 3.12",
      "Tkinter",
      "PyInstaller",
      "GitHub Actions Multi-OS"
    ],
    "icon": "🖥️",
    "description": "Application desktop multi-OS (Windows, macOS, Linux) développée en Python Tkinter. Offre un affichage plein écran adaptatif, un mode nuit anti-éblouissement, des raccourcis instantanés et une interface d'une grande pureté visuelle.",
    "features": [
      "Fournir une horloge de référence pour les bureaux de travail, les studios de streaming et les cabines régie sans surcharge CPU.",
      "Redimensionnement vectoriel fluide, consommation mémoire inférieure à 15 Mo, zéro latence, compatible Windows/Mac/Linux.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "01_APPLICATIONS_DESKTOP",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Clock-of-hour/archive/refs/heads/main.zip"
  },
  {
    "id": "ipscanconnect-scanner-audit-r-seau-windows-professionnel",
    "title": "IpScanConnect — Scanner & Audit Réseau Windows Professionnel",
    "tagline": "Découverte d'hôtes, cartographie IP locale, détection de ports et connexions distantes instantanées.",
    "category": "desktop",
    "categoryLabel": "Applications Desktop",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/IpScanConnect",
    "techStack": [
      "C# .NET 4.8 / WPF",
      "NSIS Installer",
      "WMI / Win32 Network API"
    ],
    "icon": "🖥️",
    "description": "Application de bureau Windows en C# WPF / .NET avec installeur NSIS complet. Permet de scanner un sous-réseau complet en quelques secondes, détecter les ports ouverts, résoudre les adresses MAC et lancer des sessions RDP/SSH en 1 clic.",
    "features": [
      "Offrir aux administrateurs système et techniciens support une alternative rapide, moderne et propre à Advanced IP Scanner.",
      "Scan multithread asynchrone ultra-rapide, résolution NetBIOS/WMI, interface ergonomique Windows 11, installeur propre.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "01_APPLICATIONS_DESKTOP",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/IpScanConnect/archive/refs/heads/main.zip"
  },
  {
    "id": "torrent-studio-moteur-dashboard-d-centralis-bittorrent-l-ger",
    "title": "Torrent-Studio — Moteur & Dashboard Décentralisé BitTorrent Léger",
    "tagline": "Client de streaming et téléchargement décentralisé ultra-optimisé avec interface FastAPI & PyQt6.",
    "category": "desktop",
    "categoryLabel": "Applications Desktop",
    "status": "Production",
    "isRunnable": true,
    "runnableUrl": "projects/torrent-studio/index.html",
    "githubUrl": "https://github.com/je-tu-il/Torrent-Studio",
    "techStack": [
      "Python 3.12",
      "FastAPI",
      "PyQt6",
      "Libtorrent",
      "PyInstaller"
    ],
    "icon": "🖥️",
    "description": "Suite de gestion et lecture de flux décentralisés combinant un backend FastAPI asynchrone haute performance et un exécutable autonome allégé (passé de 92 Mo à 19.9 Mo). Supporte le streaming séquentiel direct sans attendre la fin du téléchargement.",
    "features": [
      "Proposer un client P2P moderne, sans publicité intrusive, sans malware et respectueux de la vie privée.",
      "Démarrage instantané, lecteur streaming intégré, consommation mémoire ultra-faible, API REST documentée.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "01_APPLICATIONS_DESKTOP",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Torrent-Studio/archive/refs/heads/main.zip"
  },
  {
    "id": "unfollowspy-audit-d-abonn-s-s-curit-instagram-sans-api",
    "title": "UnfollowSpy — Audit d'Abonnés & Sécurité Instagram Sans API",
    "tagline": "Détection des désabonnements Instagram 100% locale et privée à partir de l'archive officielle sans identifiants.",
    "category": "desktop",
    "categoryLabel": "Applications Desktop",
    "status": "Production",
    "isRunnable": true,
    "runnableUrl": "projects/unfollowspy/index.html",
    "githubUrl": "https://github.com/je-tu-il/UnfollowSpy",
    "techStack": [
      "Python 3.12",
      "Tkinter",
      "sv-ttk (Sun Valley)",
      "PyInstaller",
      "GitHub CI"
    ],
    "icon": "🖥️",
    "description": "Application desktop sécurisée en Python avec thème moderne Sun Valley (sv-ttk). Analyse instantanément l'archive de données officielle exportée d'Instagram (fichier .zip ou .json) pour identifier les comptes qui ne vous suivent pas en retour, les abonnés fantômes et les désabonnements récents, sans jamais demander vos identifiants ou mot de passe.",
    "features": [
      "Protéger les comptes Instagram contre les vols de session et bans causés par les applications tierces frauduleuses.",
      "Zéro risque de ban Instagram (aucune connexion requise), traitement 100% local sur la machine, interface élégante sombre/claire.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "01_APPLICATIONS_DESKTOP",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/UnfollowSpy/archive/refs/heads/main.zip"
  },
  {
    "id": "vlc-musique-controller-t-l-commande-de-bureau-osd-pour-vlc",
    "title": "VLC Musique Controller — Télécommande de Bureau & OSD pour VLC",
    "tagline": "Contrôleur flottant moderne avec jaquettes, raccourcis globaux et pilotage HTTP du lecteur VLC.",
    "category": "desktop",
    "categoryLabel": "Applications Desktop",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/Vlc-musique-controler",
    "techStack": [
      "Python 3.12",
      "CustomTkinter",
      "Requests HTTP",
      "PyInstaller"
    ],
    "icon": "🖥️",
    "description": "Application Windows en CustomTkinter se connectant à l'interface web locale de VLC Media Player. Permet de piloter la lecture, afficher le titre et la jaquette en superposition d'écran (OSD) et assigner des raccourcis multimédias globaux même quand VLC est minimisé en arrière-plan.",
    "features": [
      "Transformer le lecteur VLC en un véritable jukebox audio ergonomique pendant le jeu vidéo ou le travail.",
      "Raccourcis clavier universels, widget flottant discret, détection automatique des flux locaux et Web Radio.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "01_APPLICATIONS_DESKTOP",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Vlc-musique-controler/archive/refs/heads/main.zip"
  },
  {
    "id": "youdlp-dashboard-suite-compl-te-de-t-l-chargement-m-dia-yt-dlp-gui",
    "title": "YouDlp-Dashboard — Suite Complète de Téléchargement Média yt-dlp GUI",
    "tagline": "Suite complète yt-dlp avec lecteur cinéma intégré, SponsorBlock, reprise de lecture et téléchargement 4K/8K.",
    "category": "desktop",
    "categoryLabel": "Applications Desktop",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/YouDlp-Dashboard",
    "techStack": [
      "AutoHotkey v1.1.37",
      "yt-dlp",
      "FFmpeg",
      "HTML5/CSS3 Dashboard",
      "NSIS"
    ],
    "icon": "🖥️",
    "description": "Suite bureautique complète sous Windows (AutoHotkey v1 + HTML/JS Dashboard) enveloppant le moteur yt-dlp. Offre le téléchargement en 1 clic de vidéos YouTube, TikTok, Twitter, Instagram en résolution maximale (jusqu'à 8K 60fps), l'extraction audio MP3 haute fidélité avec jaquettes et métadonnées, et la gestion de files d'attente.",
    "features": [
      "Fournir une alternative ultra-puissante, gratuite et saine aux sites de téléchargement truffés de virus et de publicités.",
      "Téléchargement multithread ultra-rapide, mise à jour automatique de yt-dlp et ffmpeg, interface conviviale, installateur NSIS.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "92/100",
    "folder": "01_APPLICATIONS_DESKTOP",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/YouDlp-Dashboard/archive/refs/heads/main.zip"
  },
  {
    "id": "guardian-phone-offgrid-assistant-de-survie-s-curit-hors-ligne-ios",
    "title": "Guardian-Phone (OffGrid) — Assistant de Survie & Sécurité Hors-Ligne iOS",
    "tagline": "Outil de sécurité vitale sans réseau : boussole de détresse, balise SOS lumineuse et fiche médicale d'urgence.",
    "category": "mobile",
    "categoryLabel": "Applications Mobiles",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/Guardian-Phone",
    "techStack": [
      "Swift 5.9",
      "SwiftUI",
      "CoreLocation",
      "AVFoundation",
      "XcodeGen"
    ],
    "icon": "📱",
    "description": "Application native iOS (Swift / SwiftUI) conçue pour fonctionner à 100% en autonomie sans aucune connexion réseau ni couverture cellulaire. Intègre une boussole gyroscopique haute précision avec coordonnées GPS/MGRS, un stroboscope flash SOS morse paramétrable, un sifflet d'alerte sonore et une fiche médicale d'urgence accessible immédiatement.",
    "features": [
      "Sauver des vies et orienter les personnes en situation critique ou d'isolement total (randonnée, alpinisme, panne en zone blanche).",
      "Consommation batterie optimisée pour durer des jours, interface à contraste élevé visible en plein soleil, zéros traceurs.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "02_APPLICATIONS_MOBILES",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Guardian-Phone/archive/refs/heads/main.zip"
  },
  {
    "id": "dicechess-3d-checs-al-atoires-multijoueur-p2p-en-temps-r-el",
    "title": "DiceChess 3D — Échecs Aléatoires Multijoueur P2P en Temps Réel",
    "tagline": "Variante stratégique d'échecs avec tirage de dés, rendu 3D Three.js et connexion directe WebRTC sans serveur.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Live Demo",
    "isRunnable": true,
    "runnableUrl": "projects/dicechess/index.html",
    "githubUrl": "https://github.com/je-tu-il/DiceChess",
    "techStack": [
      "React 19",
      "Three.js / React Three Fiber",
      "WebRTC (PeerJS)",
      "Tailwind CSS",
      "GitHub Pages"
    ],
    "icon": "🎮",
    "description": "Jeu d'échecs 3D complet dans le navigateur où les pièces autorisées à bouger sont déterminées par un tirage de dés dynamique. Intègre un moteur de rendu 3D Three.js fluide avec animations, sound design interactif et un mode multijoueur direct en P2P (WebRTC via PeerJS) sans aucun serveur de jeu central.",
    "features": [
      "Créer une expérience de jeu d'échecs fun, imprévisible et accessible qui casse la rigidité des ouvertures théoriques.",
      "3D fluide dans le navigateur même sur mobile, multijoueur instantané par partage d'un simple lien d'invitation, zéro pub.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/DiceChess/archive/refs/heads/main.zip"
  },
  {
    "id": "extremechessmat-r-solveur-autonome-de-finales-mats-extr-mes",
    "title": "ExtremeChessMat — Résolveur Autonome de Finales & Mats Extrêmes",
    "tagline": "Moteur d'analyse de mats complexes jusqu'à 7 pièces avec tablebases Syzygy et visualisation pédagogique.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Live Demo",
    "isRunnable": true,
    "runnableUrl": "projects/extremechess/index.html",
    "githubUrl": "https://github.com/je-tu-il/ExtremeChessMat",
    "techStack": [
      "HTML5",
      "Vanilla JavaScript",
      "Chessboard.js",
      "Syzygy API",
      "GitHub Pages"
    ],
    "icon": "🎮",
    "description": "Application Web spécialisée dans l'entraînement aux finales d'échecs les plus difficiles et contre-intuitives (Fou + Cavalier contre Roi, finales de pions complexes, mats en 30+ coups). Se connecte aux tablebases Syzygy en ligne et fournit des explications coup par coup avec flèches tactiques.",
    "features": [
      "Permettre aux joueurs de maîtriser les finales théoriques réputées insurmontables et convertir leurs avantages en victoire.",
      "Précision absolue à 100% (tables de vérité Syzygy), échiquier interactif responsive, mode défi chronométré.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/ExtremeChessMat/archive/refs/heads/main.zip"
  },
  {
    "id": "geogallery-visualiseur-cartographique-galerie-photo-locale",
    "title": "GeoGallery — Visualiseur Cartographique & Galerie Photo Locale",
    "tagline": "Exploration de vos photos de voyage sur carte interactive Leaflet sans aucun envoi vers des serveurs distants.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Live Demo",
    "isRunnable": true,
    "runnableUrl": "projects/geogallery/index.html",
    "githubUrl": "https://github.com/je-tu-il/GeoGallery",
    "techStack": [
      "React 19",
      "Vite",
      "Leaflet",
      "ExifReader",
      "Tailwind CSS",
      "GitHub Pages"
    ],
    "icon": "🎮",
    "description": "Application Web moderne (React + Vite + Leaflet) capable de parser les métadonnées GPS EXIF de vos photos directement dans le navigateur pour les projeter instantanément sur une carte du monde interactive avec clustering intelligent et carrousels de prévisualisation.",
    "features": [
      "Revivre ses voyages et organiser ses albums photos sans confier ses images privées aux serveurs de Google ou Apple.",
      "Confidentialité absolue (les photos ne quittent jamais votre ordinateur), clustering fluide sur des milliers de clichés, mode plein écran.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/GeoGallery/archive/refs/heads/main.zip"
  },
  {
    "id": "laps-chronom-tre-relativiste-simulateur-de-dilatation-temporelle",
    "title": "Laps — Chronomètre Relativiste & Simulateur de Dilatation Temporelle",
    "tagline": "Simulation scientifique interactive de la relativité restreinte d'Einstein avec chronométrie de haute précision.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Live Demo",
    "isRunnable": true,
    "runnableUrl": "projects/laps/index.html",
    "githubUrl": "https://github.com/je-tu-il/Laps",
    "techStack": [
      "HTML5 Canvas",
      "JavaScript ES6",
      "Tailwind CSS",
      "GitHub Pages"
    ],
    "icon": "🎮",
    "description": "Application Web ludo-éducative simulant les effets relativistes d'un voyage à une fraction significative de la vitesse de la lumière (c). Calcule en temps réel le facteur de Lorentz (gamma), la contraction des longueurs et le décalage entre le temps propre du voyageur et le temps terrestre.",
    "features": [
      "Rendre compréhensible et visuelle l'une des théories physiques les plus abstraites pour les étudiants et passionnés de sciences.",
      "Visualisations animées interactives, calculs physiques rigoureux, graphiques temporels dynamiques, responsive mobile.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Laps/archive/refs/heads/main.zip"
  },
  {
    "id": "mindschem-studio-de-mind-mapping-diagrammes-collaboratifs",
    "title": "MindSchem — Studio de Mind Mapping & Diagrammes Collaboratifs",
    "tagline": "Outil de cartographie mentale ultra-rapide avec auto-layout géométrique, héritage de couleurs et export SVG/PNG.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Live Demo",
    "isRunnable": true,
    "runnableUrl": "projects/mindschem/index.html",
    "githubUrl": "https://github.com/je-tu-il/MindSchem",
    "techStack": [
      "React 19",
      "Vite",
      "Canvas / SVG",
      "Tailwind CSS",
      "GitHub Pages"
    ],
    "icon": "🎮",
    "description": "Application Web de mind mapping moderne construite avec Vite. Suite à notre audit, 5 bugs majeurs d'ergonomie ont été corrigés : repositionnement exact des flèches connectrices sur le nœud parent, aperçu en direct des couleurs de ligne, héritage automatique des styles sur les nœuds enfants, auto-layout anti-chevauchement et sélection groupée.",
    "features": [
      "Offrir une alternative légère, instantanée et gratuite aux usines à gaz payantes comme Miro, MindMeister ou XMind.",
      "Démarrage en 1 seconde, export SVG vectoriel haute résolution pour présentations, sauvegarde locale JSON, zéro abonnement forcé.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "95/100",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/MindSchem/archive/refs/heads/main.zip"
  },
  {
    "id": "qr-shroud-chiffrement-st-ganographie-cryptographique-dans-qr-codes",
    "title": "QR-Shroud — Chiffrement & Stéganographie Cryptographique dans QR Codes",
    "tagline": "Dissimulation et chiffrement de messages secrets et clés privées dans des QR codes d'apparence anodine.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Live Demo",
    "isRunnable": true,
    "runnableUrl": "projects/qr-shroud/index.html",
    "githubUrl": "https://github.com/je-tu-il/QR-Shroud",
    "techStack": [
      "HTML5",
      "Vanilla JavaScript",
      "Web Crypto API (AES-GCM)",
      "QRCode.js",
      "GitHub Pages"
    ],
    "icon": "🎮",
    "description": "Application Web cryptographique combinant le chiffrement AES-256-GCM et la stéganographie visuelle dans des QR codes standard. Permet d'encoder un message ou un secret protégé par mot de passe, tout en affichant un lien public leurre lors d'un scan avec un smartphone ordinaire.",
    "features": [
      "Permettre le stockage physique ultra-sécurisé de phrases de récupération crypto (seed phrases), mots de passe maîtres et messages confidentiels.",
      "Indétectable pour un observateur non averti, chiffrement côté client sans aucune transmission réseau, génération haute résolution imprimable.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "60/100",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/QR-Shroud/archive/refs/heads/main.zip"
  },
  {
    "id": "yggdex-moteur-d-indexation-catalogue-multim-dia-fts5",
    "title": "YggDex — Moteur d'Indexation & Catalogue Multimédia FTS5",
    "tagline": "Moteur d'indexation multimédia avec lecteur de streaming vidéo intégré (HTTP 206 Range) et base SQLite FTS5.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Live Demo",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/YggDex",
    "techStack": [
      "Python 3.12",
      "SQLite FTS5",
      "FastAPI / Vanilla JS",
      "GitHub Pages"
    ],
    "icon": "🎮",
    "description": "Moteur d'indexation et dashboard web connecté à une base SQLite FTS5 haute performance. Permet d'explorer, filtrer et rechercher instantanément parmi des centaines de milliers de références médias avec détection automatique du studio de téléchargement Torrent Studio.",
    "features": [
      "Offrir une vitesse de recherche sub-milliseconde sur de gigantesques catalogues de contenus sans latence de base de données.",
      "Recherche sub-milliseconde, streaming vidéo direct avec saut temporel instantané, base de données locale complète, guide PDF de streaming inclus.",
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "94/100",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/YggDex/archive/refs/heads/main.zip"
  },
  {
    "id": "agenttube-studio",
    "title": "AgentTube Studio",
    "tagline": "Plateforme Multi-Agents YouTube, Optimisation CTR & Chronologie 85 SFX",
    "category": "3d-hardware",
    "categoryLabel": "Entreprise, 3D & E-commerce",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "projects/agenttube-studio/index.html",
    "githubUrl": "https://github.com/je-tu-il/AgentTube_Studio",
    "techStack": [
      "Python 3.11",
      "Gemini 2.5 Flash",
      "HTML5/ES6",
      "Remotion Timeline",
      "Docker"
    ],
    "icon": "🏢",
    "description": "Système agentique complet pour créateurs YouTube : génération de scripts rétention 100%, scoring de titres & miniatures par IA, générateur de timeline Remotion et catalogue de 85 bruitages professionnels.",
    "features": [
      [
        "Automatisation de chaîne YouTube",
        "Optimisation rétention et CTR",
        "Export timeline de montage"
      ],
      [
        "Gain de 15h par vidéo",
        "Titres scorés par IA prédictive",
        "Workflow autonome"
      ],
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "Codebase audité et packagé avec tests automatisés.",
    "folder": "04_PROJETS_ENTREPRISE_ET_3D",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/AgentTube_Studio/archive/refs/heads/main.zip"
  },
  {
    "id": "instagrowth-agentskill",
    "title": "InstaGrowth AgentSkill",
    "tagline": "Suite de 13 Compétences Agentiques Instagram, Carrousels & Outreach Marques",
    "category": "3d-hardware",
    "categoryLabel": "Entreprise, 3D & E-commerce",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "projects/instagrowth-agentskill/index.html",
    "githubUrl": "https://github.com/je-tu-il/InstaGrowth_AgentSkill",
    "techStack": [
      "Python 3.11",
      "Gemini AI",
      "Canva API Bridge",
      "Fast REST API",
      "Docker"
    ],
    "icon": "🏢",
    "description": "Boîte à outils stratégique pour créateurs et marques Instagram : 13 skills IA spécialisés (carrousels Canva JSON, hooks Reels ultra-rétention, audit de bio, plan 10 jours et prospection UGC marque).",
    "features": [
      [
        "Croissance organique Instagram",
        "Génération de carrousels prêts pour Canva",
        "Prospection marques B2B"
      ],
      [
        "13 modules IA métier",
        "Exports JSON direct Canva",
        "Scripts d'outreach à haute conversion"
      ],
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "Codebase audité et packagé avec tests automatisés.",
    "folder": "04_PROJETS_ENTREPRISE_ET_3D",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/InstaGrowth_AgentSkill/archive/refs/heads/main.zip"
  },
  {
    "id": "memepod-automator",
    "title": "MemePOD Automator",
    "tagline": "Intelligence Print-On-Demand TikTok, Mockup Studio & Pipelines n8n",
    "category": "3d-hardware",
    "categoryLabel": "Entreprise, 3D & E-commerce",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "projects/memepod-automator/index.html",
    "githubUrl": "https://github.com/je-tu-il/MemePOD_Automator",
    "techStack": [
      "Python 3.11",
      "n8n Workflows",
      "Gemini Vision AI",
      "HTML5 Canvas",
      "Docker"
    ],
    "icon": "🏢",
    "description": "Suite d'automatisation complète pour marques e-commerce POD : détection de mèmes viraux, studio mockup interactif HTML5 Canvas, simulateur financier de marges nettes & ROAS et 3 pipelines n8n complets (TikTok Scraper Bright Data, Vision IA Twilio, Prospection LangChain).",
    "features": [
      [
        "Automatisation boutique Print-On-Demand",
        "Validation économique et ROAS",
        "Déploiement pipelines n8n"
      ],
      [
        "3 workflows n8n inclus",
        "Studio mockup temps réel",
        "Calcul précis de marge nette"
      ],
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "Codebase audité et packagé avec tests automatisés.",
    "folder": "04_PROJETS_ENTREPRISE_ET_3D",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/MemePOD_Automator/archive/refs/heads/main.zip"
  },
  {
    "id": "windrop-airapple",
    "title": "WinDrop AirApple",
    "tagline": "Client AirDrop & LocalSend Windows Complet en UI Liquid Glass",
    "category": "desktop",
    "categoryLabel": "Applications Desktop",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/WinDrop_AirApple",
    "techStack": [
      "Python 3.11",
      "FastAPI",
      "mDNS / ZeroConf",
      "Tauri / HTML5 Glassmorphism",
      "Docker"
    ],
    "icon": "🖥️",
    "description": "Client de transfert de fichiers ultra-rapide et sécurisé pour Windows : interopérabilité totale avec l'écosystème Apple et LocalSend, détection mDNS automatique, transferts Wi-Fi directs chiffrés et interface Apple Liquid Glass haute fidélité.",
    "features": [
      [
        "Interopérabilité sans fil Windows / Apple",
        "Transferts P2P locaux haute vitesse",
        "Expérience utilisateur premium type macOS"
      ],
      [
        "Fini les câbles et les clés USB",
        "Transfert sans perte ni compression",
        "Zéro cloud, 100% local et sécurisé"
      ],
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "Codebase audité et packagé avec tests automatisés.",
    "folder": "01_APPLICATIONS_DESKTOP",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/WinDrop_AirApple/archive/refs/heads/main.zip"
  },
  {
    "id": "nutritiktok-extractor",
    "title": "NutriTikTok Extractor",
    "tagline": "Extraction d'Ingrédients & Rééquilibrage Macro depuis TikTok & Vidéos",
    "category": "3d-hardware",
    "categoryLabel": "Entreprise, 3D & E-commerce",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "projects/nutritiktok-extractor/index.html",
    "githubUrl": "https://github.com/je-tu-il/NutriTikTok_Extractor",
    "techStack": [
      "Python 3.11",
      "FastAPI",
      "Whisper",
      "Gemini AI",
      "Docker"
    ],
    "icon": "🏢",
    "description": "Analyseur intelligent de vidéos culinaires (TikTok, Reels, Shorts) : transcription audio Whisper, extraction NLP des ingrédients et quantités, rééquilibrage automatique des portions (1 à 12 personnes) et calcul macro-nutritionnel précis.",
    "features": [
      [
        "Parsing multimodal vidéo culinaire",
        "Extraction automatique d'ingrédients",
        "Scaling dynamique des portions & macros"
      ],
      [
        "Fini le recopiage manuel des recettes",
        "Adaptation instantanée au nombre de convives",
        "Suivi précis calories / protéines"
      ],
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "Codebase audité et packagé avec tests automatisés.",
    "folder": "04_PROJETS_ENTREPRISE_ET_3D",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/NutriTikTok_Extractor/archive/refs/heads/main.zip"
  },
  {
    "id": "rayban-voicenod",
    "title": "RayBan VoiceNod",
    "tagline": "Contrôle Gestuel Ray-Ban Meta : Hochement Tête, Dictée & Envoi WhatsApp",
    "category": "hardware",
    "categoryLabel": "Hardware, IoT & Calcs",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "projects/rayban-voicenod/index.html",
    "githubUrl": "https://github.com/je-tu-il/RayBan_VoiceNod",
    "techStack": [
      "Python 3.11",
      "FastAPI",
      "Whisper AI",
      "Apple Shortcuts Bridge",
      "WhatsApp Webhook"
    ],
    "icon": "📦",
    "description": "Passerelle intelligente pour lunettes connectées Ray-Ban Meta : un premier hochement de tête déclenche l'enregistrement vocal, un second hochement l'arrête, transcription automatique Whisper et routage direct en message texte ou audio WhatsApp via Apple Shortcuts.",
    "features": [
      [
        "Interface mains-libres gestuelle",
        "Intégration capteurs IMU Ray-Ban Meta",
        "Pipeline transcription & envoi WhatsApp"
      ],
      [
        "Envoi de message 100% sans les mains",
        "Idéal en conduite, vélo ou cuisine",
        "Architecture ultra-légère"
      ],
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "Codebase audité et packagé avec tests automatisés.",
    "folder": "05_HARDWARE_IOT_ET_CALCULATRICES",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/RayBan_VoiceNod/archive/refs/heads/main.zip"
  },
  {
    "id": "smarttv-crackerui",
    "title": "SmartTV CrackerUI",
    "tagline": "Suite de Root Smart TV & Lanceur 10-Foot Personnalisé Sans Pub",
    "category": "hardware",
    "categoryLabel": "Hardware, IoT & Calcs",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "projects/smarttv-crackerui/index.html",
    "githubUrl": "https://github.com/je-tu-il/SmartTV_CrackerUI",
    "techStack": [
      "Python 3.11",
      "FastAPI",
      "ADB / webOS CLI",
      "HTML5 Canvas / Gamepad API",
      "Docker"
    ],
    "icon": "📦",
    "description": "Plateforme complète pour libérer et moderniser les téléviseurs connectés : documentation et scripts d'exploit / root (LG webOS, Tizen, Android TV), couplés à une interface 10-foot pilotable à la télécommande avec lecteur IPTV .m3u, passerelle Jellyfin et bloqueur de pub natif.",
    "features": [
      [
        "Root & débridage matériel Smart TV",
        "Interface 10-foot fluide et épurée",
        "Agrégation streaming & IPTV sans publicité"
      ],
      [
        "Téléviseur libéré de toute publicité",
        "Fluidité maximale même sur modèles anciens",
        "Expérience multimédia sur-mesure"
      ],
      "Score professionnel qualité : 100/100"
    ],
    "highlights": "Codebase audité et packagé avec tests automatisés.",
    "folder": "05_HARDWARE_IOT_ET_CALCULATRICES",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/SmartTV_CrackerUI/archive/refs/heads/main.zip"
  },
  {
    "id": "optideal-moteur-d-optimisation-des-cumuls-remboursements",
    "title": "OptiDeal 🏷️ — Moteur d'Optimisation des Cumuls & Remboursements",
    "tagline": "Agrégateur intelligent de promotions et optimiseur de cumuls de courses alimentaires (Shopmium, EnvieDePlus, CouponNetwork).",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Live Demo",
    "isRunnable": true,
    "runnableUrl": "projects/bonplan/index.html",
    "githubUrl": "https://github.com/je-tu-il/Bonplan",
    "techStack": [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Node.js",
      "Express"
    ],
    "icon": "🎮",
    "description": "Inspiré des techniques de cumul de promotions partagées par les créateurs de contenu sur les réseaux sociaux, OptiDeal (Bonplan) est une application web complète permettant d'agréger les offres de réduction immédiate en magasin, les bons de réduction à imprimer et les applications de remboursement (Shopmium, MaVieEnCouleurs, CouponNetwork, EnvieDePlus). Le moteur calcule les combinaisons optimales pour réduire le reste à charge à zéro, voire générer un gain net par produit grâce au cumul légal des offres promotionnelles.",
    "features": [
      "Permettre aux consommateurs de maximiser leur pouvoir d'achat en automatisant le croisement d'offres promotionnelles multi-plateformes et en proposant un scanner de codes-barres embarqué pour valider l'éligibilité en rayon.",
      "Moteur de calcul de cumul (cumulEngine.ts), optimiseur de panier (basketOptimizerEngine.ts), scrapers multi-sources intégrés, scanner de codes-barres en direct via caméra web/mobile, répertoire d'applications de cashback et interface réactive en React 19 et Tailwind CSS.",
      "Score professionnel qualité : 83.0/100"
    ],
    "highlights": "Architecture fullstack TypeScript (Node.js/Express + React 19). Moteur d'optimisation de panier exécutable côté client ou via worker threads pour absorber de forts volumes de catalogues promotionnels sans latence.",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 83,
    "downloadUrl": "https://github.com/je-tu-il/Bonplan/archive/refs/heads/main.zip"
  },
  {
    "id": "lostcall-carnet-d-urgence-physique-imprimable",
    "title": "LostCall 📱 — Carnet d'Urgence Physique Imprimable",
    "tagline": "Générateur web 100% hors-ligne de mini carnets de secours format carte de crédit pour portefeuille et voyage.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Live Demo",
    "isRunnable": true,
    "runnableUrl": "projects/lostcall/index.html",
    "githubUrl": "https://github.com/je-tu-il/LostCall",
    "techStack": [
      "HTML5",
      "CSS3 Print",
      "JavaScript",
      "Python 3 HTTP Server"
    ],
    "icon": "🎮",
    "description": "LostCall résout un problème universel : que faire si votre smartphone n'a plus de batterie, est perdu ou volé en voyage et que vous ne connaissez aucun numéro par cœur ? L'application web transforme en un clic votre répertoire (import de fichier vCard .vcf ou saisie manuelle) en une carte d'urgence physique pliable ultra-compacte (format carte bancaire 85x54mm). Le traitement s'effectue à 100% dans le navigateur de l'utilisateur, garantissant le respect absolu de la vie privée sans transfert de carnet d'adresses vers un tiers.",
    "features": [
      "Fournir une sécurité physique immédiate aux voyageurs, randonneurs, enfants et personnes âgées en garantissant l'accès aux numéros cruciaux en cas de panne numérique.",
      "Traitement 100% client-side sans cookie ni serveur distant, feuille de style d'impression CSS calibrée au millimètre avec repères de pliage, sélection rapide des contacts favoris/ICE et serveur local Python autonome.",
      "Score professionnel qualité : 80.0/100"
    ],
    "highlights": "Scalabilité infinie : application zéro-serveur distribuable comme simple page web statique sur GitHub Pages ou exécutable localement en un clic.",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 80,
    "downloadUrl": "https://github.com/je-tu-il/LostCall/archive/refs/heads/main.zip"
  },
  {
    "id": "metachess-ia-chiqu-enne-raccourcis-ray-ban-meta",
    "title": "MetaChess 🕶️ — IA Échiquéenne & Raccourcis Ray-Ban Meta",
    "tagline": "Pipeline d'IA pour lunettes Ray-Ban Meta : détection de plateau d'échecs POV, calcul Stockfish et déclencheur vocal par hochement de tête.",
    "category": "hardware",
    "categoryLabel": "Hardware, IoT & Calcs",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/MetaChess",
    "techStack": [
      "Python 3",
      "OpenCV",
      "Stockfish",
      "Whisper AI",
      "Ray-Ban Meta SDK",
      "PyAutoGUI"
    ],
    "icon": "📦",
    "description": "MetaChess est une suite expérimentale novatrice conçue pour exploiter le potentiel développeur des lunettes connectées Ray-Ban Meta. Le dépôt rassemble deux applications complémentaires : 1) MetaChess : analyse du flux vidéo subjectif (POV) pour redresser le plateau d'échecs (perspective warp), détecter la position des pièces, interroger le moteur Stockfish et chuchoter le meilleur coup dans les haut-parleurs directionnels des lunettes. 2) Nod-to-WhatsApp : système de déclenchement mains-libres par hochement de tête franc, enregistrant la voix de l'utilisateur, la transcrivant par Whisper IA et expédiant le message sur WhatsApp sans toucher son téléphone.",
    "features": [
      "Repousser les limites des assistants de vision embarquée sur wearables en proposant une assistance discrète et contextuelle en temps réel.",
      "Traitement de vision par ordinateur OpenCV, passerelle Stockfish native, pipeline audio Whisper local, détection accélérométrique/gyroscopique de mouvement de tête et guide pas-à-pas pour débloquer le mode développeur Meta.",
      "Score professionnel qualité : 85.0/100"
    ],
    "highlights": "Le pipeline d'inférence peut être déporté sur un mini-serveur local (Raspberry Pi 5 ou laptop) ou conteneurisé sur un GPU distant pour traiter les frames vidéo en temps réel à 30 FPS.",
    "folder": "05_HARDWARE_IOT_ET_CALCULATRICES",
    "pro_score": 85,
    "downloadUrl": "https://github.com/je-tu-il/MetaChess/archive/refs/heads/main.zip"
  },
  {
    "id": "notime-memento-mori-wallpaper-engine-pour-iphone",
    "title": "NoTime ⏳ — Memento Mori Wallpaper Engine pour iPhone",
    "tagline": "Fond d'écran iPhone dynamique actualisé chaque matin à 6h : une grille de 4 160 semaines matérialisant votre vie.",
    "category": "mobile",
    "categoryLabel": "Applications Mobiles",
    "status": "Production",
    "isRunnable": true,
    "runnableUrl": "projects/notime/index.html",
    "githubUrl": "https://github.com/je-tu-il/NoTime",
    "techStack": [
      "Node.js",
      "Express",
      "Vercel Serverless",
      "SVG Engine",
      "iOS Shortcuts"
    ],
    "icon": "📱",
    "description": "Inspiré de la philosophie stoïcienne du Memento Mori, NoTime est un service web couplé à un raccourci iOS automatisé qui génère chaque matin à l'aube un fond d'écran minimaliste sur-mesure pour votre iPhone. L'écran affiche une grille précise représentant votre espérance de vie moyenne (80 ans x 52 semaines = 4 160 points). Chaque semaine vécue est allumée en blanc, matérialisant visuellement le temps écoulé et agissant comme un électrochoc bienveillant contre la procrastination numérique.",
    "features": [
      "Aider les utilisateurs à reprendre conscience de la valeur du temps, réduire le temps d'écran compulsif sur smartphone et ancrer une routine matinale axée sur l'essentiel.",
      "Rendu vectoriel SVG haute résolution adapté aux dimensions de chaque modèle d'iPhone, endpoint API serverless ultra-léger compatible Vercel, intégration native avec l'application Raccourcis d'Apple et zéro impact batterie.",
      "Score professionnel qualité : 86.0/100"
    ],
    "highlights": "Fonctions serverless Node.js sans état avec en-têtes Cache-Control agressifs (stale-while-revalidate), capables d'absorber des dizaines de milliers de requêtes matinales simultanées pour un coût d'infrastructure nul.",
    "folder": "02_APPLICATIONS_MOBILES",
    "pro_score": 86,
    "downloadUrl": "https://github.com/je-tu-il/NoTime/archive/refs/heads/main.zip"
  },
  {
    "id": "switchhorizon-port-natif-minecraft-rust-sur-nintendo-switch",
    "title": "SwitchHorizon 🎮 — Port Natif Minecraft Rust sur Nintendo Switch",
    "tagline": "Recherche et portage natif ARM64 du moteur Horizon / Minecraft en Rust et Zig pour Nintendo Switch.",
    "category": "hardware",
    "categoryLabel": "Hardware, IoT & Calcs",
    "status": "GitHub Repo",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/SwitchHorizon",
    "techStack": [
      "Rust",
      "Zig",
      "C",
      "Nintendo Switch libnx",
      "ARM64 Assembly",
      "OpenGL / NVN"
    ],
    "icon": "📦",
    "description": "SwitchHorizon est un projet d'ingénierie système ambitieux visant à faire tourner un moteur Minecraft moderne écrit en Rust directement sur le matériel de la Nintendo Switch (Nvidia Tegra X1, architecture AArch64). Le dépôt comprend un lanceur homebrew NRO avec vérification d'intégrité SHA-256 des ressources immuables, un moteur client compilé nativement, la gestion de l'extinction propre via envSetNextLoad et le protocole multijoueur. [Note d'audit honnête] : Projet en cours de recherche et de stabilisation, instable sur console réelle (crashes après 2 minutes, pas encore validé comme pleinement jouable en conditions réelles).",
    "features": [
      "Prouver la faisabilité d'un portage natif Rust sur console portable Nintendo Switch sans passer par Linux ou Android.",
      "Compilations croisées AArch64 avec libnx et Zig, architecture de lanceur modulaire avec contrôle de corruption, protocole réseau Minecraft documenté et passation technique exhaustive.",
      "Score professionnel qualité : 68.0/100"
    ],
    "highlights": "Hautes contraintes mémoire et thermique inhérentes à la console Switch (4 Go de RAM partagée). Nécessite des optimisations agressives de multithreading et de gestion de cache mémoire.",
    "folder": "05_HARDWARE_IOT_ET_CALCULATRICES",
    "pro_score": 68,
    "downloadUrl": "https://github.com/je-tu-il/SwitchHorizon/archive/refs/heads/main.zip"
  },
  {
    "id": "nogpt-d-tecteur-heuristique-humaniseur-de-texte-ia",
    "title": "NoGpt 🛡️ — Détecteur Heuristique & Humaniseur de Texte IA",
    "tagline": "Analyseur stylistique et détecteur d'empreintes LLM basé sur la variance de burstiness et la diversité lexicale.",
    "category": "security",
    "categoryLabel": "Extensions, Securite & Scripts",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/NoGpt",
    "techStack": [
      "Python 3",
      "NLTK / Heuristiques",
      "FastAPI / Flask",
      "HTML5",
      "CSS3"
    ],
    "icon": "📦",
    "description": "NoGpt est un outil d'analyse linguistique et de détection d'écrits générés par intelligence artificielle (ChatGPT, Claude, Gemini). Plutôt que de reposer sur des classifieurs opaques, NoGpt s'appuie sur des métriques heuristiques vérifiables : la variance de longueur de phrase (burstiness), le ratio de diversité de vocabulaire (Type-Token Ratio / TTR), la fréquence des connecteurs logiques typiques des LLMs (en conclusion, il est important de noter, d'une part) et la densité de voix passive. Il fournit un score d'authenticité humaine et suggère des retouches syntaxiques précises pour humaniser le texte.",
    "features": [
      "Permettre aux rédacteurs, étudiants et créateurs de vérifier et d'enrichir leurs écrits pour éviter les faux positifs des détecteurs d'IA institutionnels (Turnitin, GPTZero).",
      "Algorithme heuristique transparent et instantané, zéro appel API payant, fonctionnement 100% hors-ligne et suggestions de réécriture ciblées pour diversifier le rythme des phrases.",
      "Score professionnel qualité : 82.0/100"
    ],
    "highlights": "Moteur d'analyse textuelle ultra-léger en Python ou JavaScript sans dépendance lourde de deep learning, capable d'analyser des documents de 10 000 mots en moins de 50 millisecondes.",
    "folder": "06_EXTENSIONS_ET_SCRIPTS",
    "pro_score": 82,
    "downloadUrl": "https://github.com/je-tu-il/NoGpt/archive/refs/heads/main.zip"
  },
  {
    "id": "tiweb-passerelle-webusb-calculatrices-ti",
    "title": "TiWeb 🖩 — Passerelle WebUSB Calculatrices TI",
    "tagline": "Interface WebUSB navigateur pour connecter TI-82 / TI-83 Premium CE / TI-84 Plus, lire la mémoire et transférer des fichiers .8xp.",
    "category": "hardware",
    "categoryLabel": "Hardware, IoT & Calcs",
    "status": "GitHub Repo",
    "isRunnable": false,
    "runnableUrl": "projects/tiweb/index.html",
    "githubUrl": "https://github.com/je-tu-il/TiWeb",
    "techStack": [
      "WebUSB API",
      "JavaScript UMD",
      "ticalc-usb",
      "HTML5",
      "Python"
    ],
    "icon": "📦",
    "description": "Passerelle web locale s'appuyant sur le cœur ticalc-usb v1.1.2 (protocole DUSB + parseur tifiles) enrichie d'une interface Tailwind moderne (index.html) et d'un serveur localhost Python (serve.py) pour diagnostiquer la RAM/Flash disponible et inspecter/envoyer des programmes TI depuis Chromium sans installer TI Connect.",
    "features": [
      "Permettre le transfert de programmes (.8xp/.8xg) et l'inspection mémoire de calculatrices Texas Instruments depuis un navigateur moderne.",
      "Compatible Windows/macOS/Linux sans pilotes propriétaires TI Connect, validation binaire locale des fichiers .8xp avant envoi.",
      "Score professionnel qualité : 76.0/100"
    ],
    "highlights": "Déployable en HTTPS sur GitHub Pages (WebUSB fonctionne directement en HTTPS sans serveur backend).",
    "folder": "05_HARDWARE_IOT_ET_CALCULATRICES",
    "pro_score": 76,
    "downloadUrl": "https://github.com/je-tu-il/TiWeb/archive/refs/heads/main.zip"
  },
  {
    "id": "simple-sign",
    "title": "Simple Sign",
    "tagline": "Application web fluide pour signatures manuscrites avec export SVG/PNG vectoriel.",
    "category": "web",
    "categoryLabel": "Applications Web & Outils",
    "status": "Production",
    "isRunnable": true,
    "runnableUrl": "projects/simple-sign/index.html",
    "githubUrl": "https://github.com/je-tu-il/Simple_Sign",
    "techStack": [
      "HTML5",
      "Canvas API",
      "Bézier Curves",
      "PointerEvents",
      "SVG"
    ],
    "icon": "✍️",
    "description": "Outil web autonome pour tracer des signatures manuscrites ultra-naturelles au trackpad, doigt ou souris. Lissage par courbes de Bézier, export SVG vectoriel, PNG transparent et copie directe dans le presse-papier.",
    "features": [
      "Tracé haute précision avec lissage dynamique des points",
      "Export SVG vectoriel infini et PNG haute résolution",
      "Copie 1-clic dans le presse-papier et découpe automatique des marges"
    ],
    "highlights": "100/100",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 100,
    "downloadUrl": "https://github.com/je-tu-il/Simple_Sign/archive/refs/heads/main.zip"
  },
  {
    "id": "game-db",
    "title": "Game-DB",
    "tagline": "Scrapers, parseurs et bases de données de jeux de société (BGG, Philibert, Wikidata).",
    "category": "web",
    "categoryLabel": "Applications Web & Outils",
    "status": "Production",
    "isRunnable": true,
    "runnableUrl": "projects/game-db/index.html",
    "githubUrl": "https://github.com/je-tu-il/Game-DB",
    "techStack": [
      "Python",
      "BeautifulSoup",
      "BGG XML API2",
      "JSON",
      "Requests"
    ],
    "icon": "📊",
    "description": "Pipeline Python d'extraction de métadonnées, règles PDF, dimensions de boîtes et visuels de tuiles depuis BoardGameGeek, Philibert et Wikicarpedia pour alimenter GameRevive.",
    "features": [
      "Scraping structuré des formats de cartes et livrets de règles FR",
      "Interrogation automatisée de l'API BGG XML2",
      "Génération de base de données JSON normalisée"
    ],
    "highlights": "95/100",
    "folder": "03_WEB_ET_JEUX",
    "pro_score": 95,
    "downloadUrl": "https://github.com/je-tu-il/Game-DB/archive/refs/heads/main.zip"
  },
  {
    "id": "chatverdict",
    "title": "ChatVerdict",
    "category": "games",
    "categoryLabel": "Web et jeux",
    "tagline": "Exploration interactive de conversations fictives.",
    "status": "Prototype",
    "techStack": [
      "Web",
      "Analyse de texte"
    ],
    "icon": "💬",
    "description": "Visualisation de conversations et synthèse de désaccords.",
    "runnableUrl": "projects/chatverdict/index.html",
    "isRunnable": true,
    "githubUrl": "https://github.com/je-tu-il/ChatVerdict",
    "folder": "03_WEB_ET_JEUX",
    "downloadUrl": "https://github.com/je-tu-il/ChatVerdict/archive/refs/heads/main.zip"
  },
  {
    "id": "jellystream-adblock-demo",
    "title": "JellyStream + AdBlock — Hub",
    "tagline": "Interface unifiée de streaming multimédia avec filtrage intégré des requêtes publicitaires.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Prototype",
    "isRunnable": true,
    "runnableUrl": "projects/jellystream-adblock-demo/index.html",
    "githubUrl": "https://github.com/je-tu-il/JellyStream_AdBlock_Demo",
    "downloadUrl": "https://github.com/je-tu-il/JellyStream_AdBlock_Demo/archive/refs/heads/main.zip",
    "techStack": [
      "HTML5",
      "CSS3",
      "JavaScript",
      "AdBlock"
    ],
    "icon": "🎬",
    "description": "Démonstrateur d'interface hub multimédia combinant lecture fluide et blocage propre des flux publicitaires et pop-ups.",
    "folder": "03_WEB_ET_JEUX",
    "jacket": "assets/project-jackets/jellystream-adblock-demo.webp"
  },
  {
    "id": "commitment-penalty-demo",
    "title": "PactPay — Engagement avec Pénalité",
    "tagline": "Système de discipline personnelle où chaque manquement à un engagement déclenche une pénalité.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Prototype",
    "isRunnable": true,
    "runnableUrl": "projects/commitment-penalty-demo/index.html",
    "githubUrl": "https://github.com/je-tu-il/Commitment_Penalty_Demo",
    "downloadUrl": "https://github.com/je-tu-il/Commitment_Penalty_Demo/archive/refs/heads/main.zip",
    "techStack": [
      "HTML5",
      "JavaScript",
      "Productivité",
      "Behavioral Design"
    ],
    "icon": "⚖️",
    "description": "Prototype d'application d'engagement financier et comportemental pour transformer une promesse quotidienne en contrat vérifiable.",
    "folder": "03_WEB_ET_JEUX",
    "jacket": "assets/project-jackets/commitment-penalty-demo.webp"
  },
  {
    "id": "vochlea-like-demo",
    "title": "Vochlea Like — Voix vers MIDI / Synthé",
    "tagline": "Conversion en direct du fredonnement microphone en notes MIDI et synthétiseur Web Audio.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Prototype",
    "isRunnable": true,
    "runnableUrl": "projects/vochlea-like-demo/index.html",
    "githubUrl": "https://github.com/je-tu-il/Vochlea_Like_Demo",
    "downloadUrl": "https://github.com/je-tu-il/Vochlea_Like_Demo/archive/refs/heads/main.zip",
    "techStack": [
      "Web Audio API",
      "Pitch Detection",
      "Synthé",
      "JavaScript"
    ],
    "icon": "🎹",
    "description": "Outil créatif captant la hauteur de la voix au micro pour piloter en temps réel un synthétiseur polyphonique dans le navigateur.",
    "folder": "03_WEB_ET_JEUX",
    "jacket": "assets/project-jackets/vochlea-like-demo.webp"
  },
  {
    "id": "strava-art-generator-demo",
    "title": "Strava Art — Générateur de Tracé GPS & GPX",
    "tagline": "Dessinez une forme ou un mot sur carte et exportez un fichier GPX prêt pour votre sortie.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Prototype",
    "isRunnable": true,
    "runnableUrl": "projects/strava-art-generator-demo/index.html",
    "githubUrl": "https://github.com/je-tu-il/Strava_Art_Generator_Demo",
    "downloadUrl": "https://github.com/je-tu-il/Strava_Art_Generator_Demo/archive/refs/heads/main.zip",
    "techStack": [
      "GPX",
      "Géolocalisation",
      "Canvas",
      "JavaScript"
    ],
    "icon": "🏃",
    "description": "Générateur de parcours GPS artistiques permettant de tracer des motifs vectoriels sur fond cartographique et d'exporter le GPX correspondant.",
    "folder": "03_WEB_ET_JEUX",
    "jacket": "assets/project-jackets/strava-art-generator-demo.webp"
  },
  {
    "id": "logo-gen-demo",
    "title": "LogoGen — Générateur de Logo Simple",
    "tagline": "Créateur instantané d'icônes et monogrammes vectoriels SVG prêts à exporter.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Prototype",
    "isRunnable": true,
    "runnableUrl": "projects/logo-gen-demo/index.html",
    "githubUrl": "https://github.com/je-tu-il/Logo_Gen_Demo",
    "downloadUrl": "https://github.com/je-tu-il/Logo_Gen_Demo/archive/refs/heads/main.zip",
    "techStack": [
      "SVG",
      "HTML5",
      "CSS3",
      "JavaScript"
    ],
    "icon": "🎨",
    "description": "Générateur léger de logos géométriques combinant formes, dégradés et initiales avec export direct.",
    "folder": "03_WEB_ET_JEUX",
    "jacket": "assets/project-jackets/logo-gen-demo.webp"
  },
  {
    "id": "lecture-rapide-demo",
    "title": "Lecture Rapide — RSVP",
    "tagline": "Lecteur haute vitesse (Rapid Serial Visual Presentation) avec point d'ancrage optique.",
    "category": "games",
    "categoryLabel": "Web, Jeux & Démos",
    "status": "Prototype",
    "isRunnable": true,
    "runnableUrl": "projects/lecture-rapide-demo/index.html",
    "githubUrl": "https://github.com/je-tu-il/Lecture_Rapide_Demo",
    "downloadUrl": "https://github.com/je-tu-il/Lecture_Rapide_Demo/archive/refs/heads/main.zip",
    "techStack": [
      "HTML5",
      "RSVP",
      "Typographie",
      "JavaScript"
    ],
    "icon": "⚡",
    "description": "Interface de lecture rapide affichant mot par mot à cadence réglable (WPM) pour doubler sa vitesse de lecture sans fatigue oculaire.",
    "folder": "03_WEB_ET_JEUX",
    "jacket": "assets/project-jackets/lecture-rapide-demo.webp"
  },
  {
    "id": "livecontainer",
    "title": "LiveContainer",
    "tagline": "Exécute des applications iOS (.ipa) sans installation ni limite de 3 apps sur iPhone.",
    "category": "mobile",
    "categoryLabel": "Applications Mobiles",
    "status": "Production",
    "isRunnable": false,
    "runnableUrl": "",
    "githubUrl": "https://github.com/je-tu-il/LiveContainer",
    "downloadUrl": "https://github.com/je-tu-il/LiveContainer/archive/refs/heads/main.zip",
    "techStack": [
      "Objective-C",
      "Swift",
      "iOS",
      "JIT / Sideloading"
    ],
    "icon": "📱",
    "description": "Conteneur iOS permettant de lancer plusieurs applications iOS non signées dans un seul bundle sans consommer les emplacements AltStore/SideStore.",
    "folder": "02_APPLICATIONS_MOBILES",
    "jacket": "assets/project-jackets/livecontainer.webp"
  }
];
