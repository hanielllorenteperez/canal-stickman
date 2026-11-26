// Una foto de cada plano (hacia la mitad) en hojas de 12, y aviso de planos demasiado largos o cortos.
// node fotos-titanic.mjs [desde] [hasta]
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";

const datos = JSON.parse(fs.readFileSync("src/titanic.json", "utf8"));
const planos = fs.readFileSync("src/titanic/planos.tsx", "utf8").split("\n")
  .map((l) => l.match(/^P\((\d+), "([^"]*)"/)).filter(Boolean).map((m) => ({ p: +m[1], a: m[2] }));
const limpia = (w) => w.toLowerCase().replace(/[^a-z0-9áéíóúñü]/g, "");
const inicios = [];
let total = 0;
for (const p of datos) { inicios.push(total); total += Math.round(p.segundos * 30); }
const tiempos = planos.map(({ p, a }) => {
  if (!a) return inicios[p];
  const [w, n] = a.split("#");
  const x = datos[p].palabras.filter((q) => limpia(q.w) === limpia(w))[(+n || 1) - 1];
  if (!x) { console.log("SIN ANCLA", p, a); return inicios[p]; }
  return inicios[p] + Math.round(x.t * 30);
});
const duras = tiempos.map((t, i) => ((tiempos[i + 1] ?? total) - t) / 30);
console.log("planos", planos.length, "media", (total / 30 / planos.length).toFixed(1), "s");
duras.forEach((d, i) => { if (d > 4.6 || d < 0.9) console.log("DURA", i, "párrafo", planos[i].p, `«${planos[i].a}»`, d.toFixed(1)); });
if (process.argv[2] === "solo") process.exit(0);

const serveUrl = await bundle({ entryPoint: "src/index.tsx" });
const composition = await selectComposition({ serveUrl, id: "Titanic" });
const navegador = await openBrowser("chrome");
fs.mkdirSync("fotos/t", { recursive: true });
const desde = +(process.argv[2] ?? 0), hasta = +(process.argv[3] ?? planos.length);
for (let i = desde; i < hasta; i++) {
  const frame = tiempos[i] + Math.max(0, Math.round(duras[i] * 30 * 0.8) - 1);
  await renderStill({ composition, serveUrl, frame, output: `fotos/t/${String(i).padStart(3, "0")}.jpg`, imageFormat: "jpeg", scale: 0.2, puppeteerInstance: navegador });
}
await navegador.close({ silent: true });
console.log("fotos listas");
