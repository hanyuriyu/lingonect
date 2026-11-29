const { chromium } = require('playwright');
const fs = require('fs');
const FAKEFB = fs.readFileSync(__dirname + '/fakefb.js', 'utf8');
const [W, H, DSF, OUT] = [+process.argv[2], +process.argv[3], +process.argv[4], process.argv[5]];
const only = process.argv[6];
const BASE = 'http://localhost:8123/';
const sleep = ms => new Promise(r => setTimeout(r, ms));

const FIX = {
  "profiles/demo": { username: "alex", plan: "pro", nativeLanguage: "English" },
  "accessRequests/demo": { status: "approved" },
  "flashcards/demo/stacks/s1": { name: "Travel Spanish", sourceLang: "English", targetLang: "Spanish (EU)", createdAt: null, cards: [
    { word: "luggage", translation: "el equipaje", transliteration: "", emoji: "🧳", correctCount: 2,
      definition: "Conjunto de maletas y bolsas que se llevan en un viaje. (The set of suitcases and bags you take on a trip.)",
      example: "¿Dónde puedo recoger mi equipaje? (Where can I pick up my luggage?)",
      example2: "Facturamos el equipaje dos horas antes del vuelo. (We checked in our luggage two hours before the flight.)",
      example3: "Viajo solo con equipaje de mano para no esperar en el aeropuerto. (I travel with hand luggage only so I don't have to wait at the airport.)" },
    { word: "to miss (a train)", translation: "perder (un tren)", emoji: "🚆", correctCount: 1, definition: "No llegar a tiempo para tomar un medio de transporte. (Not arriving in time to catch a means of transport.)", example: "Si no nos damos prisa, vamos a perder el tren. (If we don't hurry, we'll miss the train.)", example2: "Perdí el autobús y llegué tarde al trabajo. (I missed the bus and was late for work.)", example3: "Nunca he perdido un vuelo. (I've never missed a flight.)" },
    { word: "boarding pass", translation: "la tarjeta de embarque", emoji: "🎫", correctCount: 0, definition: "Documento que permite subir al avión. (Document that lets you board the plane.)", example: "Tenga a mano su tarjeta de embarque. (Have your boarding pass ready.)", example2: "Descargué la tarjeta de embarque en el móvil. (I downloaded the boarding pass to my phone.)", example3: "La tarjeta de embarque indica la puerta. (The boarding pass shows the gate.)" },
    { word: "delay", translation: "el retraso", emoji: "⏱️", correctCount: 0, definition: "Tiempo en que algo llega más tarde de lo previsto. (Time by which something is later than planned.)", example: "El vuelo tiene un retraso de una hora. (The flight is delayed by an hour.)", example2: "Pedimos disculpas por el retraso. (We apologise for the delay.)", example3: "Hubo retrasos por la nieve. (There were delays because of the snow.)" },
  ]},
  "flashcards/demo/stacks/s2": { name: "Business German", sourceLang: "English", targetLang: "German", cards: new Array(24).fill({ word: "x", translation: "y" }) },
  "flashcards/demo/stacks/s3": { name: "JLPT N4 verbs", sourceLang: "English", targetLang: "Japanese", cards: new Array(40).fill({ word: "x", translation: "y" }) },
};

// ── Translate scenario (EN → DE) ──
const DE = {
  claude: "Lass uns nächste Woche noch einmal sprechen, wenn sich die Wogen geglättet haben.",
  openai: "Lass uns nächste Woche noch einmal sprechen, wenn sich die Wogen geglättet haben.",
  deepl: "Lass uns nächste Woche noch einmal sprechen, wenn sich die Lage beruhigt hat.",
  meta: "Lassen Sie uns nächste Woche Kontakt aufnehmen, wenn sich der Staub gelegt hat.",
  google: "Lass uns nächste Woche noch einmal sprechen, wenn sich die Lage beruhigt hat.",
  perplexity: "Lass uns nächste Woche noch mal sprechen, wenn sich die Wogen geglättet haben.",
  mistral: "Lass uns nächste Woche noch einmal sprechen, wenn sich die Wogen geglättet haben.",
  gemini: "Lass uns nächste Woche noch einmal sprechen, wenn sich die Wogen geglättet haben.",
  deepseek: "Lass uns nächste Woche abstimmen, wenn sich die Lage beruhigt hat.",
  kimi: "Lass uns nächste Woche noch einmal reden, wenn sich die Lage beruhigt hat.",
  grok: "Lass uns nächste Woche sprechen, sobald sich der Staub gelegt hat.",
  _default: "Lass uns nächste Woche noch einmal sprechen, wenn sich die Lage beruhigt hat."
};
const TT_RAW = `[[G]]Lass uns nächste Woche noch einmal sprechen, wenn sich die Wogen geglättet haben.[[/G]]
### Where the translations differ
- "once the dust has settled": [[R]]sobald sich der Staub gelegt hat[[/R]] is a literal calque; [[R]]wenn sich die Wogen geglättet haben[[/R]] is the natural German [[B]]idiom[[/B]], so the summary uses it.
- "touch base": [[R]]Kontakt aufnehmen[[/R]] sounds like making first contact; [[R]]noch einmal sprechen[[/R]] captures the [[B]]follow-up[[/B]] meaning.
- [[R]]Lassen Sie uns[[/R]] vs [[R]]Lass uns[[/R]]: the original is casual, so the informal [[B]]du[[/B]] form fits better.`;

// ── Japanese scenario ──
const JA = {
  claude: "一番近い駅はどこですか？[[READING]]Kanji: 一番(いちばん), 近(ちか)い, 駅(えき)\nRomaji: Ichiban chikai eki wa doko desu ka?",
  openai: "最寄りの駅はどこですか？[[READING]]Kanji: 最寄(もよ)り, 駅(えき)\nRomaji: Moyori no eki wa doko desu ka?",
  google: "最寄りの駅はどこですか？",
  deepl: "最寄りの駅はどこですか？",
  mistral: "一番近い駅はどこですか？[[READING]]Kanji: 一番(いちばん), 近(ちか)い, 駅(えき)\nRomaji: Ichiban chikai eki wa doko desu ka?",
  _default: "最寄り駅はどこですか？[[READING]]Kanji: 最寄(もよ)り, 駅(えき)\nRomaji: Moyori-eki wa doko desu ka?"
};

const CORRECT_RAW = `[[G]]Ayer fui a la playa con mis amigos y nos divertimos muchísimo, pero hacía mucho calor y no llevamos bastante agua.[[/G]]
### What changed
- [[B]]fui[[/B]] takes no accent: one-syllable preterite forms (fui, fue, vio, dio) are never written with one.
- [[B]]hacía[[/B]] needs its accent — without it, [[R]]hacia[[/R]] means "towards".
- [[B]]bastante agua[[/B]], not "bastante de agua": quantity words take the noun directly.
- [[R]]trajimos[[/R]] → [[G]]llevamos[[/G]]: traer is "bring here"; for taking something with you, llevar is more natural.`;

const CTX = {
  headword: "Fernweh", partOfSpeech: "noun (neuter)", pronunciation: "/ˈfɛʁnˌveː/", literal: "far-ache",
  breakdown: [{ text: "fern", gloss: "far, distant" }, { text: "Weh", gloss: "ache, pain" }],
  senses: [], definition: "A deep longing to travel to faraway places you have never seen — the opposite of homesickness (Heimweh).",
  collocations: [{ text: "Fernweh haben", gloss: "to have itchy feet" }, { text: "das Fernweh packt mich", gloss: "wanderlust grips me" }, { text: "unstillbares Fernweh", gloss: "unquenchable wanderlust" }],
  idioms: [],
  examples: [
    { source: "Jedes Mal, wenn ich ein Flugzeug sehe, bekomme ich Fernweh.", target: "Every time I see a plane, I get the urge to travel." },
    { source: "Nach dem langen Winter hat mich das Fernweh gepackt.", target: "After the long winter, wanderlust took hold of me." },
    { source: "Sein Fernweh führte ihn bis nach Patagonien.", target: "His longing for faraway places took him all the way to Patagonia." }
  ],
  synonyms: [{ text: "Reiselust", note: "lighter: simply the desire to travel" }, { text: "Wanderlust", note: "the German word English borrowed" }],
  antonyms: [{ text: "Heimweh", gloss: "homesickness" }],
  tables: [{ title: "Declension (singular only)", rows: [{ label: "Nominative", form: "das Fernweh" }, { label: "Accusative", form: "das Fernweh" }, { label: "Dative", form: "dem Fernweh" }, { label: "Genitive", form: "des Fernwehs" }] }],
  grammar: ["Neuter noun with no plural.", "Usually used with haben or as the subject of packen."],
  mustKnow: ["Fernweh is about places you have NOT been; longing for home is Heimweh."],
  keyPoints: [], watchOut: ["Don't translate it as \"far pain\" — \"wanderlust\" or \"itchy feet\" is the natural English."]
};

async function newPage(browser) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DSF, isMobile: W < 700, hasTouch: true,
    userAgent: W < 700 ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'
                       : 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' });
  await ctx.route('**/firebasejs/**', r => r.fulfill({ contentType: 'application/javascript', body: FAKEFB }));
  await ctx.route(/workers\.dev|wikipedia\.org/, r => r.fulfill({ status: 503, body: '{}' }));
  await ctx.addInitScript(fix => {
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', addListener() {}, nativePromise: () => Promise.reject('x') };
    window.__FIX = fix;
    try { localStorage.setItem('ttNotesLang', 'source'); } catch (_) {}
    window.speechSynthesis = window.speechSynthesis || { getVoices: () => [], speak() {}, cancel() {} };
  }, FIX);
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('PAGEERR', e.message.slice(0, 200)));
  return p;
}

async function engines(p) {
  await p.goto(BASE + 'engines.html', { waitUntil: 'networkidle' });
  await sleep(1200);
}
async function mockEngines(p, table) {
  await p.evaluate(table => {
    engines.forEach((e, i) => { e.translate = async () => { await new Promise(r => setTimeout(r, 50 + i * 15)); return table[e.id] || table._default; }; });
  }, table);
}
async function setLangs(p, src, tgt) {
  await p.evaluate(([s, t]) => { suspendAutoDetect && suspendAutoDetect(); setSourceLang(s, { manual: true }); setTargetLang(t); }, [src, tgt]);
}
async function typeText(p, text) {
  await p.fill('#inputText', text);
  await p.dispatchEvent('#inputText', 'input');
}
async function scrollTo(p, sel, offset = 0) {
  await p.evaluate(([s, o]) => { const el = document.querySelector(s); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - o); }, [sel, offset]);
  await sleep(400);
}
const shot = (p, name) => p.screenshot({ path: `${OUT}/${name}.png` });

const S = {
  async translate(p) {
    await engines(p); await mockEngines(p, DE);
    await p.evaluate(raw => { ttSummarise = async () => raw; }, TT_RAW);
    await setLangs(p, 'English (UK)', 'German');
    await typeText(p, "Let's touch base next week once the dust has settled.");
    await p.click('.method-word[data-method="translate"]');
    await p.click('.method-word[data-method="triangulate"]');
    await p.click('#submitBtn'); await sleep(3000);
    await scrollTo(p, '#inputText', 44); await shot(p, '01-triangulate');
    await scrollTo(p, '#resultsArea', 40); await shot(p, '02-compare');
  },
  async japanese(p) {
    await engines(p); await mockEngines(p, JA);
    await setLangs(p, 'English (UK)', 'Japanese');
    await typeText(p, 'Where is the nearest train station?');
    await p.click('#submitBtn'); await sleep(2500);
    await scrollTo(p, '#inputText', 44); await shot(p, '05-reading');
  },
  async correct(p) {
    await engines(p); await mockEngines(p, { _default: "ok" });
    await p.evaluate(raw => { summariseResults = async () => raw; }, CORRECT_RAW);
    await p.click('.method-word[data-method="correct"]');
    await setLangs(p, 'Spanish (EU)', 'English (UK)');
    await typeText(p, 'Ayer fuí a la playa con mis amigos y nos divertimos muchísimo, pero hacia mucho calor y no trajimos bastante de agua.');
    await setLangs(p, 'Spanish (EU)', 'English (UK)');
    await p.click('#submitBtn'); await sleep(2500);
    await scrollTo(p, '#inputText', 44); await shot(p, '04-correct');
  },
  async contextualize(p) {
    await engines(p);
    await p.evaluate(d => {
      ctxResearch = async () => ['Claude', 'OpenAI', 'Gemini', 'Mistral AI', 'DeepSeek', 'Qwen'].map(name => ({ name, raw: '' }));
      contextualizeCall = async () => ({ text: JSON.stringify(d), truncated: false });
    }, CTX);
    await p.click('.method-word[data-method="contextualize"]');
    await setLangs(p, 'German', 'English (UK)');
    await typeText(p, 'Fernweh');
    await setLangs(p, 'German', 'English (UK)');
    await p.click('#submitBtn'); await sleep(2000);
    await scrollTo(p, '.ctx-card', 20); await shot(p, '03-contextualize');
  },
  async flashcards(p) {
    await p.goto(BASE + 'flashcards.html', { waitUntil: 'networkidle' }); await sleep(1500);
    await p.click('.fc-stack-item[data-id="s1"]'); await sleep(600);
    await p.evaluate(() => { activeStack.progress.order = activeStack.cards.map((_, i) => i); activeStack.progress.pos = 0; showCard(); }); await sleep(600);
    await p.evaluate(()=>document.getElementById('cardFlip').classList.add('flipped')); await sleep(1200);
    await scrollTo(p, '#cardStack', 70); await p.evaluate(()=>{const b=document.querySelector('.card-back'); b.scrollTop = document.getElementById('example1Section').offsetTop - 6;}); await sleep(300); await shot(p, '06-flashcards');
    await p.evaluate(() => window.scrollTo(0, 0)); await sleep(300); await shot(p, '06b-flashcards-top');
  },
};

(async () => {
  const browser = await chromium.launch();
  for (const [name, fn] of Object.entries(S)) {
    if (only && only !== name) continue;
    const p = await newPage(browser);
    try { await fn(p); console.log('done', name); } catch (e) { console.log('FAIL', name, e.message.split('\n')[0]); await p.screenshot({ path: `${OUT}/fail-${name}.png`, fullPage: true }); }
    await p.context().close();
  }
  await browser.close();
})();
