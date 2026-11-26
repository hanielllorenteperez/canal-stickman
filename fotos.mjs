// Saca un fotograma de cada escena (cerca del final) para revisar antes de montar.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";

const datos = JSON.parse(fs.readFileSync("src/datos.json", "utf8"));
const serveUrl = await bundle({ entryPoint: "src/index.tsx" });
const composition = await selectComposition({ serveUrl, id: "Muestra" });
let desde = 0;
for (const [i, e] of datos.entries()) {
  const n = Math.round(e.segundos * 30);
  await renderStill({ composition, serveUrl, frame: desde + Math.round(n * 0.85), output: `fotos/${i + 1}.jpg`, imageFormat: "jpeg", scale: 0.4 });
  desde += n;
  console.log("foto", i + 1);
}
