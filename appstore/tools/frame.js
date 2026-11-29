const { chromium } = require('playwright');
const fs = require('fs');
const CAP = {
  '01-triangulate': ['One best translation', 'Every engine compared and condensed — plus what differs, and why'],
  '02-compare': ['Every major engine, side by side', 'Claude, OpenAI, DeepL, Gemini, Google and many more — rate each one'],
  '03-contextualize': ['Go deep on any word', 'Meaning, examples, grammar and tables, merged from every LLM'],
  '04-correct': ['Write it right', 'Corrections, explained in the language you think in'],
  '05-reading': ['Speak, snap or share', 'Dictate, read text from a photo, or share from any app — with reading aids'],
  '06-flashcards': ['Flashcards that teach', 'AI-made cards with three real example sentences each'],
};
const [IN, OUT, W, H, kind] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1 });
  for (const [name, [title, sub]] of Object.entries(CAP)) {
    const img = 'data:image/png;base64,' + fs.readFileSync(`${IN}/${name}.png`).toString('base64');
    const pad = kind === 'ipad' ? 0.11 : 0.075;
    const devW = Math.round(W * (1 - 2 * pad)), bez = Math.round(W * 0.022), rad = Math.round(W * (kind === 'ipad' ? 0.04 : 0.11));
    const sbH = Math.round(devW * (kind === 'ipad' ? 0.035 : 0.11));
    await p.setContent(`<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Special+Elite&display=swap" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;background:linear-gradient(170deg,#eef3ff 0%,#ffffff 55%);font-family:"Special Elite","Courier New",monospace;color:#111}
.cap{position:absolute;top:${Math.round(H*0.045)}px;left:${Math.round(W*0.07)}px;right:${Math.round(W*0.07)}px;text-align:center}
h1{font-size:${Math.round(W*(kind==='ipad'?0.05:0.082))}px;line-height:1.12;font-weight:400;letter-spacing:-0.01em}
h1 span{color:#0047FF}
p{margin-top:${Math.round(W*0.025)}px;font-size:${Math.round(W*(kind==='ipad'?0.022:0.040))}px;line-height:1.35;color:#555}
.dev{position:absolute;left:${Math.round(W*pad)}px;width:${devW}px;top:${Math.round(H*(kind==='ipad'?0.19:0.235))}px;bottom:-${rad}px;background:#111;border-radius:${rad}px;padding:${bez}px;box-shadow:0 30px 80px rgba(0,40,140,.22)}
.scr{width:100%;height:100%;border-radius:${rad-bez}px;overflow:hidden;background:#fff;position:relative}
.sb{height:${sbH}px;display:flex;align-items:center;justify-content:space-between;padding:0 ${Math.round(sbH*0.55)}px;font:600 ${Math.round(sbH*(kind==='ipad'?0.5:0.36))}px -apple-system,"Helvetica Neue",Arial,sans-serif}
.isl{position:absolute;left:50%;top:${Math.round(sbH*0.22)}px;transform:translateX(-50%);width:${Math.round(devW*0.3)}px;height:${Math.round(sbH*0.55)}px;background:#111;border-radius:999px;${kind==='ipad'?'display:none':''}}
.icons{display:flex;gap:${Math.round(sbH*0.12)}px;align-items:center}
.bat{width:${Math.round(sbH*0.5)}px;height:${Math.round(sbH*0.24)}px;border:2px solid #111;border-radius:5px;padding:2px}.bat i{display:block;height:100%;width:80%;background:#111;border-radius:2px}
.sig{display:flex;gap:3px;align-items:flex-end;height:${Math.round(sbH*0.24)}px}.sig i{width:${Math.max(4,Math.round(sbH*0.05))}px;background:#111;border-radius:1px}
.shot{width:100%;display:block}
</style></head><body>
<div class="cap"><h1>${title.replace(/^(\S+)/,'<span>$1</span>')}</h1><p>${sub}</p></div>
<div class="dev"><div class="scr"><div class="sb"><span>9:41</span><div class="isl"></div><div class="icons"><div class="sig"><i style="height:35%"></i><i style="height:55%"></i><i style="height:75%"></i><i style="height:100%"></i></div><div class="bat"><i></i></div></div></div><img class="shot" src="${img}"></div></div>
</body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${OUT}/${name}.png` });
  }
  await b.close();
})();
