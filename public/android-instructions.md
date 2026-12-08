# Bible en Main sur Android

## Installer l’APK sur un Samsung

1. Ouvrez la page **Android** de Bible en Main sur le téléphone.
2. Touchez **Télécharger l’APK**, puis ouvrez `bible-en-main.apk` depuis **Mes fichiers → Téléchargements**.
3. Si Android le demande, autorisez temporairement l’installation depuis cette source.
4. Ouvrez Bible en Main et connectez-vous. La première ouverture nécessite internet.

Cet APK de développement est destiné à un test personnel. Il n’est pas signé pour Google Play.

## Alarme française avec le verset du jour

L’application programme des notifications datées avec le même verset français que l’accueil. Le titre est « Bible en Main — Verset du jour » et le canal Android est « Alarme d’étude et verset du jour ». Votre message personnalisé précède le verset.

Sur un Samsung récent :

1. Ouvrez **Paramètres → Applications → Bible en Main → Notifications** et autorisez les notifications. Vérifiez que le canal **Alarme d’étude et verset du jour** est sonore.
2. Ouvrez **Paramètres → Applications → Accès spécial → Alarmes et rappels → Bible en Main** et autorisez les alarmes exactes.
3. Ouvrez **Paramètres → Entretien de l’appareil et batterie → Batterie → Limites d’utilisation en arrière-plan → Applications jamais en veille** et ajoutez Bible en Main.
4. Dans **Mon compte → Alarme d’étude**, choisissez l’heure et le message, activez puis enregistrez l’alarme.
5. Touchez **Tester** et fermez immédiatement l’application. Une notification sonore française doit arriver cinq secondes plus tard.
6. Montez le volume des notifications et désactivez **Ne pas déranger** pendant le test.

Les menus et boutons appartenant au système Android suivent la langue du téléphone. Seul un test sur votre Samsung peut confirmer le son, l’heure exacte et le comportement application fermée.

## Leçons et chapitres bibliques sans internet ni application

- Dans **Leçons**, touchez **Préparer toutes les leçons hors ligne**, puis **Enregistrer toutes les leçons**. Le fichier HTML contient toutes les explications et questions.
- Dans une leçon, **Télécharger cette leçon** crée un fichier pour cette leçon seulement.
- Dans **Bible**, chargez un chapitre puis touchez **Télécharger ce chapitre hors ligne**.
- Ouvrez les fichiers HTML depuis **Mes fichiers → Téléchargements**. Ils fonctionnent sans Bible en Main et sans connexion.
- Une connexion est nécessaire pour préparer ou télécharger un fichier. Les réponses faites dans un fichier HTML ne sont pas synchronisées avec le compte.

## Créer soi-même l’APK avec Android Studio

1. Installez Node.js LTS, Git et Android Studio.
2. Récupérez le projet depuis GitHub, puis exécutez `npm install`.
3. Exécutez `npx cap sync android` puis `npx cap open android`. Pour un projet sans dossier Android, exécutez d’abord `npx cap add android`.
4. Dans Android Studio, choisissez **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. Cliquez sur **locate** pour trouver `app-debug.apk`.

L’application Android ouvre la version publiée de Bible en Main. La première ouverture, la connexion, les nouvelles données, les réponses, les notes et l’IA nécessitent internet. Les fichiers HTML téléchargés restent lisibles hors ligne sans l’application.
