import json
import os
import sys

sys.stdout.reconfigure(encoding='utf-8')

DB_PATH = r'E:\Reste\PROJET_PERSO\07_PORTFOLIO_ET_DOCS\projects_database.json'
with open(DB_PATH, 'r', encoding='utf-8') as f:
    projects = json.load(f)

# Complete audit dictionary for all 82 projects
# Criteria: Technique (30%), Scalabilité (25%), Sécurité (20%), Business (25%)
AUDIT_SCORES = {
    # 01_APPLICATIONS_DESKTOP
    "Clock-of-hour": {
        "technique": 45, "scalabilite": 35, "securite": 70, "business": 25,
        "improvements": [
            "Migrer de Tkinter vers PyQt6 ou Tauri pour une interface moderne avec accélération matérielle",
            "Implémenter un planificateur de tâches et synchronisation NTP avec gestion de fuseaux horaires",
            "Ajouter une suite de tests unitaires avec pytest pour la gestion des fuseaux et alarmes",
            "Créer un installateur MSIX / InnoSetup et pipeline CI GitHub Actions"
        ],
        "known_bugs": [
            "Absence totale de tests automatisés et de typage strict",
            "Blocage potentiel de la boucle principale de rendu lors des calculs d'alarmes",
            "Pas d'exécutable autonome portable ni de conteneur de build"
        ]
    },
    "Dual-Audio": {
        "technique": 62, "scalabilite": 50, "securite": 68, "business": 65,
        "improvements": [
            "Remplacer les appels innerHTML non aseptisés par du DOM dynamique ou framework typé (Tauri + React)",
            "Ajouter une couche d'abstraction multi-plateforme (CoreAudio macOS, ALSA/PulseAudio Linux) en plus de WASAPI",
            "Mettre en place des tests d'intégration avec mocks de flux audio WASAPI",
            "Intégrer la gestion des profils de mixage avec persistance SQLite et raccourcis clavier globaux"
        ],
        "known_bugs": [
            "Dépendance exclusive aux API natives Windows WASAPI via ctypes sans fallback",
            "Vulnérabilité potentielle XSS via innerHTML dans l'interface webview locale",
            "Latence variable lors du basculement à chaud de périphériques audio USB/Bluetooth"
        ]
    },
    "IpScanConnect": {
        "technique": 68, "scalabilite": 58, "securite": 60, "business": 55,
        "improvements": [
            "Sécuriser la manipulation des buffers mémoire en C/C++ pour éliminer tout risque de dépassement (buffer overflow)",
            "Migrer vers CMake moderne avec compilation multi-plateforme (Windows, Linux, macOS)",
            "Ajouter des tests unitaires réseau automatisés avec Google Test (gtest)",
            "Développer une API REST / CLI standardisée avec sortie JSON/CSV pour intégration SIEM / pentest"
        ],
        "known_bugs": [
            "Absence de vérification de taille stricte sur certains buffers de réponse socket",
            "Pas de suite de tests unitaires automatisée",
            "Mono-processus synchrone pouvant bloquer sur des sous-réseaux à forte latence"
        ]
    },
    "Launcher app": {
        "technique": 64, "scalabilite": 52, "securite": 48, "business": 62,
        "improvements": [
            "Éliminer impérativement les appels exec() et shell=True au profit de subprocess.Popen avec arguments sanitisés",
            "Implémenter un système d'indexation asynchrone des applications avec SQLite FTS5 pour recherche instantanée",
            "Ajouter une architecture de plugins sandboxed avec permissions explicites",
            "Écrire une couverture de tests avec pytest-qt pour valider les interactions de l'interface"
        ],
        "known_bugs": [
            "Risque critique d'injection de commandes via l'utilisation de shell=True et exec() sur des raccourcis non filtrés",
            "Ralentissement lors du scan initial de répertoires volumineux au démarrage",
            "Pas de CI/CD ni de signature numérique binaire"
        ]
    },
    "Mp3": {
        "technique": 48, "scalabilite": 40, "securite": 65, "business": 30,
        "improvements": [
            "Migrer vers une stack moderne (Tauri + SolidJS/React) avec lecture de métadonnées ID3 par bibliothèque Rust",
            "Supprimer innerHTML pour sécuriser l'affichage des titres de chansons contre les attaques XSS locales",
            "Ajouter un égaliseur audio 10 bandes via Web Audio API",
            "Créer un système de playlists persistantes au format M3U8 avec recherche textuelle instantanée"
        ],
        "known_bugs": [
            "Injection XSS possible via les tags ID3 malveillants rendus par innerHTML",
            "Gestion mémoire basique entraînant des fuites lors de la lecture continue de longues playlists",
            "Aucune suite de tests"
        ]
    },
    "MusicTinder": {
        "technique": 55, "scalabilite": 50, "securite": 68, "business": 75,
        "improvements": [
            "Migrer vers une application web/mobile React Native ou Next.js pour exploiter pleinement le potentiel B2C",
            "Implémenter le flux OAuth2 PKCE officiel Spotify avec rafraîchissement automatique des tokens",
            "Mettre en place un cache Redis pour les métadonnées et extraits audio 30s de Spotify",
            "Créer des tests d'intégration simulant les réponses de l'API Spotify avec WireMock"
        ],
        "known_bugs": [
            "Stockage local non chiffré des jetons d'accès API",
            "Absence de reprise sur erreur lors des dépassements de quotas d'appels Spotify (HTTP 429)",
            "Pas de suite de tests"
        ]
    },
    "ScanAll": {
        "technique": 72, "scalabilite": 65, "securite": 72, "business": 78,
        "improvements": [
            "Intégrer les bases de signatures YARA et l'API VirusTotal v3 avec mise en file d'attente Celery/Redis",
            "Sandboxer l'analyse statique des fichiers exécutables (PE/ELF) pour éviter toute exécution accidentelle",
            "Mettre en place une suite de tests unitaires couvrant les différents extracteurs de métadonnées et hachages",
            "Proposer un rapport d'audit exportable au format PDF/HTML conforme aux exigences ISO 27001"
        ],
        "known_bugs": [
            "Consommation mémoire élevée lors du scan récursif d'arborescences de plus de 50 000 fichiers",
            "Pas de conteneurisation Docker ni de pipeline CI automatisé",
            "Gestion basique des erreurs de permission d'accès fichier sous Windows"
        ]
    },
    "Song-of-my-Ram": {
        "technique": 66, "scalabilite": 48, "securite": 75, "business": 45,
        "improvements": [
            "Optimiser la boucle de capture psutil pour réduire l'empreinte CPU sous la barre des 0.5%",
            "Permettre l'exportation MIDI temps réel vers des DAW professionnels (Ableton, FL Studio) via port virtuel",
            "Refactoriser en TypeScript / Rust pour une intégration native comme widget de monitoring système",
            "Ajouter des tests unitaires automatisant la vérification de la génération d'ondes sonores"
        ],
        "known_bugs": [
            "Léger décalage audio (glitch) sous forte charge CPU (> 95%)",
            "Dépendance forte aux pilotes audio Windows DirectSound",
            "Pas de tests automatisés"
        ]
    },
    "SpyKlavier": {
        "technique": 10, "scalabilite": 10, "securite": 20, "business": 20,
        "improvements": [
            "Initialiser le dépôt avec un module de capture de frappes conforme aux standards d'audit d'accessibilité ou forensic",
            "Implémenter un chiffrement asymétrique RSA-4096 des logs avant écriture disque",
            "Ajouter un consentement explicite et bannière de conformité légale pour interdire l'usage malveillant",
            "Mettre en place une architecture modulaire avec tests unitaires pytest"
        ],
        "known_bugs": [
            "Projet vide sur le disque (0 fichier source, initialisation requise)",
            "Nécessite une implémentation complète from scratch"
        ]
    },
    "Torrent-Studio": {
        "technique": 68, "scalabilite": 62, "securite": 58, "business": 60,
        "improvements": [
            "Remplacer les assignations innerHTML par des composants React / Svelte avec assainissement DOMPurify",
            "Intégrer le transcodage vidéo à la volée via FFmpeg WebAssembly pour compatibilité universelle de codecs",
            "Ajouter un killswitch VPN automatique et détection de fuite DNS pour la confidentialité des pairs",
            "Écrire des tests de bout en bout simulant le téléchargement de métadonnées .torrent / magnet"
        ],
        "known_bugs": [
            "Vulnérabilité XSS potentielle lors du rendu des noms de fichiers torrent via innerHTML",
            "Blocage sur certains trackers HTTPS nécessitant SNI spécifique",
            "Pas de tests automatisés"
        ]
    },
    "UnfollowSpy": {
        "technique": 54, "scalabilite": 42, "securite": 60, "business": 78,
        "improvements": [
            "Remplacer le scraping Selenium fragile par l'analyse des archives RGPD de données Instagram (zéro risque de ban)",
            "Chiffrer les sessions et cookies utilisateurs avec SQLite chiffré (SQLCipher)",
            "Développer une interface web SaaS multi-utilisateurs avec authentification sécurisée",
            "Mettre en place une suite de tests unitaires simulant le parsing de profils sociaux"
        ],
        "known_bugs": [
            "Rupture fréquente du scraping lors des modifications de sélecteurs CSS par Meta",
            "Risque élevé de blocage temporaire ou définitif de compte par Instagram (checkpoint)",
            "Stockage des données de session en clair"
        ]
    },
    "Vlc-musique-controler": {
        "technique": 52, "scalabilite": 45, "securite": 65, "business": 35,
        "improvements": [
            "Migrer vers l'API HTTP officielle de VLC (vlc-http) au lieu de l'interface RC telnet obsolète",
            "Créer une Progressive Web App (PWA) mobile pour piloter VLC depuis smartphone sur le réseau WiFi local",
            "Ajouter une authentification par token et chiffrement TLS pour le contrôle à distance",
            "Écrire une suite de tests automatisés simulant les réponses du serveur VLC"
        ],
        "known_bugs": [
            "Déconnexions silencieuses du socket telnet lors de la mise en pause prolongée",
            "Pas d'authentification sur le port réseau local par défaut",
            "Pas de tests unitaires"
        ]
    },
    "YouDlp-Dashboard": {
        "technique": 74, "scalabilite": 65, "securite": 62, "business": 76,
        "improvements": [
            "Supprimer le jeton d'authentification détecté dans publish_release.ps1 et externaliser dans les secrets GitHub",
            "Sécuriser l'interface HTML en supprimant les innerHTML dans history.html au profit de textContent / DOMPurify",
            "Ajouter un orchestrateur de téléchargements avec reprise automatique sur coupure et gestion de bande passante",
            "Mettre en place des tests d'intégration mockant les retours yt-dlp"
        ],
        "known_bugs": [
            "Présence d'un résidu de token / mot de passe dans le script PowerShell de release",
            "Vulnérabilité XSS potentielle dans l'historique des téléchargements via innerHTML",
            "Pas de tests unitaires"
        ]
    },

    # 02_APPLICATIONS_MOBILES
    "BestCam": {
        "technique": 64, "scalabilite": 60, "securite": 78, "business": 70,
        "improvements": [
            "Adopter l'architecture SwiftUI moderne avec observation d'état `@Observable` (iOS 17+)",
            "Intégrer le format Apple ProRAW et l'enregistrement vidéo 10-bit HDR Dolby Vision",
            "Ajouter une couverture de tests unitaires XCTest pour la pipeline de capture AVFoundation",
            "Mettre en place une intégration continue fastlane pour les builds TestFlight automatisés"
        ],
        "known_bugs": [
            "Absence de tests unitaires automatisés",
            "Gestion perfectible de la surchauffe thermique en enregistrement 4K 60fps prolongé",
            "UI basée sur d'anciennes conventions UIKit"
        ]
    },
    "Champibad": {
        "technique": 76, "scalabilite": 74, "securite": 68, "business": 78,
        "improvements": [
            "Sécuriser impérativement la configuration Firebase en restreignant les clés API et les règles Firestore",
            "Ajouter une suite de tests unitaires Jest pour les calculs de scores, sets et classements de tournois",
            "Intégrer le mode hors-ligne avec synchronisation en tâche de fond via SQLite ou WatermelonDB",
            "Mettre en place une pipeline CI/CD GitHub Actions avec EAS Build pour iOS et Android"
        ],
        "known_bugs": [
            "Clé Firebase Web exposée dans le code sans règles de sécurité Firestore suffisamment verrouillées",
            "Absence de tests automatisés sur la logique critique d'attribution des points de tournoi",
            "Synchronisation temps réel sensible aux micro-coupures réseau en gymnase"
        ]
    },
    "Dump-phone": {
        "technique": 78, "scalabilite": 70, "securite": 82, "business": 80,
        "improvements": [
            "Écrire des tests de bout en bout simulant les transferts massifs de gros fichiers (vidéos 4K)",
            "Ajouter le chiffrement matériel des sauvegardes avec clés dérivées dans la Secure Enclave",
            "Développer un client récepteur multiplateforme (Windows/macOS/Linux) pour la réception des sauvegardes",
            "Intégrer un système de déduplication par hachage SHA-256 pour réduire le volume de sauvegarde"
        ],
        "known_bugs": [
            "Temps de sauvegarde élevé sur les terminaux disposant de plus de 128 Go de données sans déduplication",
            "Interruption possible lors du passage de l'application en arrière-plan sans tâche de background déclarée",
            "Nécessite plus de tests de charge"
        ]
    },
    "Guardian-Phone": {
        "technique": 72, "scalabilite": 62, "securite": 80, "business": 75,
        "improvements": [
            "Optimiser l'utilisation de CoreMotion pour réduire la consommation de batterie en veille prolongée",
            "Ajouter la notification push distante (APNs) vers un second appareil ou montre Apple Watch en cas d'intrusion",
            "Intégrer la capture automatique de photo caméra frontale lors d'une saisie de code erronée",
            "Augmenter la couverture de tests XCTest au-delà des 80% pour la machine d'état d'armement/alarme"
        ],
        "known_bugs": [
            "Faux positifs possibles lors de vibrations fortes à proximité sans déplacement réel",
            "Consommation batterie notable si le monitoring des accéléromètres reste actif toute la nuit",
            "Pas de dashboard cloud de consultation des alertes"
        ]
    },
    "Habit_Tracker": {
        "technique": 72, "scalabilite": 68, "securite": 78, "business": 76,
        "improvements": [
            "Mettre en place une suite de tests unitaires Jest / React Native Testing Library",
            "Ajouter une synchronisation cloud chiffrée de bout en bout (E2EE) avec backend Supabase ou Firebase",
            "Implémenter des widgets iOS/Android interactifs pour valider les habitudes depuis l'écran d'accueil",
            "Intégrer RevenueCat pour la gestion native des abonnements in-app (App Store & Google Play)"
        ],
        "known_bugs": [
            "Absence de tests unitaires",
            "Données limitées au terminal local sans option d'exportation/sauvegarde automatique",
            "Rappels de notifications parfois différés par le mode économie d'énergie d'Android"
        ]
    },
    "HideCam": {
        "technique": 75, "scalabilite": 65, "securite": 72, "business": 72,
        "improvements": [
            "Renforcer la couverture de tests XCTest sur les interruptions d'enregistrement (appels entrants, batterie faible)",
            "Ajouter un faux écran de calculatrice interactif pour verrouiller l'accès aux enregistrements secrets",
            "Implémenter le chiffrement direct des flux vidéo sur le disque via AES-256 GCM",
            "Mettre en place un pipeline CI fastlane avec signature automatique"
        ],
        "known_bugs": [
            "Risque de corruption du fichier vidéo MP4 si la batterie se vide complètement en cours d'enregistrement",
            "Légère baisse de framerate lors du passage automatique en mode basse consommation",
            "Besoin de tests d'endurance sur sessions d'enregistrement > 2 heures"
        ]
    },
    "NousDeux": {
        "technique": 85, "scalabilite": 82, "securite": 68, "business": 88,
        "improvements": [
            "Sécuriser immédiatement les clés Firebase exposées et auditer rigoureusement les règles de sécurité Firestore",
            "Éliminer les fragments HTML injectés par dangerouslySetInnerHTML dans les composants web associés",
            "Augmenter la couverture de tests Jest et ajouter des tests end-to-end avec Detox ou Maestro",
            "Intégrer les notifications interactives et la synchronisation hors-ligne avec WatermelonDB"
        ],
        "known_bugs": [
            "Clés d'API Firebase stockées en dur dans le code source",
            "Usage de dangerouslySetInnerHTML identifié dans certains modules de rendu web",
            "Lenteur de synchronisation du calendrier partagé lors des reconnexions après un mode avion"
        ]
    },
    "PassApp": {
        "technique": 86, "scalabilite": 78, "securite": 84, "business": 86,
        "improvements": [
            "Remplacer tous les appels `.unwrap()` dans le code Rust `lib.rs` par une gestion d'erreurs idiomatique avec `?` et `thiserror`",
            "Supprimer les innerHTML dans `content.js` et `popup.js` de l'extension associée au profit de textContent sécurisé",
            "Ajouter une suite de tests unitaires Rust (`cargo test`) et tests d'intégration pour le chiffrement Argon2id / XChaCha20",
            "Faire auditer la cryptographie par un tiers indépendant et préparer les builds multi-plateformes automatisés"
        ],
        "known_bugs": [
            "Présence de `.unwrap()` dans le backend Rust pouvant entraîner des panics inopinés en cas d'erreur E/S",
            "Failles potentielles XSS dans les scripts de l'extension navigateur via innerHTML",
            "Absence de tests de régression automatisés dans le pipeline"
        ]
    },
    "StarterPlayer": {
        "technique": 78, "scalabilite": 72, "securite": 82, "business": 74,
        "improvements": [
            "Écrire des tests de performance audio XCTest pour mesurer la latence du buffer et la gigue (jitter)",
            "Ajouter le support des formats audio sans perte haute résolution (FLAC, DSD, ALAC 24-bit 192kHz)",
            "Intégrer l'égaliseur paramétrique à 10 bandes avec rendu graphique interactif de la courbe de réponse",
            "Configurer un pipeline CI/CD GitHub Actions avec fastlane et distribution TestFlight"
        ],
        "known_bugs": [
            "Micro-coupures possibles lors de la lecture continue de fichiers audio sans compression très volumineux",
            "UI SwiftUI perfectible sur les écrans iPad en mode multitâche Stage Manager",
            "Besoin de tests de non-régression sur l'égaliseur"
        ]
    },

    # 03_WEB_ET_JEUX
    "Chess-tournaments": {
        "technique": 58, "scalabilite": 48, "securite": 62, "business": 65,
        "improvements": [
            "Remplacer le placeholder `apiKey: 'REMPLACE_MOI'` par une configuration d'environnement propre",
            "Refactoriser en TypeScript et éliminer l'usage de innerHTML pour l'affichage des appariements et résultats",
            "Ajouter la persistance des tournois avec base de données (Supabase / SQLite) au lieu du localStorage",
            "Écrire des tests unitaires validant l'algorithme d'appariement du système suisse selon les règles officielles FIDE"
        ],
        "known_bugs": [
            "Présence d'un placeholder de clé API non sécurisé dans le code source",
            "Vulnérabilité XSS potentielle lors de la saisie de noms de joueurs avec caractères spéciaux via innerHTML",
            "Gestion incomplète des cas d'égalité complexe (départage Buchholz / Sonneborn-Berger)"
        ]
    },
    "CvModule": {
        "technique": 74, "scalabilite": 68, "securite": 76, "business": 78,
        "improvements": [
            "Mettre en place une suite de tests unitaires Jest pour les calculs de mise en page et exports de données",
            "Migrer le moteur d'export PDF de html2canvas vers Puppeteer SSR ou react-pdf/renderer pour une fidélité vectorielle parfaite",
            "Ajouter une collection de templates professionnels conformes aux filtres ATS (Applicant Tracking Systems)",
            "Intégrer Stripe pour la monétisation des modèles premium et fonctionnalités d'export avancées"
        ],
        "known_bugs": [
            "Rendu PDF parfois flou ou coupé sur plusieurs pages avec la méthode d'export canvas actuelle",
            "Absence de tests automatisés",
            "Pas de validation stricte de schéma JSON sur l'importation de CV existants"
        ]
    },
    "DiceChess": {
        "technique": 72, "scalabilite": 62, "securite": 74, "business": 60,
        "improvements": [
            "Éliminer les innerHTML dans `counter.ts` et `main.ts` au profit de liaisons de données déclaratives React",
            "Implémenter un mode multijoueur en ligne avec WebSocket / Socket.io et lobbies privés",
            "Ajouter des tests unitaires Jest pour la validation des mouvements hybrides (échecs + tirage de dés)",
            "Déployer un bot IA basé sur Minimax avec pondération dynamique selon les tirages de dés"
        ],
        "known_bugs": [
            "Usage de innerHTML dans les fichiers de compteur et point d'entrée",
            "Parties limitées au jeu local au tour par tour sur le même écran",
            "Pas de tests unitaires"
        ]
    },
    "ExtremeChessMat": {
        "technique": 75, "scalabilite": 66, "securite": 75, "business": 68,
        "improvements": [
            "Déporter le moteur d'évaluation minimax dans un Web Worker dédié pour ne jamais bloquer l'UI à forte profondeur",
            "Supprimer innerHTML dans `app.js` pour sécuriser le tableau de bord de scores",
            "Ajouter une base de données d'exercices tactiques avec progression adaptative (système Elo d'énigmes)",
            "Augmenter la couverture de tests existante pour valider tous les cas limites de pat et mat étouffé"
        ],
        "known_bugs": [
            "Légère baisse de fluidité de l'animation lors des calculs à plus de 4 demi-coups de profondeur",
            "innerHTML utilisé pour le rendu des compteurs et statistiques de jeu",
            "Manque d'un pipeline CI/CD automatisé"
        ]
    },
    "Gens Mort": {
        "technique": 78, "scalabilite": 75, "securite": 78, "business": 64,
        "improvements": [
            "Mettre en place des tests d'intégration avec Playwright pour valider la carte interactive Leaflet et les filtres",
            "Optimiser la pagination et le lazy loading des milliers de fiches biographiques avec mise en cache CDN",
            "Ajouter un schéma de données structurées JSON-LD (Schema.org / Person) pour maximiser le référencement SEO",
            "Développer un module de contribution communautaire modérée avec authentification Auth.js"
        ],
        "known_bugs": [
            "Temps de chargement initial significatif lorsque tous les marqueurs de la carte sont initialisés",
            "Absence de tests unitaires et e2e",
            "Gestion des fuseaux horaires perfectible sur les dates historiques anciennes"
        ]
    },
    "GeoGallery": {
        "technique": 72, "scalabilite": 68, "securite": 80, "business": 72,
        "improvements": [
            "Ajouter des tests unitaires Jest pour le module d'extraction des métadonnées EXIF GPS",
            "Intégrer le regroupement intelligent de points (marker clustering) pour supporter des galeries de plus de 10 000 clichés",
            "Ajouter une option de suppression automatique des coordonnées GPS sensibles avant partage public (confidentialité)",
            "Mettre en place un stockage cloud S3/Cloudflare R2 avec redimensionnement automatique des images"
        ],
        "known_bugs": [
            "Ralentissement du navigateur lors de l'import simultané de plus de 200 photographies haute résolution",
            "Pas de tests automatisés",
            "Échec silencieux sur les images sans tags EXIF valides"
        ]
    },
    "HandTracking": {
        "technique": 74, "scalabilite": 62, "securite": 78, "business": 68,
        "improvements": [
            "Mettre à jour vers les derniers modèles MediaPipe Tasks Vision pour un gain de 30% en performance GPU",
            "Ajouter un module de reconnaissance de gestes personnalisés avec entraînement en direct (KNN / petit réseau de neurones)",
            "Créer des exemples d'intégration concrets (contrôle multimédia sans contact, signature aérienne)",
            "Écrire des tests automatisés simulant des flux vidéo synthétiques pour valider la stabilité du suivi"
        ],
        "known_bugs": [
            "Chute de framerate sur les configurations sans accélération matérielle WebGL active",
            "Décrochage du suivi lorsque la main sort brièvement du champ de la caméra ou sous faible éclairage",
            "Pas de suite de tests"
        ]
    },
    "Laps": {
        "technique": 62, "scalabilite": 58, "securite": 82, "business": 55,
        "improvements": [
            "Refactoriser en TypeScript avec architecture modulaire pour séparer la logique de chronométrage du rendu SVG",
            "Ajouter la connexion Bluetooth LE avec les capteurs cardiaques et de cadence (norme standard GATT)",
            "Implémenter l'export des données télémétriques aux formats GPX, FIT et CSV pour analyse externe",
            "Créer une suite de tests unitaires validant la précision des calculs de deltas temporels"
        ],
        "known_bugs": [
            "Légère dérive temporelle possible si le navigateur met l'onglet en sommeil prolongé en arrière-plan",
            "Absence de tests automatisés",
            "Pas de synchronisation cloud multi-appareils"
        ]
    },
    "MindSchem": {
        "technique": 76, "scalabilite": 70, "securite": 68, "business": 82,
        "improvements": [
            "Remplacer les assignations innerHTML dans `connections.js`, `context-menu.js` et `node-manager.js` par du DOM sécurisé",
            "Refactoriser la base de code en TypeScript strict pour fiabiliser la gestion des liens et hiérarchies de nœuds",
            "Ajouter la collaboration en temps réel multi-utilisateurs via WebRTC ou WebSocket avec synchronisation CRDT (Yjs)",
            "Créer une suite de tests unitaires et e2e avec Playwright pour valider la manipulation du canevas"
        ],
        "known_bugs": [
            "Multiples vulnérabilités XSS potentielles dans le rendu des textes de nœuds via innerHTML",
            "Ralentissement perceptible du drag-and-drop sur les cartes dépassant 500 nœuds interconnectés",
            "Pas de tests automatisés"
        ]
    },
    "MiniEscape": {
        "technique": 70, "scalabilite": 60, "securite": 72, "business": 65,
        "improvements": [
            "Éliminer innerHTML dans `admin.js` et `player.js` au profit d'un moteur de rendu sécurisé et typé",
            "Migrer la gestion d'état vers une machine à états finis formelle (XState) pour éviter les incohérences de scénario",
            "Ajouter un éditeur visuel de scénarios d'escape game permettant à des créateurs de concevoir leurs propres énigmes",
            "Mettre en place des tests automatisés vérifiant la résolubilité mathématique de chaque énigme"
        ],
        "known_bugs": [
            "Usage de innerHTML sur l'affichage des messages d'indices et entrées joueurs",
            "Possibilité de tricher en inspectant l'état des variables globales dans la console développeur",
            "Pas de tests automatisés"
        ]
    },
    "QR-Shroud": {
        "technique": 76, "scalabilite": 70, "securite": 74, "business": 75,
        "improvements": [
            "Sécuriser le rendu HTML en supprimant les innerHTML dans `app.js` et `reveal.html`",
            "Migrer l'algorithme de chiffrement vers AES-256-GCM avec dérivation de clé Argon2id côté WebAssembly",
            "Ajouter une couche de correction d'erreurs Reed-Solomon avancée pour préserver la lisibilité après compression d'image",
            "Écrire une suite de tests unitaires automatisant la vérification de cycle complet (chiffrement -> encodage -> décodage)"
        ],
        "known_bugs": [
            "Usage de innerHTML dans l'interface de révélation de données",
            "Perte d'informations stéganographiques si l'image générée subit une recompression JPEG agressive",
            "Pas de tests automatisés"
        ]
    },
    "QuizzyQuiz": {
        "technique": 78, "scalabilite": 74, "securite": 76, "business": 85,
        "improvements": [
            "Mettre en place une suite complète de tests unitaires et de charge avec k6 pour valider 1 000 joueurs simultanés",
            "Ajouter une architecture WebSocket scalable basée sur Redis Pub/Sub et Socket.io clusters",
            "Intégrer la génération automatique de quiz par IA à partir de documents PDF ou pages Wikipédia",
            "Créer un dashboard analytique pour les enseignants et formateurs avec export des résultats"
        ],
        "known_bugs": [
            "Absence de tests de montée en charge sur la couche WebSocket temps réel",
            "Reconnexion parfois instable lors des changements de réseau (WiFi vers 4G) côté joueur",
            "Pas de pipeline CI/CD automatisé"
        ]
    },
    "SitRun": {
        "technique": 68, "scalabilite": 58, "securite": 58, "business": 72,
        "improvements": [
            "Éliminer immédiatement les appels `exec()` dans `server.js` pour éradiquer tout risque d'exécution de commande arbitraire",
            "Supprimer innerHTML dans `app.js` et migrer vers un framework moderne sécurisé (React / Vue)",
            "Déporter l'analyse de posture entièrement côté client via MediaPipe Pose (zéro vidéo envoyée au serveur)",
            "Ajouter des tests unitaires simulant différentes postures et vérifiant le déclenchement des alertes"
        ],
        "known_bugs": [
            "Usage dangereux de child_process `exec()` dans le serveur backend Node.js",
            "Vulnérabilité XSS via innerHTML dans l'interface de statistiques",
            "Pas de suite de tests"
        ]
    },
    "TradingTraining": {
        "technique": 82, "scalabilite": 78, "securite": 80, "business": 86,
        "improvements": [
            "Ajouter une suite de tests unitaires Jest pour les calculs de PnL, marges, effets de levier et ordres stop-loss",
            "Intégrer les flux de cotation temps réel via WebSocket Binance / Kraken avec fallback sur données simulées",
            "Implémenter un moteur de backtesting d'algorithmes de trading en Python avec rapport de performance (Sharpe, Drawdown)",
            "Mettre en place une pipeline CI/CD GitHub Actions avec déploiement automatique sur Vercel"
        ],
        "known_bugs": [
            "Absence de tests automatisés sur la logique financière critique de liquidation et calcul de marge",
            "Légère désynchronisation de l'historique de chandeliers lors du changement rapide d'unités de temps",
            "Mode simulation nécessitant une séparation plus étanche avec les clés de production"
        ]
    },
    "YggDex": {
        "technique": 78, "scalabilite": 72, "securite": 68, "business": 72,
        "improvements": [
            "Sécuriser rigoureusement toutes les requêtes SQL SQLite avec des requêtes préparées paramétrées obligatoires",
            "Éliminer les assignations innerHTML dans `index.html` et `studio.html` pour bloquer les injections XSS de titres de torrents",
            "Migrer vers un moteur de recherche plein texte SQLite FTS5 avec compression des index pour réduire la taille de 1.2 Go",
            "Ajouter une suite de tests unitaires validant les requêtes complexes de tri et de filtrage"
        ],
        "known_bugs": [
            "Usage intensif de innerHTML lors de l'affichage de métadonnées non assainies provenant de l'index",
            "Requêtes SQL de recherche textuelle à auditer pour éliminer tout risque d'injection SQL",
            "Consommation disque importante (base SQLite de plus de 1.2 Go sans vacuum récent)"
        ]
    },
    "web-minesweeper-global": {
        "technique": 84, "scalabilite": 80, "securite": 78, "business": 76,
        "improvements": [
            "Sécuriser le composant graphique en éliminant `dangerouslySetInnerHTML` dans `chart.tsx`",
            "Augmenter la couverture de tests Jest et ajouter des tests de charge WebSocket avec Artillery ou k6",
            "Optimiser la virtualisation du canevas pour afficher plus de 100 000 cellules sans aucune saccade",
            "Implémenter un système d'authentification et de classement mondial anti-triche basé sur des preuves cryptographiques"
        ],
        "known_bugs": [
            "Présence de dangerouslySetInnerHTML dans les visualisations de graphiques",
            "Pics de latence réseau lors de la révélation simultanée de zones géantes (cascade de zéros)",
            "Protection anti-bot basée uniquement sur le client, contournable par script"
        ]
    },

    # 04_PROJETS_ENTREPRISE_ET_3D
    "ENTREPRISE": {
        "technique": 78, "scalabilite": 74, "securite": 56, "business": 88,
        "improvements": [
            "Supprimer immédiatement le mot de passe en clair `'@19283746'` présent dans `content.js` et refactoriser l'auth avec Argon2 / JWT",
            "Remplacer tous les innerHTML dans `main.js`, `admin.js` et `checkout.js` par un templating sécurisé",
            "Mettre en place une suite de tests d'intégration automatisés pour la gestion comptable et la facturation",
            "Conteneuriser l'ensemble de la stack (Next.js, Python, PostgreSQL) avec docker-compose"
        ],
        "known_bugs": [
            "Faille de sécurité critique : mot de passe hardcodé dans le code source client",
            "Multiples vecteurs d'injection XSS via innerHTML sur les vues d'administration et de commande",
            "Absence totale de tests automatisés pour un outil de gestion d'entreprise"
        ]
    },
    "FactureFast": {
        "technique": 90, "scalabilite": 88, "securite": 84, "business": 96,
        "improvements": [
            "Ajouter une suite complète de tests unitaires et e2e avec Jest et Playwright pour certifier la conformité XML Factur-X",
            "Interfacer l'application avec les protocoles PDP officiels (Peppol / AS4) en prévision de la réforme de septembre 2026",
            "Mettre en place une pipeline CI/CD GitHub Actions avec audit automatisé des vulnérabilités (Snyk / Dependabot)",
            "Finaliser l'intégration bancaire via Open Banking (DSP2) pour le rapprochement automatique des paiements"
        ],
        "known_bugs": [
            "Absence de tests automatisés sur la génération et validation du schéma XML EN 16931",
            "Gestion des avoirs partiels et acomptes en cours de stabilisation",
            "Pas de CI/CD automatisé dans le dépôt"
        ]
    },
    "HidePdf": {
        "technique": 84, "scalabilite": 80, "securite": 88, "business": 84,
        "improvements": [
            "Éliminer les appels d'évaluation dynamique dans les modules WebAssembly Tesseract OCR",
            "Augmenter la couverture de tests pour certifier la suppression physique irréversible des textes biffés (pas seulement un masque noir)",
            "Ajouter le support du traitement par lots (batch processing) de répertoires entiers de PDF",
            "Mettre en place une pipeline de build CI/CD automatisée avec tests de non-régression visuelle"
        ],
        "known_bugs": [
            "Avertissements d'exécution dynamique dans certains bundles WebAssembly tiers",
            "Consommation mémoire importante lors de l'OCR sur des documents PDF de plus de 100 pages",
            "Besoin de certification formelle d'effacement de données pour conformité secret défense"
        ]
    },
    "Ia_Argent": {
        "technique": 68, "scalabilite": 62, "securite": 74, "business": 82,
        "improvements": [
            "Écrire une suite de tests unitaires avec pytest pour valider les calculs financiers et l'agrégation de signaux",
            "Migrer de scripts d'exécution manuelle vers un pipeline de traitement planifié (Airflow ou Prefect) avec conteneur Docker",
            "Ajouter un système d'alerte multicanal (Telegram, Discord, Webhooks) lors de détections d'opportunités de marché",
            "Sécuriser la gestion des clés API de brokers avec trousseau système (keyring) ou .env.vault"
        ],
        "known_bugs": [
            "Absence de tests unitaires automatisés",
            "Scripts synchrones sensibles aux pannes et blocages de taux de requêtes (rate limiting)",
            "Pas de conteneurisation Docker"
        ]
    },
    "Ia_Local": {
        "technique": 88, "scalabilite": 82, "securite": 90, "business": 92,
        "improvements": [
            "Remplacer les assignations innerHTML dans `dashboard_presentation.html` et `server.py` par des composants sécurisés",
            "Créer un conteneur Dockerfile GPU multi-plateforme (CUDA, ROCm, Metal) pour simplifier le déploiement en entreprise",
            "Ajouter une suite de tests automatisés validant la précision des réponses RAG avec métriques Ragas",
            "Mettre en place un système d'authentification multi-utilisateurs avec gestion de quotas et historique cloisonné"
        ],
        "known_bugs": [
            "Usage de innerHTML dans l'interface web de dashboard",
            "Consommation VRAM importante lors du chargement simultané de modèles de vision et de texte",
            "Installation complexe nécessitant des runtimes C++ et drivers GPU spécifiques"
        ]
    },
    "Manipule": {
        "technique": 76, "scalabilite": 72, "securite": 78, "business": 75,
        "improvements": [
            "Encadrer strictement l'usage de dangerouslySetInnerHTML dans `page.tsx` avec assainissement DOMPurify",
            "Ajouter une suite de tests unitaires Jest pour les calculs de transformations géométriques 3D",
            "Intégrer l'export aux formats d'impression 3D standardisés (STEP, 3MF, OBJ, STL) avec contrôle de manifold",
            "Configurer une pipeline CI/CD GitHub Actions pour automatiser les tests et le déploiement Vercel"
        ],
        "known_bugs": [
            "Usage de dangerouslySetInnerHTML sans filtrage strict dans la page principale",
            "Ralentissement du canevas lors de l'application de filtres complexes sur des maillages denses",
            "Absence de tests automatisés"
        ]
    },
    "OptiContrat": {
        "technique": 62, "scalabilite": 50, "securite": 76, "business": 88,
        "improvements": [
            "Refactoriser le fichier HTML monolithique en une application modulaire moderne (Next.js / TypeScript)",
            "Supprimer innerHTML au profit de composants d'affichage typés pour éliminer tout risque XSS",
            "Intégrer une API d'extraction LLM locale pour analyser automatiquement les clauses contractuelles non standard",
            "Créer une suite de tests unitaires validant la conformité avec les conventions collectives nationales"
        ],
        "known_bugs": [
            "Architecture monolithique en fichier HTML unique rendant la maintenance complexe",
            "Usage de innerHTML pour l'affichage des clauses et grilles de cotisations",
            "Pas de tests automatisés"
        ]
    },
    "Pack-Conformit-2026": {
        "technique": 70, "scalabilite": 65, "securite": 72, "business": 89,
        "improvements": [
            "Éliminer les innerHTML dans `app.html`, `checklist-audit.html` et `emails-collecte.html`",
            "Regrouper les modules dans une Progressive Web App unifiée avec synchronisation cloud sécurisée",
            "Ajouter des tests automatisés vérifiant la conformité des modèles de mentions obligatoires avec la DGFiP",
            "Intégrer la génération automatique de dossiers d'audit exportables en PDF pour les experts-comptables"
        ],
        "known_bugs": [
            "Multiples vulnérabilités XSS via innerHTML dans les formulaires et listes de contrôle",
            "Dispersion des outils sur plusieurs fichiers HTML indépendants sans base de données commune",
            "Pas de tests unitaires"
        ]
    },
    "PixelThings": {
        "technique": 78, "scalabilite": 74, "securite": 80, "business": 76,
        "improvements": [
            "Mettre en place une suite de tests unitaires pour les algorithmes de voxelisation et d'optimisation de polygones",
            "Ajouter l'export d'animations d'armature (skeletal animation) vers les moteurs de jeu Unreal Engine et Unity",
            "Intégrer le partage communautaire de modèles 3D avec stockage cloud Cloudflare R2",
            "Mettre en place une pipeline CI GitHub Actions avec linter et tests automatisés"
        ],
        "known_bugs": [
            "Absence de tests automatisés",
            "Chute de framerate lors de l'édition de grilles voxels supérieures à 256x256x256",
            "Gestion des textures en atlas perfectible lors de l'export GLTF"
        ]
    },
    "Voxel3d": {
        "technique": 74, "scalabilite": 68, "securite": 58, "business": 80,
        "improvements": [
            "Éliminer immédiatement le mot de passe en clair `'admin3d2024'` présent dans `content.js`",
            "Remplacer les assignations innerHTML dans `main.js`, `admin.js` et `checkout.js` par du DOM sécurisé",
            "Ajouter une suite de tests unitaires validant le chargement des maillages 3D et le calcul de volume d'impression",
            "Refactoriser en TypeScript moderne avec build automatisé Vite"
        ],
        "known_bugs": [
            "Mot de passe administrateur hardcodé dans le code JavaScript client",
            "Vulnérabilités XSS potentielles dans les formulaires de commande et d'administration via innerHTML",
            "Pas de tests automatisés"
        ]
    },

    # 05_HARDWARE_IOT_ET_CALCULATRICES
    "CELESTE2TI": {
        "technique": 84, "scalabilite": 50, "securite": 80, "business": 45,
        "improvements": [
            "Éliminer `shell=True` dans `compiler.py` pour sécuriser les scripts d'assemblage et de build",
            "Documenter intégralement l'architecture de pagination mémoire eZ80 (swap de banques Flash vers RAM)",
            "Créer un banc de test automatisé sous émulateur CEmu pour valider la non-régression des niveaux",
            "Optimiser la compression des tilesets et musiques 8-bit pour libérer de la mémoire sur la calculatrice"
        ],
        "known_bugs": [
            "Usage de `shell=True` dans les scripts Python de compilation",
            "Micro-ralentissements sur les écrans contenant un nombre très élevé de particules actives simultanément",
            "Pas de tests automatisés en intégration continue"
        ]
    },
    "Lampadaire Benji": {
        "technique": 64, "scalabilite": 58, "securite": 70, "business": 60,
        "improvements": [
            "Ajouter le support du protocole Matter / HomeKit pour intégration native dans les écosystèmes domotiques majeurs",
            "Sécuriser la communication ESP32 avec chiffrement TLS et authentification par token WPA2/WPA3",
            "Ajouter des tests unitaires pour la machine d'état des animations lumineuses et de transition de couleur",
            "Documenter les tolérances d'impression 3D et créer une nomenclature complète des composants électroniques"
        ],
        "known_bugs": [
            "Contrôle HTTP non chiffré sur le réseau local",
            "Déconnexions WiFi sporadiques en cas d'affaiblissement du signal 2.4 GHz sans reconnexion automatique",
            "Pas de tests automatisés"
        ]
    },
    "LedCheat": {
        "technique": 70, "scalabilite": 55, "securite": 65, "business": 65,
        "improvements": [
            "Optimiser la boucle de capture d'écran Windows DirectX/Desktop Duplication pour descendre sous les 2ms de latence",
            "Remplacer la communication série synchrone par un protocole binaire asynchrone ultra-rapide avec CRC32",
            "Ajouter une suite de tests unitaires pour la calibration des coordonnées et des seuils de couleur",
            "Proposer une interface de configuration moderne en CustomTkinter ou PyQt"
        ],
        "known_bugs": [
            "Gigue de latence si le processeur est saturé par le jeu vidéo en premier plan",
            "Nécessite des privilèges administrateur pour certaines captures d'écran exclusives",
            "Pas de tests automatisés"
        ]
    },
    "LilyGo": {
        "technique": 86, "scalabilite": 75, "securite": 74, "business": 75,
        "improvements": [
            "Supprimer `shell=True` dans `patch.py` et nettoyer les mots de passe de test dans les exemples LVGL",
            "Chiffrer les échanges Bluetooth Low Energy (BLE) avec appairage sécurisé (Security Level 4)",
            "Augmenter la couverture de tests unitaires existante sur les pilotes de capteurs (accéléromètre, batterie)",
            "Mettre en place une compilation continue automatisée avec PlatformIO et GitHub Actions"
        ],
        "known_bugs": [
            "Présence de scripts de patch utilisant `shell=True`",
            "Mots de passe d'exemples non nettoyés dans les répertoires de démonstration",
            "Autonomie batterie perfectible lorsque le Bluetooth et le WiFi restent activés en continu"
        ]
    },
    "NumPlay_TI83PCE": {
        "technique": 82, "scalabilite": 52, "securite": 80, "business": 50,
        "improvements": [
            "Optimiser les routines de décodage audio et d'affichage vidéo DMA pour augmenter le framerate sur l'écran couleur",
            "Ajouter un convertisseur universel de médias (PC vers format TI) avec interface graphique conviviale",
            "Mettre en place des tests automatisés sous CEmu pour vérifier la stabilité sur toutes les versions d'OS TI",
            "Documenter les spécifications du format de conteneur propriétaire utilisé pour stocker les médias"
        ],
        "known_bugs": [
            "Risque de plantage (RAM Clear) lors du chargement de fichiers corrompus dépassant la mémoire allouée",
            "Absence de pipeline CI de compilation automatisée",
            "Non compatible avec les anciennes calculatrices TI-84 non-CE"
        ]
    },
    "WiiUsb": {
        "technique": 60, "scalabilite": 40, "securite": 70, "business": 35,
        "improvements": [
            "Auditer et documenter l'ensemble des patchs binaires et fichiers de configuration IOS",
            "Ajouter un script de vérification d'intégrité par hachage SHA-256 pour prévenir la corruption des partitions disques",
            "Créer un guide d'installation étape par étape automatisé sous forme de script multiplateforme",
            "Remplacer les outils obsolètes par des alternatives open source maintenues (wiimms-iso-tools)"
        ],
        "known_bugs": [
            "Incompatibilité avec certains disques durs externes USB 3.0 récents nécessitant trop de courant",
            "Pas de code source auditable (binaires et configurations)",
            "Risque de brick logiciel en cas de mauvaise manipulation des fichiers système Wii"
        ]
    },

    # 06_EXTENSIONS_ET_SCRIPTS
    "Audio3d": {
        "technique": 64, "scalabilite": 55, "securite": 78, "business": 55,
        "improvements": [
            "Supprimer innerHTML dans `Audio3d.html` au profit d'un composant de contrôle sécurisé",
            "Intégrer les filtres HRTF (Head-Related Transfer Function) complets pour un rendu binaural de précision professionnelle",
            "Ajouter le support de sources sonores multiples avec mixage spatial indépendant en 3D",
            "Écrire des tests unitaires validant les calculs de distance,缱atténuation et positionnement d'azimut"
        ],
        "known_bugs": [
            "Usage de innerHTML dans l'interface de contrôle",
            "Limité à une seule source sonore mono/stéréo à la fois",
            "Pas de tests automatisés"
        ]
    },
    "Bad": {
        "technique": 72, "scalabilite": 68, "securite": 60, "business": 68,
        "improvements": [
            "Éradiquer impérativement les appels `eval()` dans `guard-main.js` et `dashboard.html` pour bloquer les risques d'exécution de code",
            "Supprimer les innerHTML dans `content.js` au profit de méthodes DOM natives et sécurisées",
            "Migrer vers le Manifest V3 de Chrome avec service worker moderne et règles déclaratives de filtrage",
            "Augmenter la couverture de tests unitaires pour la détection heuristique des sites frauduleux"
        ],
        "known_bugs": [
            "Vulnérabilité de sécurité majeure : présence de plusieurs appels `eval()` dans les scripts de l'extension",
            "Usage de innerHTML dans les scripts de contenu injectés",
            "Compatibilité Manifest V2 nécessitant une migration complète vers Manifest V3"
        ]
    },
    "ConnexionBug": {
        "technique": 75, "scalabilite": 62, "securite": 75, "business": 74,
        "improvements": [
            "Ajouter des tests unitaires avec pytest pour valider les algorithmes de dégradation audio et de freeze vidéo",
            "Développer une interface utilisateur unifiée avec raccourcis clavier globaux pour activer les bugs instantanément",
            "Créer un driver virtuel audio/vidéo autonome pour s'affranchir de la dépendance à OBS Virtual Cam",
            "Mettre en place un installeur Windows automatisé en un clic avec InnoSetup"
        ],
        "known_bugs": [
            "Nécessite la configuration préalable manuelle d'un câble audio virtuel (VB-Audio) et d'OBS",
            "Absence de tests automatisés",
            "Pas de support pour macOS ni Linux"
        ]
    },
    "My extension": {
        "technique": 82, "scalabilite": 76, "securite": 64, "business": 78,
        "improvements": [
            "Sécuriser rigoureusement les parseurs de code en remplaçant les 68 occurrences de `exec()` par des analyseurs syntaxiques formels (Babel/Acorn)",
            "Migrer l'ensemble des modules vers TypeScript avec vérification stricte des types à la compilation",
            "Auditer et restreindre au strict minimum les permissions demandées dans `manifest.json`",
            "Augmenter la couverture de tests Jest et ajouter des tests d'intégration avec Puppeteer"
        ],
        "known_bugs": [
            "Multiples appels `exec()` dynamiques dans les modules de parsing pouvant présenter des risques de sécurité",
            "Permissions Chrome très larges pouvant éveiller les soupçons lors de la soumission sur le Chrome Web Store",
            "Consommation mémoire notable sur les pages web très lourdes avec des milliers de nœuds DOM"
        ]
    },
    "REA": {
        "technique": 84, "scalabilite": 76, "securite": 82, "business": 85,
        "improvements": [
            "Supprimer les innerHTML dans `index.html` pour sécuriser l'affichage des rapports d'audit de binaires",
            "Intégrer le support de décompilation multi-architectures (x86_64, ARM64, WebAssembly, Dalvik)",
            "Ajouter des tests de non-régression automatisés sur un corpus de binaires de référence",
            "Mettre en place une documentation d'API complète au format OpenAPI / Swagger pour le serveur MCP"
        ],
        "known_bugs": [
            "Usage de innerHTML dans l'interface de visualisation des résultats",
            "Temps d'analyse élevé sur les exécutables PE de plus de 50 Mo avec tables d'import massives",
            "Pas de CI/CD automatisé dans le dépôt"
        ]
    },
    "Steam": {
        "technique": 70, "scalabilite": 65, "securite": 72, "business": 75,
        "improvements": [
            "Supprimer innerHTML dans `app.js` au profit d'un rendu de tableau de bord sécurisé",
            "Implémenter un système de cache Redis avec gestion fine des quotas d'appels API Steam (rate limiting)",
            "Ajouter la notification instantanée par bot Telegram ou Discord lors d'opportunités d'arbitrage rentable",
            "Créer une suite de tests unitaires validant les calculs de marges après commission Steam de 15%"
        ],
        "known_bugs": [
            "Usage de innerHTML dans l'interface de suivi des prix",
            "Sensible aux blocages temporaires d'IP par Steam (HTTP 429) en cas de scans trop rapprochés",
            "Absence de tests automatisés"
        ]
    },
    "Sync": {
        "technique": 88, "scalabilite": 86, "securite": 78, "business": 85,
        "improvements": [
            "Nettoyer impérativement les clés d'API et mots de passe de test détectés dans les fichiers Go et de documentation",
            "Supprimer les appels `exec()` dans `ObsidianReader.tsx` et `obsidianParser.ts` au profit d'un parseur Markdown sécurisé",
            "Ajouter des tests de charge et de résilience aux coupures réseau brutales sur les transferts de gros volumes",
            "Mettre en place une pipeline CI/CD GitHub Actions avec compilation multi-plateforme Go (Windows, macOS, Linux)"
        ],
        "known_bugs": [
            "Présence de clés API et mots de passe de test dans le code Go",
            "Usage de `exec()` dans les parseurs Obsidian côté TypeScript",
            "Gestion délicate des conflits de fusion sur les fichiers binaires volumineux"
        ]
    },
    "Zwift": {
        "technique": 80, "scalabilite": 74, "securite": 68, "business": 72,
        "improvements": [
            "Remplacer les requêtes SQL avec concaténation dans `zwift_offline.py` par des requêtes préparées avec paramètres liés",
            "Nettoyer les mots de passe et credentials en clair dans `get_game_info.py`, `get_profile.py` et `upload_activity.py`",
            "Ajouter une suite de tests unitaires simulant la réception de paquets télémétriques Protobuf",
            "Créer un installeur portable tout-en-un avec Docker ou exécutable compilé Nuitka/PyInstaller"
        ],
        "known_bugs": [
            "Vulnérabilité d'injection SQL potentielle dans les statistiques d'activité SQLite",
            "Présence de mots de passe de session en clair dans les scripts Python d'extraction",
            "Absence de tests automatisés"
        ]
    },

    # 07_PORTFOLIO_ET_DOCS
    "Checklist": {
        "technique": 55, "scalabilite": 50, "securite": 85, "business": 60,
        "improvements": [
            "Convertir la documentation Markdown en un outil web interactif auditable avec persistance d'états d'avancement",
            "Ajouter des vérificateurs automatiques de conformité CI (linters, validateurs de licences, audits de sécurité)",
            "Intégrer les standards internationaux de livraison logicielle (OWASP ASVS, ISO/IEC 25010)",
            "Mettre en place une génération automatique de documentation avec MkDocs ou Docusaurus"
        ],
        "known_bugs": [
            "Format statique Markdown sans interactivité ni validation automatisée de conformité",
            "Pas de synchronisation avec les pipelines CI/CD des projets réels"
        ]
    },
    "Design": {
        "technique": 58, "scalabilite": 50, "securite": 85, "business": 62,
        "improvements": [
            "Générer un Design System complet exportable au format Figma et tokens CSS/Tailwind réutilisables",
            "Automatiser l'optimisation des assets vectoriels (SVGO) et raster (WebP/AVIF) via script de build",
            "Créer une bibliothèque de composants UI React/Tailwind basée sur la charte graphique établie",
            "Documenter les règles d'accessibilité WCAG 2.1 niveau AA (contrastes, tailles de police, focus visibles)"
        ],
        "known_bugs": [
            "Fichiers sources lourds (fichiers Illustrator .ai, images non optimisées)",
            "Pas de tokens de design synchronisés avec les projets web"
        ]
    },
    "Prompting": {
        "technique": 65, "scalabilite": 58, "securite": 78, "business": 72,
        "improvements": [
            "Refactoriser en une application Next.js / TypeScript avec banc de test comparatif multi-modèles (Claude, GPT, Mistral)",
            "Ajouter un système de versioning et d'évaluation automatisée de la qualité des réponses (Few-shot, Chain-of-Thought)",
            "Intégrer un proxy d'appel LLM avec masquage automatique des données confidentielles (PII anonymizer)",
            "Créer une suite de tests unitaires validant la substitution des variables dans les templates de prompts"
        ],
        "known_bugs": [
            "Fichier HTML monolithique sans persistance cloud des historiques de prompts",
            "Pas de tests automatisés",
            "Clés API saisies côté client non chiffrées en mémoire"
        ]
    },
    "_AI_Obsidian_Vault": {
        "technique": 70, "scalabilite": 65, "securite": 90, "business": 75,
        "improvements": [
            "Développer un script de validation automatique de l'intégrité des liens internes bidirectionnels (wikilinks)",
            "Mettre en place une pipeline de publication automatique vers un site de documentation web (Obsidian Publish / Quartz)",
            "Intégrer une recherche vectorielle locale (embeddings Ollama / LanceDB) sur l'ensemble des 110 fiches de notes",
            "Structurer les métadonnées YAML frontmatter avec un linter de schéma strict pour faciliter l'indexation"
        ],
        "known_bugs": [
            "Quelques liens orphelins pointant vers des fiches non encore créées",
            "Absence d'automatisation de publication web publique",
            "Pas de pipeline de tests d'intégrité des liens"
        ]
    },
    "je-tu-il.github.io": {
        "technique": 75, "scalabilite": 78, "securite": 70, "business": 78,
        "improvements": [
            "Supprimer immédiatement le mot de passe résiduel `'@19283746'` présent dans le bundle compilé",
            "Éliminer les assignations innerHTML et `dangerouslySetInnerHTML` dans les composants du portfolio",
            "Mettre en place des tests end-to-end avec Playwright pour valider tous les filtres, modales et liens du site",
            "Optimiser le score Google Lighthouse pour atteindre 100/100 en Performance, SEO et Accessibilité"
        ],
        "known_bugs": [
            "Présence d'un mot de passe dans un fichier bundle JavaScript de production",
            "Multiples usages de innerHTML et dangerouslySetInnerHTML dans l'affichage dynamique",
            "Absence de tests automatisés dans le dépôt"
        ]
    },

    # 08_ARCHIVES_ET_DIVERS
    "Etu": {
        "technique": 52, "scalabilite": 45, "securite": 75, "business": 55,
        "improvements": [
            "Migrer vers une application moderne React Native / Next.js avec base de données Supabase",
            "Ajouter la synchronisation automatique des emplois du temps au format iCal / Google Calendar",
            "Implémenter un algorithme de répétition espacée (SM-2) pour les flashcards de révision",
            "Mettre en place une suite de tests unitaires pour le calcul des moyennes et crédits ECTS"
        ],
        "known_bugs": [
            "Script Python d'extraction basique sans interface utilisateur conviviale",
            "Pas de persistance en base de données relationnelle",
            "Absence de tests automatisés"
        ]
    },
    "Fav": {
        "technique": 70, "scalabilite": 65, "securite": 75, "business": 65,
        "improvements": [
            "Refactoriser en TypeScript et éliminer l'usage de innerHTML dans l'interface de tri des signets",
            "Ajouter un vérificateur de liens morts multithreadé asynchrone avec gestion des redirections 301/302",
            "Intégrer la capture automatique de captures d'écran et d'archives Wayback Machine pour chaque favori",
            "Écrire des tests unitaires automatisant la vérification du parseur de fichiers HTML Netscape"
        ],
        "known_bugs": [
            "Usage de innerHTML dans les visualisations de signets",
            "Ralentissement possible sur des fichiers d'export de favoris dépassant 10 000 entrées",
            "Pas de tests automatisés"
        ]
    },
    "GestFav": {
        "technique": 68, "scalabilite": 60, "securite": 72, "business": 66,
        "improvements": [
            "Supprimer innerHTML dans `popup.js` au profit d'une manipulation de nœuds DOM sécurisée",
            "Migrer vers le Manifest V3 avec synchronisation cloud chiffrée de bout en bout",
            "Ajouter la détection automatique et la fusion de doublons de favoris",
            "Mettre en place des tests d'intégration avec Puppeteer simulant les interactions du navigateur"
        ],
        "known_bugs": [
            "Usage de innerHTML dans la popup de l'extension",
            "Pas de tests unitaires",
            "Compatibilité limitée au navigateur Chrome"
        ]
    },
    "Leclerc": {
        "technique": 62, "scalabilite": 50, "securite": 75, "business": 76,
        "improvements": [
            "Supprimer innerHTML dans `Leclerc_Comparatif.html` pour sécuriser l'affichage des produits comparés",
            "Ajouter une extension de navigateur permettant d'importer le panier directement depuis le site Leclerc Drive",
            "Intégrer la comparaison avec d'autres enseignes de grande distribution (Carrefour, Auchan, Intermarché)",
            "Écrire des tests unitaires validant les calculs de prix au litre et au kilogramme"
        ],
        "known_bugs": [
            "Usage de innerHTML dans la page de comparaison",
            "Fragile aux évolutions de structure des pages produits du Drive",
            "Pas de tests automatisés"
        ]
    },
    "MAJ C4": {
        "technique": 50, "scalabilite": 40, "securite": 85, "business": 45,
        "improvements": [
            "Automatiser la vérification de conformité des fichiers de mise à jour par script de contrôle MD5/SHA256",
            "Créer un outil graphique de préparation de clé USB formatée FAT32 avec allocation de clusters optimale",
            "Documenter les codes d'erreurs courants lors de l'installation sur le système télématique SMEG+",
            "Consigner l'historique des versions de firmwares et cartographies dans un tableau structuré"
        ],
        "known_bugs": [
            "Documentation statique sans automatisation logicielle",
            "Procédure manuelle sensible aux erreurs de manipulation de clé USB"
        ]
    },
    "Minecraft": {
        "technique": 10, "scalabilite": 10, "securite": 20, "business": 20,
        "improvements": [
            "Initialiser le dépôt avec un serveur Paper/Spigot optimisé sous conteneur Docker avec healthcheck",
            "Configurer des scripts de sauvegarde automatique chiffrée vers stockage S3 / Cloudflare R2",
            "Ajouter un plugin de gestion économique ou de minijeux avec persistance PostgreSQL",
            "Mettre en place une pipeline CI/CD automatisant la compilation des plugins Maven/Gradle"
        ],
        "known_bugs": [
            "Projet vide sur le disque (0 fichier source, initialisation requise)",
            "Aucun fichier ni serveur configuré"
        ]
    },
    "Montage": {
        "technique": 64, "scalabilite": 60, "securite": 62, "business": 70,
        "improvements": [
            "Éliminer impérativement `shell=True` dans `ffmpeg-bridge.py` pour éliminer tout risque d'injection de commandes",
            "Supprimer innerHTML dans `ffmpeg-studio.html` au profit d'un composant d'interface sécurisé",
            "Ajouter une file d'attente de traitement par lots avec suivi d'avancement en pourcentage temps réel",
            "Écrire des tests unitaires vérifiant la validité des paramètres de compression FFmpeg (h264, hevc, av1)"
        ],
        "known_bugs": [
            "Usage de `shell=True` dans les scripts de pont FFmpeg",
            "Vulnérabilité XSS via innerHTML dans l'interface de contrôle web",
            "Absence de reprise sur coupure en cours d'encodage vidéo"
        ]
    },
    "Objectif_10K": {
        "technique": 55, "scalabilite": 55, "securite": 90, "business": 85,
        "improvements": [
            "Transformer la feuille de route statique en tableau de bord interactif avec suivi des métriques SaaS réelles (MRR, Churn, LTV, CAC)",
            "Intégrer les webhooks Stripe pour synchroniser automatiquement les revenus réels encaissés",
            "Créer des alertes d'objectifs hebdomadaires et mensuels par email ou webhook Discord",
            "Documenter les stratégies de prospection et de distribution pour chaque projet du portfolio"
        ],
        "known_bugs": [
            "Document stratégique Markdown sans connexion aux API financières réelles",
            "Pas d'automatisation logicielle"
        ]
    },
    "Racc": {
        "technique": 66, "scalabilite": 55, "securite": 70, "business": 65,
        "improvements": [
            "Migrer les scripts vers AutoHotkey v2 moderne pour bénéficier d'une syntaxe plus rigoureuse et typée",
            "Créer une interface de configuration graphique permettant de réassigner les raccourcis sans éditer le code",
            "Ajouter un système de profils contextuels activant les raccourcis selon l'application active au premier plan",
            "Écrire des tests automatisés vérifiant la non-collision des combinaisons de touches globales"
        ],
        "known_bugs": [
            "Scripts rédigés en AutoHotkey v1 déprécié",
            "Collisions possibles avec des raccourcis système Windows natifs ou de logiciels tiers",
            "Pas de tests automatisés"
        ]
    },
    "Reseau_Social": {
        "technique": 68, "scalabilite": 52, "securite": 68, "business": 65,
        "improvements": [
            "Supprimer innerHTML dans `pulse_r_seau_social_gamifi.html` pour bloquer les injections XSS de publications",
            "Connecter le prototype front-end à un backend réel (Next.js / PostgreSQL / Prisma) avec authentification",
            "Ajouter la modération automatique de contenu par IA (détection de haine, spam, images inappropriées)",
            "Mettre en place une suite de tests unitaires et e2e avec Playwright pour valider le fil d'actualités"
        ],
        "known_bugs": [
            "Vulnérabilité XSS directe par l'injection de publications via innerHTML sans assainissement",
            "Prototype purement visuel sans stockage persistant en base de données",
            "Absence totale de tests"
        ]
    },
    "Secure": {
        "technique": 50, "scalabilite": 40, "securite": 75, "business": 45,
        "improvements": [
            "Faire évoluer le script d'une page vers un outil CLI complet avec dérivation de clé Argon2id et chiffrement AES-256-GCM",
            "Ajouter la signature numérique des fichiers avec clé Ed25519 pour garantir l'authenticité et l'intégrité",
            "Créer une suite de tests unitaires avec pytest validant les vecteurs de test officiels NIST",
            "Développer une interface graphique minimaliste ou une intégration au menu contextuel de l'explorateur Windows"
        ],
        "known_bugs": [
            "Script minimaliste sans gestion robuste des fichiers volumineux (> 2 Go en streaming de blocs)",
            "Absence de tests unitaires automatisés",
            "Gestion sommaire des clés de chiffrement en mémoire"
        ]
    },
    "Tesla": {
        "technique": 58, "scalabilite": 50, "securite": 70, "business": 70,
        "improvements": [
            "Mettre à jour vers le protocole officiel Tesla Fleet API avec authentification par paire de clés cryptographiques ECDSA",
            "Sécuriser le stockage des tokens d'accès dans le trousseau de clés Windows / macOS (keyring)",
            "Ajouter la programmation intelligente de recharge basée sur les tarifs heures creuses / électricité dynamique (Tempo)",
            "Écrire des tests unitaires mockant les retours télémétriques de l'API Tesla"
        ],
        "known_bugs": [
            "Utilisation d'anciennes méthodes d'authentification Tesla dépréciées par le constructeur",
            "Stockage potentiel des jetons en clair dans des fichiers locaux",
            "Pas de tests automatisés"
        ]
    },
    "Urbex": {
        "technique": 10, "scalabilite": 10, "securite": 20, "business": 20,
        "improvements": [
            "Initialiser le projet avec une application mobile/web React Native avec cartographie hors-ligne (Mapbox Offline)",
            "Implémenter un chiffrement strict de bout en bout des coordonnées GPS des spots pour préserver les lieux du vandalisme",
            "Ajouter un système de réputation et de parrainage pour n'ouvrir l'accès qu'aux explorateurs certifiés",
            "Mettre en place une suite de tests unitaires et e2e pour la gestion des fiches de spots et photographies"
        ],
        "known_bugs": [
            "Projet vide sur le disque (0 fichier source, initialisation requise)",
            "Aucune ligne de code présente"
        ]
    },
    "Velomoov": {
        "technique": 66, "scalabilite": 62, "securite": 80, "business": 69,
        "improvements": [
            "Ajouter une suite de tests unitaires avec pytest pour valider les modèles de prédiction de vélos disponibles",
            "Migrer l'ingestion de données vers un flux streaming Kafka ou Redis Stream pour un traitement en temps réel sans latence",
            "Développer une API REST FastAPI documentée avec OpenAPI pour revendre les données prédictives à des opérateurs",
            "Conteneuriser la pipeline de traitement des données géographiques avec Docker"
        ],
        "known_bugs": [
            "Absence de tests automatisés sur les scripts de calcul de disponibilité",
            "Scripts de traitement par lots nécessitant une exécution manuelle ou cron basique",
            "Pas de conteneurisation Docker"
        ]
    },
    "macos drive": {
        "technique": 65, "scalabilite": 35, "securite": 70, "business": 30,
        "improvements": [
            "Documenter intégralement les tables SSDT/DSDT personnalisées et les kexts OpenCore utilisés",
            "Mettre en place un script de vérification d'intégrité et de compatibilité avec OpenCore Validator (ocvalidate)",
            "Nettoyer les fichiers de cache et binaires temporaires pour réduire l'empreinte disque de 875 Mo",
            "Consigner les étapes de mise à jour pour les versions majeures de macOS (Sonoma, Sequoia)"
        ],
        "known_bugs": [
            "Configuration Hackintosh hautement spécifique à une combinaison unique carte mère / processeur",
            "Risque d'incompatibilité majeure à chaque mise à jour système Apple",
            "Projet non commercialisable en raison du CLUF Apple"
        ]
    }
}

print(f"Audit rules defined for {len(AUDIT_SCORES)} projects.")

# Check projects in database
updated_db = []
for p in projects:
    pid = p['id']
    if pid in AUDIT_SCORES:
        scores = AUDIT_SCORES[pid]
        t = scores['technique']
        sc = scores['scalabilite']
        sec = scores['securite']
        b = scores['business']
        # Global score weighted: 30% Tech, 25% Scalability, 20% Security, 25% Business
        g = round(t * 0.30 + sc * 0.25 + sec * 0.20 + b * 0.25)
        
        p['score_technique'] = t
        p['score_scalabilite'] = sc
        p['score_securite'] = sec
        p['score_business'] = b
        p['score_global'] = g
        p['sales_index'] = g  # Update sales_index to match real audited score!
        
        p['improvements'] = scores['improvements']
        p['known_bugs'] = scores['known_bugs']
    else:
        print(f"Warning: Project {pid} not found in audit rules!")
    updated_db.append(p)

# Also check if Minecraft is in database, if not, add it
existing_ids = set(p['id'] for p in updated_db)
if 'Minecraft' not in existing_ids:
    scores = AUDIT_SCORES['Minecraft']
    t = scores['technique']
    sc = scores['scalabilite']
    sec = scores['securite']
    b = scores['business']
    g = round(t * 0.30 + sc * 0.25 + sec * 0.20 + b * 0.25)
    
    minecraft_project = {
        "id": "Minecraft",
        "name": "Minecraft — Serveur & Modding Archive",
        "category": "Jeux, Émulation & Rétro",
        "tagline": "Dossier d'archive et configuration de serveur / modding Minecraft privé.",
        "description": "Dossier d'archive destiné à l'hébergement et au déploiement d'un serveur Minecraft moddé privé. Actuellement non initialisé sur le disque, en attente de déploiement de scripts de gestion de conteneurs Docker et de plugins Spigot/Paper.",
        "objectives": "Fournir un environnement de jeu multijoueur fluide, persistant et sécurisé avec sauvegardes automatiques.",
        "benefits": "Sauvegardes automatiques programmées, plugins personnalisés, configuration réseau optimisée.",
        "scalability": "Projet non initialisé sur le disque.",
        "score_technique": t,
        "score_scalabilite": sc,
        "score_securite": sec,
        "score_business": b,
        "score_global": g,
        "sales_index": g,
        "sales_analysis": "Projet d'infrastructure de loisir et d'archive personnelle, faible potentiel commercial direct en l'état sans réseau public de serveurs monétisés.",
        "improvements": scores['improvements'],
        "known_bugs": scores['known_bugs'],
        "install_process": "# 1. Déployer un serveur PaperMC sous Docker\ndocker run -d -p 25565:25565 -e EULA=TRUE -e VERSION=1.20.4 itzg/minecraft-server",
        "tech_stack": ["Java", "Docker", "PaperMC", "Spigot"],
        "status": "Archivé / En attente",
        "category_folder": "08_ARCHIVES_ET_DIVERS",
        "business_icp": "Communauté de joueurs, serveurs privés entre amis.",
        "business_model": "Serveur communautaire / Dons.",
        "business_pricing": "Gratuit / Financement participatif",
        "business_acquisition": "Bouche-à-oreille communautaire",
        "business_potential_revenue": "0 € - 500 € / an"
    }
    updated_db.append(minecraft_project)
    print("Added Minecraft project to database.")

# Standardize categories for projects 59 to 81 that had raw folder names
cat_map = {
    '01_APPLICATIONS_DESKTOP': 'Outils & Productivité',
    '02_APPLICATIONS_MOBILES': 'Mobile iOS & Android',
    '03_WEB_ET_JEUX': 'Web, SaaS & Finance',
    '04_PROJETS_ENTREPRISE_ET_3D': 'SaaS & Facturation',
    '05_HARDWARE_IOT_ET_CALCULATRICES': 'IoT, Hardware & Électronique',
    '06_EXTENSIONS_ET_SCRIPTS': 'Outils & Productivité',
    '07_PORTFOLIO_ET_DOCS': 'Outils & Productivité',
    '08_ARCHIVES_ET_DIVERS': 'Data, Juridique & Marchés'
}

for p in updated_db:
    if p['category'] in cat_map:
        # specific remapping for specialized projects
        if p['id'] in ('Torrent-Studio', 'Vlc-musique-controler', 'YouDlp-Dashboard', 'Dual-Audio', 'Mp3', 'Song-of-my-Ram', 'Audio3d', 'Montage', 'Tesla'):
            p['category'] = 'Audio, Vidéo & Médias'
        elif p['id'] in ('IpScanConnect', 'UnfollowSpy', 'ScanAll', 'SpyKlavier', 'HidePdf', 'Secure', 'Fav', 'GestFav', 'Bad', 'My extension', 'PassApp'):
            p['category'] = 'Cybersécurité & Audit'
        elif p['id'] in ('DiceChess', 'ExtremeChessMat', 'CELESTE2TI', 'NumPlay_TI83PCE', 'WiiUsb', 'Zwift', 'Steam', 'MiniEscape', 'Design', 'Minecraft'):
            p['category'] = 'Jeux, Émulation & Rétro'
        elif p['id'] in ('LilyGo', 'LedCheat', 'Lampadaire Benji', 'MAJ C4', 'REA'):
            p['category'] = 'IoT, Hardware & Électronique'
        elif p['id'] in ('FactureFast', 'Pack-Conformit-2026', 'ENTREPRISE', 'Objectif_10K'):
            p['category'] = 'SaaS & Facturation'
        elif p['id'] in ('OptiContrat', 'Velomoov', 'Etu', 'Leclerc'):
            p['category'] = 'Data, Juridique & Marchés'
        elif p['id'] in ('BestCam', 'Champibad', 'Dump-phone', 'Guardian-Phone', 'Habit_Tracker', 'HideCam', 'NousDeux', 'StarterPlayer'):
            p['category'] = 'Mobile iOS & Android'
        else:
            p['category'] = cat_map[p['category']]

# Save updated database
with open(DB_PATH, 'w', encoding='utf-8') as f:
    json.dump(updated_db, f, indent=2, ensure_ascii=False)

# Also save a copy at root e:\Reste\PROJET_PERSO\projects_database.json for safety
root_db_path = r'E:\Reste\PROJET_PERSO\projects_database.json'
with open(root_db_path, 'w', encoding='utf-8') as f:
    json.dump(updated_db, f, indent=2, ensure_ascii=False)

print(f"Successfully updated {len(updated_db)} projects in:")
print(f"1. {DB_PATH}")
print(f"2. {root_db_path}")

# Stats
scores = [p['score_global'] for p in updated_db]
avg_score = round(sum(scores) / len(scores), 1)
print(f"Average global score: {avg_score} / 100")
print(f"Highest score: {max(scores)} ({[p['id'] for p in updated_db if p['score_global'] == max(scores)]})")
print(f"Lowest score: {min(scores)} ({[p['id'] for p in updated_db if p['score_global'] == min(scores)]})")
