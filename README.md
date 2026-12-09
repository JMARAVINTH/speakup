# SpeakUp – Spoken English Coach (website + Android app)

A personal app for improving spoken English: AI conversation practice with live corrections,
interview preparation based on your own experience, pronunciation drills for Tamil speakers,
vocabulary flashcards, quizzes and tests, email/WhatsApp/SMS writing, reminders, and a full
history of your progress.

**One codebase, two apps, one account:**

| | Website | Android APK |
|---|---|---|
| Sign in | Google ("Continue with Google") | Google (Android account picker) |
| Your data | Cloud Firestore under your Google account | the same data, synced |
| AI | Gemini via Firebase AI Logic (free tier) | the same AI |
| Works offline | yes (syncs later) | yes (syncs later) |
| Voice input / read-aloud | Chrome/Edge speech | Android speech recognition + voices |
| Reminders | Google Calendar + in-app banner | phone notifications + Google Calendar |

Everything uses free tiers: Firebase Spark plan (no card), GitHub free account.

---

## Part 1 – Firebase setup (one time, about 15 minutes)

Open https://console.firebase.google.com and sign in with the Gmail account you'll use in the app.

1. **Create the project.** Click **Create a project** and name it `speakup`. Turn Google Analytics
   off (not needed), then click **Create project**. It stays on the free **Spark** plan.

2. **Turn on Google sign-in.** Go to **Build → Authentication → Get started → Sign-in method → Google →
   Enable**, choose your support email, and click **Save**.
   Then open **Authentication → Settings → Authorized domains → Add domain** and add
   `YOUR-GITHUB-USERNAME.github.io` (you'll know this after Part 2, step 1).

3. **Create the database.** Go to **Build → Firestore Database → Create database**.
   Choose location `asia-south1 (Mumbai)` and start in **production mode**.
   Open the **Rules** tab, replace everything with the contents of `firestore.rules`
   from this project, and click **Publish**.
   (The rules mean only you can read and write your own data.)

4. **Turn on the AI.** Go to **AI Services → AI Logic → Get started** and choose the
   **Gemini Developer API** (the no-cost option). Follow the steps to the end.
   Then go to **Build → App Check → APIs** (or the **Apps/APIs** tab), find **Firebase AI Logic**,
   and set it to **Unenforced**. If it stays enforced, AI requests from the app are blocked.

5. **Add the website config.** Go to **Project settings (gear icon) → General → Your apps →** click
   the **Web** icon `</>`, name it `SpeakUp web`, and click **Register app**.
   Copy the values shown in `const firebaseConfig = { ... }` into
   **`www/firebase-config.js`**, replacing the placeholder values.

6. **Add the Android app.** On the same page click **Add app → Android**:
   - Package name: `com.speakup.englishcoach`
   - App nickname: `SpeakUp Android`
   - **Debug signing certificate SHA-1:**
     ```
     03:A2:FB:E4:73:82:F0:45:97:19:27:49:28:C8:64:04:C4:2C:BB:5F
     ```
   - Click **Register app**, then **download `google-services.json`**. You'll put it in the
     `android/app/` folder in Part 2.
   - Optional, for extra reliability: under the Android app click **Add fingerprint** and also add the SHA-256:
     `17:47:39:90:DC:B0:45:5A:5E:7B:80:42:18:65:3E:A9:E8:D2:2E:2C:8E:53:1A:80:04:20:70:6F:ED:B1:88:DB`

   > Do step 2 (enable Google sign-in) **before** downloading `google-services.json`. If you did it
   > the other way round, download the file again.

---

## Part 2 – Build the APK and the website on GitHub (free, nothing to install)

1. Create a free account at https://github.com. Your website will be at
   `https://YOUR-USERNAME.github.io/speakup/`, so go back and do the authorized-domain part of Part 1, step 2.
2. Click **New repository**, name it `speakup`, and choose **Public**
   (free accounts only get GitHub Pages websites on public repositories. Your personal data is
   never in the repository; it lives in your Firebase database).
3. Click **uploading an existing file**. Unzip `speakup-android-source.zip`, open the
   `speakup-android` folder, and drag **everything inside it** into the page, including the
   hidden `.github` folder (on macOS press Cmd+Shift+. to see hidden files). Click **Commit changes**.
   > If the `.github` folder won't upload: use **Add file → Create new file**, name it
   > `.github/workflows/build-apk.yml`, paste in that file's contents, and commit.
4. Add your Firebase files:
   - Open `www/firebase-config.js` → pencil icon ✏️ → paste your config (Part 1, step 5) → **Commit changes**.
   - Open the `android/app` folder → **Add file → Upload files** → `google-services.json` → **Commit changes**.
5. Go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
6. Open the **Actions** tab. **Build APK and website** runs after every commit; if it's idle, click **Run workflow**.
   It takes about 5–8 minutes. When both jobs are green:
   - **Website:** `https://YOUR-USERNAME.github.io/speakup/`. On your phone you can also use
     Chrome's menu → **Add to Home screen**.
   - **APK:** go to **Releases** on the repository page → **SpeakUp-English-Coach.apk**.
     Download it on your phone, open it, allow installing from your browser, and install.
     If Play Protect warns you (because the app isn't from the Play Store), tap **More details → Install anyway**.

Every change you commit builds a new APK and updates the website automatically. Installing a newer
APK over the old one keeps your data, and your data is in the cloud anyway.

---

## First use

1. Tap **Continue with Google** and pick your Gmail account. Use the same account on the
   website and on the phone, and your data stays in sync.
2. **My profile**: fill in your role, years of experience, tech stack, projects, achievements and
   target companies. Interview questions and model answers are built from these details.
3. **My profile → AI model → Save & test AI** should show "✓ AI connected".
4. **Reminders** (Android): add your times and tap **Turn on phone reminders**. Allow notifications.
5. The first time you tap the red mic, allow microphone access.

## Troubleshooting

| Problem | Fix |
|---|---|
| Website: "This website address is not authorised" | Add `YOUR-USERNAME.github.io` under Authentication → Settings → Authorized domains |
| Android: "Google sign-in is not set up" / error 10 | Check the SHA-1 in Firebase (Part 1, step 6), download `google-services.json` again, upload it, and let the APK rebuild |
| AI: "App Check is blocking AI" | Firebase → App Check → APIs → Firebase AI Logic → **Unenforced** |
| AI: "No Gemini model available" | In the app, open My profile → AI model and enter a current free Flash model name listed in Firebase AI Logic |
| AI: "busy" | The free tier has per-minute limits. Wait a minute |
| Mic does nothing (website) | Use Chrome or Edge. Safari and Firefox don't support speech input |
| Build fails: google-services.json missing | Upload it to `android/app/` (Part 2, step 4) |

---

## Build on your own computer (optional)

Requirements: Node.js 24+, JDK 21, Android Studio with Android SDK 37.

```bash
npm install
npm run build:web     # bundle www/ (website)
npm run serve         # try the website at http://localhost:8080 (localhost is authorised by default)
npm run sync          # copy www/ into the Android project
npm run open          # Android Studio → Build ▸ Build APK(s)
npm run build:apk     # or build from the command line → android/app/build/outputs/apk/debug/
```

## Project structure

```
www/index.html               The whole app UI + logic (shared by website and Android)
www/firebase-config.js       ← your Firebase web config goes here
src/platform.js              Google sign-in, Firestore sync, Gemini AI (bundled to www/platform.js)
src-native/native.js         Android-only: speech recognition, text-to-speech, notifications, back button
scripts/build-web.mjs        Bundles platform.js and copies runtime/fonts into www/
firestore.rules              Database security rules (paste into Firebase console)
capacitor.config.json        App id com.speakup.englishcoach, plugin settings
android/                     Native Android project (Gradle), icons, permissions
android/app/speakup.keystore Signing key (fixed, so the SHA-1 in Firebase stays valid)
android/app/google-services.json  ← your Firebase Android config goes here
.github/workflows/           Cloud build: APK → Releases, website → GitHub Pages
```

Libraries used: Capacitor 9, Firebase JS SDK 12 (Auth, Firestore, AI Logic),
`@capacitor-firebase/authentication` (native Google sign-in), `@capacitor/local-notifications`,
`@capacitor/app`, `@capacitor-community/speech-recognition`, `@capacitor-community/text-to-speech`.

**Customize content:** near the top of the `<script>` in `www/index.html` are the
scenarios (`SCN`), drills (`DRILL`), phrasebook (`PHRASES`), grammar questions (`GQ`),
vocabulary (`VOC`) and message templates (`TPL`).

## Security notes

- The Firebase web config is meant to be public. Your data is protected by `firestore.rules`
  (each Google account can access only its own `data/users/{uid}` documents).
- `android/app/speakup.keystore` (password `speakup-2026`) signs your personal APK, so the
  SHA-1 never changes between builds. It's fine for a personal app that isn't on the Play Store.
  If you ever publish to the Play Store, create a new private release key and keep it out of the repository.
- With App Check unenforced, someone who copies your web config could use your free AI quota.
  On the Spark plan this can't cost money; the worst case is hitting the free daily limit.
