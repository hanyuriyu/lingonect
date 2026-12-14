# App Store listing: version 1.3

Everything to paste into App Store Connect for the first release since 1.2
(build 4, submitted 22 Sep 2026). The Xcode project is already bumped to
**version 1.3, build 5** for both the App and ShareExtension targets.

Screenshots are in `screenshots/`. To redo them after the UI changes, see
`tools/` (instructions at the bottom).

---

## 1. Create the new version

App Store Connect → Lingonect → the blue **+** next to "iOS App" → `1.3`.
The new version starts with 1.2's text and screenshots. Change each field
below.

## 2. Screenshots

| Slot in App Store Connect | Files | Size |
|---|---|---|
| iPhone with Dynamic Island (medium display) | `screenshots/iphone-1206x2622/` (try first), else `iphone-1179x2556/` | 1206 × 2622 / 1179 × 2556 |
| Other iPhone slots, if asked | `iphone-1290x2796/`, `iphone-1242x2688/`, `iphone-6.9/` (1320 × 2868) | as named |
| iPad 13" display | `screenshots/ipad-13/01…06.png` | 2064 × 2752 |

Upload them in filename order. The first three are what people see in search
results:

1. **One best translation**: Translate + Triangulate summary
2. **Every major engine, side by side**: per-engine results, Closest badges
3. **Go deep on any word**: Contextualize ("Fernweh")
4. **Write it right**: Correct, with explanations
5. **Speak, snap or share**: mic / camera / image tools, Japanese reading aid
6. **Flashcards that teach**: card back with all three examples

Delete the old screenshots first (they still show the 1.0 layout). The other
iPhone slots take Apple's scaled-down copy of the largest set, so they need
nothing. If a slot refuses 1320 × 2868, note the size it asks for and re-run
the tools with that viewport.

## 3. Promotional text (170 max). You can change it without a review.

```
Experience language and culture with like-minded multilinguals. Test how AI models handle your languages, dig into any word, and learn with flashcards.
```

## 4. Subtitle (30 max). Under App Information, needs a new version.

```
Compare AI. Love languages.
```

## 5. Keywords (100 max, no spaces)

```
translator,dictionary,flashcards,vocabulary,grammar,idioms,japanese,arabic,spanish,german,chinese
```

There are no brand names on purpose: Apple rejects keywords that use other
companies' trademarks (DeepL, ChatGPT, …). Words already in the app name or
subtitle are indexed anyway, so they are left out here.

## 6. Description

```
Lingonect is where like-minded multilinguals experience language and culture together, and enjoy testing and learning with many different AI models. It's free. See how different AI models and engines handle the same word, phrase or idiom, compare their answers, and talk about them with other multilinguals.

ONE BEST TRANSLATION
Turn on Triangulate and Lingonect compares every engine's translation and condenses them into one recommended version. It also explains where the engines differ, such as a literal calque versus a natural idiom or a formal versus a casual tone, and shows which engines came closest.

EVERY MAJOR ENGINE IN ONE PLACE
Large language models such as Claude, OpenAI, Gemini, Mistral, DeepSeek, Qwen, Kimi, Grok and Perplexity sit next to dedicated translation engines like DeepL, Google Translate, Microsoft, Amazon, Baidu, Papago and Yandex. Regional specialists cover Arabic, Indian, Chinese, Korean and Russian. Rate each output and help everyone see which engine is best for each language pair.

MORE THAN TRANSLATION
• Translate, Transcreate, Localize to a length, or Culturalize for another culture
• Analyze: meaning, syntax, grammar and style, explained in your language
• Correct: a corrected version of your writing, with every fix explained
• Contextualize: a deep-dive entry for any word or fixed expression, with definitions, literal breakdown, collocations, example sentences, synonyms and inflection tables, merged from several AI models
• Triangulate: ask a question, and every model's answer is cross-checked and summarised into one consensus answer with a confidence score
• Choose the register: ceremonial, honorific, formal, neutral, casual, slang and more

TYPE LESS
• Tap the microphone and just speak
• Read text from a photo or a screenshot
• Share from any app: highlight text in Safari, Notes or anywhere else, tap Share and choose Lingonect, or share a screenshot and its text is read automatically

READ ANY SCRIPT
Japanese translations come with furigana and romaji, Chinese with pinyin, and other non-Latin scripts with a stressed transliteration. Tap the speaker to hear any result read aloud.

FLASHCARDS THAT TEACH
Turn any word list into an AI-made flashcard stack. Every card has a translation, a definition, an emoji, and three real example sentences from different AI models. Spaced repetition brings back the cards you miss until you've mastered them.

NEARLY 70 LANGUAGES AND VARIETIES
These include European and Brazilian Portuguese, Spain and Latin American Spanish, Canadian French, Traditional and Simplified Chinese, Hinglish, Dari and Pashto, and ten Arabic varieties from Morocco to the Gulf.

Google Translate, OpenAI and Mistral are free to use without an account. Sign in with Apple, Google or email to request access to every engine and to flashcards, ratings and chat.

Whether you grew up with three languages or are just starting your second, come and compare, learn and talk. Lingonect is not a translation agency and is not meant for client or commercial work.
```

(About 3,000 of the 4,000 characters.)

## 7. What's New in This Version

```
Our biggest update yet.

• Share to Lingonect: highlight text in any app, or share a screenshot or photo, and it lands in Lingonect ready to translate
• Speak instead of typing: tap the mic, and recording stops by itself when you pause
• Read text from photos with the new camera and image buttons, plus one-tap copy and clear
• Translate + Triangulate: one recommended translation built from every engine, with the differences explained and the closest engines highlighted
• Contextualize now handles fixed expressions of up to five words and shows a literal breakdown
• New engines: Kimi, Fanar, Falcon-H1, Jais and Meta Muse Glimmer
• Arabic dialects are now translated properly, and Dari and Pashto have been added
• Transliteration in Analyze for non-Latin source text
• Faster, more reliable Mistral, Alibaba and Tencent results
• Rewritten Privacy Policy and Terms of Use; deleting your account now removes all of your data
```

## 8. App Review Information (the most likely reason for a rejection)

Lingonect became **invite-only** on 22 Nov. A reviewer who signs up gets the
free tier, not the full app, and may reject it under 2.1 (incomplete
information) because they can't reach Flashcards, Chat or Ratings.

* **Sign-in required: Yes.** Create a demo account (email + password),
  approve it on the Admin page, and put the credentials here. Sign in to it
  once on your iPhone first to check it works.
* **Notes** (paste and edit as needed):

```
Lingonect compares AI and machine translation engines.

Without an account: open Engines; Google Translate, OpenAI and Mistral work immediately (no login needed).

With the demo account above: every engine plus Flashcards, Ratings, Chat and Profile are available. New accounts are invite-only and need approval by us; the demo account is already approved. Until approval, a new account keeps the free tier, so sign-in is never a dead end.

Sign in with Apple and Google are on the Login page. Account deletion is in Profile → Delete My Account and removes all user data.

Share extension: highlight text in Safari → Share → Lingonect (tap "More" if it isn't in the row). Sharing a screenshot reads its text.

Microphone and camera are used only when the user taps the mic/camera buttons on Engines, to turn speech or a photo into text for translation.

Lingonect is free. There is currently nothing to buy in the app or on the website.
```

## 9. App Privacy: update before submitting

1.2 had neither the mic nor the image tools. Both send content to OpenAI
(speech: `gpt-4o-mini-transcribe` via the OpenAI worker; images: a vision
model, to extract text). Under **App Privacy → Data Types**, add:

* **Audio Data**: used for App Functionality; not linked to the user; not used for tracking
* **Photos or Videos**: same answers

If the listing doesn't already include **User Content → Other User Content**
(the text people translate), add it too, with the same answers. Strictly,
data handled only in real time and not kept doesn't count as "collected".
But OpenAI's API keeps inputs for up to 30 days for abuse monitoring, so
declaring both is the safe answer.

## 10. Before you archive (from IOS.md)

```bash
npm run ios
```

Run it on a device. Check Sign in with Apple, Google sign-in, the signed-out nav, Profile → Delete My Account, the mic, the camera, and both share
paths (text from Safari, a screenshot). Then archive with **Any iOS Device
(arm64)** selected.

---

## Regenerating the screenshots

`tools/` renders the real pages headlessly, with a fake signed-in account
(`fakefb.js` replaces the Firebase SDK) and canned engine output, so no API
credit is used and no real user data appears. Run from the repo root:

```bash
python3 -m http.server 8123 &
```

```bash
cd appstore/tools && mkdir -p rawP rawI
```

```bash
node capture.js 440 956 3 rawP && node capture.js 774 1032 2 rawI
```

```bash
node frame.js rawP ../screenshots/iphone-6.9 1320 2868 phone && node frame.js rawI ../screenshots/ipad-13 2064 2752 ipad
```

It needs `npm i playwright` and `npx playwright install chromium` on a Mac.
Captions are in `frame.js`; sample content is in `capture.js`. Engine logos
loaded from other sites (Claude, OpenAI) can show as letter badges if those
sites can't be reached. On a phone they load normally.
