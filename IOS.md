# Lingonect for iPhone

The iOS app is a [Capacitor](https://capacitorjs.com) wrapper around the *same*
web pages the website serves — exactly like the Android app. There is no
separate iOS codebase. `ios/App/App/public/` is a **copy** of the root `.html`
files, regenerated on every build.

Unlike Android, **iOS needs a Mac.** Xcode does not run anywhere else, there is
no CI path for it in this repo (`.github/workflows/` builds Android and the
workers only), and the Apple Developer Program costs $99/year rather than
Android's one-off $25. So every iPhone release is a manual job on one machine.

The Xcode project lives in `ios/` and **is committed**, the same way `android/`
is. It was not, for months, while `.gitignore` claimed otherwise; the project,
its signing configuration and `GoogleService-Info.plist` existed on exactly one
laptop. Keep it committed.

---

## The one rule that catches everyone

**The app does not load the website. It bundles a copy of it.**

`capacitor.config.json` sets `webDir: "www"` and deliberately has no
`server.url`, so the pages are baked into the `.ipa` at build time. A change
pushed to the website — even one live at www.lingonect.com — reaches the app
only after a rebuild *and* an App Store release.

That is what `npm run sync` is for, and why skipping it silently ships stale
content:

```
root *.html  →  scripts/copy-web.mjs  →  www/  →  cap sync  →  ios/App/App/public/
```

Both `www/` and `ios/App/App/public/` are gitignored and regenerated. Never
edit either by hand — your change will vanish on the next sync.

---

## Releasing, in order

### Step 1 — Sync the web app

```bash
npm install          # only needed after a fresh clone or a dependency change
npm run ios          # copy-web → cap sync → pod install → opens Xcode
```

`npm run ios` is the whole preflight. If you open Xcode any other way, run
`npm run sync` first or you will archive whatever `public/` last held.

`cap sync` shells out to CocoaPods, so `pod --version` must answer. Pod
versions are pinned by `ios/App/Podfile.lock`, which is committed on purpose.

### Step 2 — Bump the version and build number

App Store Connect rejects an upload whose build number it has seen before, so
this is mandatory, not housekeeping.

The values are **not literals** in `Info.plist` — it holds
`$(MARKETING_VERSION)` and `$(CURRENT_PROJECT_VERSION)`, which resolve from the
Xcode project's build settings. Two ways to change them:

*In Xcode:* click the blue **App** project row at the top of the navigator (the
row itself, not its disclosure triangle) → **App** under **TARGETS** →
**General** → **Identity** → the **Version** and **Build** fields.

*Or from the terminal, with Xcode closed* (it holds the project in memory and
will overwrite edits made behind its back):

```bash
grep -nE 'MARKETING_VERSION|CURRENT_PROJECT_VERSION' ios/App/App.xcodeproj/project.pbxproj
```

Each appears **four** times — Debug and Release for the **App** target, and
Debug and Release for the **ShareExtension** target. Change all four: App Store
Connect warns when an extension's version or build differs from its app's.
(In Xcode, set the same Version and Build on the ShareExtension target too.)

The rules:

- **Build** must increase for every upload, always.
- **Version** must increase if the current version is already live on the App
  Store. Bumping only the build number is not enough for a new release.

Commit the bump. `ios/` is tracked, so it belongs in the history.

### Step 3 — Archive

Set the destination to **Any iOS Device (arm64)**. Archive is greyed out while
a simulator is selected, which is the usual reason people think it is broken.

**Product → Archive**, then in the Organizer window that opens:
**Distribute App → App Store Connect → Upload**.

### Step 4 — What to test before you upload

Run it on a real device first (`▶` with your iPhone selected). The app is a
WebView, so a broken page is a broken app, and a review rejection costs days
where a rebuild costs minutes.

The two that get apps **rejected**:

- **Sign in with Apple** — Guideline 4.8 requires an equivalent
  privacy-preserving login option wherever a third-party one (Google) is
  offered. Both live on `login.html`.
- **Account deletion** — Guideline 5.1.1(v) requires deleting the account from
  *inside* the app, not via a support email. It is on `profile.html`.

The ones that merely embarrass you:

- **Google sign-in.** This broke once already, in a way no test caught: the
  code checked `window.Capacitor.Plugins.FirebaseAuthentication`, but Capacitor
  only populates `Capacitor.Plugins` for plugins whose JS wrapper was imported
  and called `registerPlugin()`. These pages load no bundled JS, so that object
  is permanently empty and sign-in failed with *"the FirebaseAuthentication
  plugin is not installed"* on every build for weeks. Calls now go through
  `Capacitor.nativePromise` instead — see `login.html` and `app-native.js`. If
  you ever see that message again, this is why.
- **The landing page animation**, which has been fixed more than once and is
  sensitive to browser chrome and safe-area insets.
- **The free tier**: signed out, the nav should show only About, Engines and
  Login.

---

## Building without a Mac (GitHub Actions)

`.github/workflows/ios.yml` does Steps 1–3 on GitHub's Mac machines and uploads
the build to TestFlight, so a release can be started from a phone or any
browser. It has two jobs:

- **Check build (unsigned)** runs on every push that touches the app. It needs
  no secrets and only proves the app still compiles.
- **Upload to TestFlight** runs only when you start it: GitHub → **Actions** →
  **iOS** → **Run workflow** (on `main`). Leave *Version* empty to keep the one
  in Xcode, or type a higher one (e.g. `1.4`) when the current version is
  already live on the App Store.

### One-time setup (works in Safari on an iPhone)

1. In [App Store Connect](https://appstoreconnect.apple.com) → **Users and
   Access** → **Integrations** → **App Store Connect API** → **Team Keys**,
   create a key with the **Admin** role (needed so the build can manage the
   distribution certificate and profiles). Note the **Key ID** and the
   **Issuer ID** shown above the list, and download the `.p8` file. Apple
   lets you download it only once.
2. On GitHub → the repository → **Settings** → **Secrets and variables** →
   **Actions** → **New repository secret**, add:
   - `ASC_KEY_ID`: the Key ID
   - `ASC_ISSUER_ID`: the Issuer ID
   - `ASC_KEY_P8`: the whole text of the `.p8` file, including the
     `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----` lines

### Build numbers

The workflow sets the build number to **100 + the workflow's run number**
(101, 102, …) on both the App and the ShareExtension targets, without
committing a change to `ios/`. Every upload therefore gets a higher build
number automatically. If you later upload from Xcode again, set a build number
above the last one the workflow used (shown in the run's summary).

After the upload, Apple processes the build for 10–30 minutes before it shows
up in TestFlight. Then install it from the TestFlight app on the iPhone, run
through Step 4, and submit it for review in App Store Connect as usual.

---

## Share to Lingonect

Highlight text in any app (Safari, Chrome, the Google app, Notes…), tap
**Share…** and pick **Lingonect**: the app opens on Engines with the text
already in the input box.

- `ios/App/ShareExtension/` is a Share Extension target with no UI. It reads
  the shared text and opens the app with an internal link,
  `com.lingonect.app://share?text=…&id=…` (that scheme is registered in
  `App/Info.plist`), then closes.
- The Capacitor App plugin delivers the link to the page, and `app-native.js`
  puts the text into `#inputText` on `engines.html`.
- Signing is automatic; the first build creates the
  `com.lingonect.app.ShareExtension` App ID under the same team.
- Lingonect may not appear in the share sheet's app row at first: tap
  **More** at the end of that row and switch it on / drag it up.

### Sharing a screenshot or photo

Share an image (a screenshot from its editor, or a photo from Photos) to
Lingonect and the text in it is read out and put in the input box, the same
as the image button on Engines.

- The extension shrinks the image to 2048 px, saves it as a JPEG in the App
  Group container `group.com.lingonect.app` under `shared-image/` (only the
  newest is kept), and opens `com.lingonect.app://share?image=<path>&id=…`.
- The App Group is declared in both `App/App.entitlements` and
  `ShareExtension/ShareExtension.entitlements`. With automatic signing Xcode
  registers it on the first build. If Xcode shows a red App Groups error under
  **Signing & Capabilities**, select each target, tick
  `group.com.lingonect.app` under App Groups (click ↻ if it isn't listed),
  and build again.
- Without the App Group the extension can't hand over the image and simply
  closes; text sharing keeps working.

What to test on a device: highlight a sentence in Safari → Share… →
Lingonect. Take a screenshot → tap its thumbnail → Share → Lingonect. Try
each once with the app closed and once with it open in the background.

---

## Firebase

`ios/App/App/GoogleService-Info.plist` is committed, matching
`android/app/google-services.json`. The identifiers in it are not secrets —
they ship inside every copy of the app and can be read out of any installation.
Access control is enforced by `firebase-rtdb-rules.json` and `firestore.rules`.

What must **never** be committed: `serviceAccount.json` (the Firebase Admin
private key — full database access, bypasses the rules entirely) and any
release signing material.

---

## Store payment rules

App Store Guideline 3.1.1 requires digital content to be sold through Apple's
own billing and rejects apps that merely *display* a Subscribe button or an
external pricing page. Lingonect's paid plan is web-only, so `app-native.js`
strips every subscription link inside the app and redirects away from
`subscription.html`. The website is untouched.

Google Play's Payments policy says the same thing, which is why the stripping
is not iOS-specific. Leave it in place unless someone has decided to implement
StoreKit.

---

## How the pieces fit together

```
root *.html, mobile.css, images     the single source of truth
  │
  ├─ GitHub Pages ──────────────►   www.lingonect.com (live immediately)
  │
  └─ scripts/copy-web.mjs
        │
        └─ www/  ──  npx cap sync  ──┬─► ios/App/App/public/      → Xcode  → App Store
                                     └─► android/…/assets/public/ → Gradle → Play Store
```

The website updates the moment you push. **The apps do not.** Each one needs a
rebuild and a store release, which is why web changes can sit unshipped in the
apps for weeks without anyone noticing.

Android setup, signing and Play Store steps live in `ANDROID.md`. Backup and
mirror arrangements live in `BACKUP.md`.
