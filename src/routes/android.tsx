import { createFileRoute, Link } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/android")({
  head: () => pageMeta("Android — Bible en Main", "Instructions Android Studio pour créer le fichier APK de Bible en Main et limites du mode hors ligne."),
  component: AndroidInstructions,
});

function AndroidInstructions() {
  const { lang } = useLang();
  const fr = lang === "fr";
  return <main className="mx-auto max-w-xl px-6 py-10 text-ink">
    <Link to="/" className="font-serif text-2xl text-ribbon">Bible en Main</Link>
    <h1 className="mt-8 font-serif text-3xl">{fr ? "Installer sur Android" : "Install on Android"}</h1>
    <section className="mt-6 rounded-xl border border-ribbon/30 bg-card p-5 text-sm leading-7">
      <h2 className="font-serif text-xl">{fr ? "APK prêt à installer" : "Ready-to-install APK"}</h2>
      <p className="mt-2">{fr ? "Sur votre Samsung, téléchargez l’APK, ouvrez-le depuis Téléchargements et autorisez l’installation depuis cette source si Android le demande." : "On your Samsung, download the APK, open it from Downloads and allow installation from this source if Android asks."}</p>
      <Button asChild className="mt-4 w-full"><a href="/downloads/bible-en-main.apk" download="bible-en-main.apk"><Download />{fr ? "Télécharger l’APK" : "Download the APK"}</a></Button>
      <p className="mt-3 text-xs text-clay">{fr ? "Cette version de développement est signée pour un test personnel, pas pour Google Play." : "This development build is signed for personal testing, not for Google Play."}</p>
    </section>
    <section className="mt-8 border-t border-border pt-6 text-sm leading-7">
      <h2 className="font-serif text-xl">{fr ? "Réglages Samsung pour l’alarme" : "Samsung alarm settings"}</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5">
        <li>{fr ? "Paramètres → Applications → Bible en Main → Notifications : autorisez-les et vérifiez que « Alarme d’étude et verset du jour » est sonore." : "Settings → Apps → Bible en Main → Notifications: allow them and make sure “Alarme d’étude et verset du jour” has sound."}</li>
        <li>{fr ? "Paramètres → Applications → Accès spécial → Alarmes et rappels → Bible en Main : autorisez les alarmes exactes." : "Settings → Apps → Special app access → Alarms & reminders → Bible en Main: allow exact alarms."}</li>
        <li>{fr ? "Paramètres → Entretien de l’appareil et batterie → Batterie → Limites d’utilisation en arrière-plan → Applications jamais en veille : ajoutez Bible en Main." : "Settings → Battery and device care → Battery → Background usage limits → Never sleeping apps: add Bible en Main."}</li>
        <li>{fr ? "Dans Mon compte → Alarme d’étude, enregistrez puis touchez Tester. Fermez immédiatement l’application : la notification française doit arriver cinq secondes plus tard. Coupez Ne pas déranger et montez le volume des notifications." : "Under My account → Study alarm, save then tap Test. Close the app immediately: the French notification should arrive five seconds later. Turn off Do Not Disturb and raise notification volume."}</li>
      </ol>
      <p className="mt-3 text-xs text-clay">{fr ? "Le titre, le message et le verset sont en français. Les boutons et menus du système Android suivent la langue du téléphone." : "The title, message and verse are French. Android’s own buttons and menus follow the phone’s language."}</p>
    </section>
    <section className="mt-8 border-t border-border pt-6 text-sm leading-7">
      <h2 className="font-serif text-xl">{fr ? "Fichiers hors ligne sans l’application" : "Offline files without the app"}</h2>
      <p className="mt-2">{fr ? "Dans Leçons, préparez puis enregistrez toutes les leçons. Dans Bible, ouvrez un chapitre puis téléchargez-le. Retrouvez ces fichiers HTML dans l’application Mes fichiers → Téléchargements : ils s’ouvrent sans internet." : "In Lessons, prepare then save all lessons. In Bible, open a chapter then download it. Find these HTML files under My Files → Downloads: they open without internet."}</p>
    </section>
    <details className="mt-10 border-t border-border pt-6 text-sm leading-7"><summary className="cursor-pointer font-serif text-xl">{fr ? "Créer vous-même l’APK avec Android Studio" : "Build the APK yourself with Android Studio"}</summary>
    <ol className="mt-8 space-y-8 text-sm leading-7">
      <li><h2 className="font-serif text-xl">1. {fr ? "Préparer l’ordinateur" : "Prepare your computer"}</h2><p>{fr ? "Installez Node.js LTS, Git et Android Studio sur Windows, Mac ou Linux." : "Install Node.js LTS, Git and Android Studio on Windows, Mac or Linux."}</p><div className="flex flex-wrap gap-5 text-ribbon underline"><a href="https://nodejs.org">Node.js</a><a href="https://git-scm.com">Git</a><a href="https://developer.android.com/studio">Android Studio</a></div></li>
      <li><h2 className="font-serif text-xl">2. {fr ? "Récupérer le projet" : "Get the project"}</h2><p>{fr ? "Dans Lovable, connectez GitHub et récupérez le dépôt sur votre ordinateur. Dans le dossier du projet, ouvrez un terminal et exécutez :" : "In Lovable, connect GitHub and download the repository to your computer. Open a terminal in the project folder and run:"}</p><pre className="overflow-x-auto rounded-md bg-card p-4 text-foreground">npm install</pre></li>
      <li><h2 className="font-serif text-xl">3. {fr ? "Ouvrir le projet Android" : "Open the Android project"}</h2><pre className="overflow-x-auto rounded-md bg-card p-4 text-foreground">{"npx cap add android\nnpx cap sync android\nnpx cap open android"}</pre><p>{fr ? "Si le dossier android existe déjà, passez la première commande." : "If the android folder already exists, skip the first command."}</p></li>
      <li><h2 className="font-serif text-xl">4. {fr ? "Créer le fichier APK" : "Create the APK"}</h2><p>{fr ? "Dans Android Studio, ouvrez Build → Build Bundle(s) / APK(s) → Build APK(s). Cliquez sur locate et copiez app-debug.apk sur votre téléphone. Autorisez l’installation depuis cette source lorsque le téléphone le demande." : "In Android Studio, open Build → Build Bundle(s) / APK(s) → Build APK(s). Click locate and copy app-debug.apk to your phone. Allow installation from this source when prompted."}</p></li>
    </ol>
    <section className="mt-10 border-t border-border pt-6 text-sm leading-7"><h2 className="font-serif text-xl">{fr ? "Connexion et mode hors ligne" : "Connection and offline mode"}</h2><p className="mt-3">{fr ? "L’application Android ouvre la version publiée. La première ouverture et la connexion au compte nécessitent internet. Les contenus publics et les versets déjà consultés peuvent être conservés sur l’appareil ; les nouveaux versets, l’IA, les réponses, les notes et les pages privées nécessitent une connexion." : "The Android app opens the published version. First launch and account sign-in require internet. Public material and previously viewed verses may be saved on the device; new verses, AI, answers, notes and private pages require a connection."}</p><p className="mt-3">{fr ? "Le fonctionnement hors ligne complet des leçons après connexion doit encore être vérifié sur le téléphone. Ce fichier APK ne contient pas une Bible complète ni toutes les leçons préchargées." : "Offline lesson access after sign-in still needs testing on your phone. This APK does not bundle a complete Bible or preload all lessons."}</p><p className="mt-3">{fr ? "Les mises à jour publiées sont accessibles avec internet sans recréer l’APK. Pour l’icône Android : res → New → Image Asset dans Android Studio." : "Published updates are available online without rebuilding the APK. For the Android icon: res → New → Image Asset in Android Studio."}</p></section>
    <section className="mt-10 border-t border-border pt-6 text-sm leading-7"><h2 className="font-serif text-xl">{fr ? "Alarme lorsque l’application est fermée" : "Alarm while the app is closed"}</h2><p className="mt-3">{fr ? "Créez un nouvel APK avec cette version du projet : le plugin de notifications ajoute lui-même l’autorisation d’alarme exacte au projet Android. Sur le téléphone, ouvrez Mon compte → Alarme d’étude, choisissez l’heure et le message, puis autorisez les notifications et les alarmes exactes. Le bouton Tester envoie une notification cinq secondes plus tard. Une simple publication web ne suffit pas pour ajouter l’alarme native." : "Build a new APK with this version of the project: the notification plugin adds the exact-alarm permission to the Android project itself. On the phone, open My account → Study alarm, choose the time and message, then allow notifications and exact alarms. The Test button sends a notification five seconds later. Publishing the website alone does not add the native alarm."}</p></section>
    <Button asChild variant="outline" className="mt-6"><a href="/android-instructions.md" download><Download />{fr ? "Télécharger les instructions" : "Download instructions"}</a></Button>
    </details>
  </main>;
}