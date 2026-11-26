import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import datos from "../titanic.json";
import { Subtitulos } from "../Video";
import { Camara, PLANOS } from "./planos";

const FPS = 30;
const lim = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
type Parrafo = (typeof datos)[number];

const INICIOS: number[] = [];
let suma = 0;
for (const p of datos) {
  INICIOS.push(suma);
  suma += Math.round(p.segundos * FPS);
}
export const TOTAL = suma;

const limpia = (w: string) => w.toLowerCase().replace(/[^a-z0-9áéíóúñü]/g, "");

/** Fotograma en el que la voz dice la palabra ancla. */
const momento = (p: number, a: string) => {
  if (!a) return INICIOS[p];
  const [palabra, veces] = a.split("#");
  const iguales = datos[p].palabras.filter((x) => limpia(x.w) === limpia(palabra));
  const w = iguales[Number(veces ?? 1) - 1];
  if (!w) throw new Error(`Párrafo ${p}: no encuentro «${a}»`);
  return INICIOS[p] + Math.round(w.t * FPS);
};

export const TIEMPOS = PLANOS.map((pl) => momento(pl.p, pl.a));

const Toma: React.FC<{ i: number; dura: number }> = ({ i, dura }) => {
  const f = useCurrentFrame();
  const { C, cam } = PLANOS[i];
  const [cx, cy, z] = cam ?? [960, 600, 1];
  // la cámara se mueve un poco en cada plano y entra con un pequeño golpe
  const zoom = z * interpolate(f, [0, dura], i % 2 ? [1.07, 1] : [1, 1.07], lim) * interpolate(f, [0, 6], [1.04, 1], lim);
  const tx = cam ? 960 : cx;
  const ty = cam ? 540 : cy;
  const inversa = `translate(${cx} ${cy}) scale(${1 / zoom}) translate(${-tx} ${-ty})`;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", width: "100%", height: "100%" }}>
      <g transform={`translate(${tx} ${ty}) scale(${zoom}) translate(${-cx} ${-cy})`}>
        <Camara.Provider value={inversa}>
          <C />
        </Camara.Provider>
      </g>
    </svg>
  );
};

// música según el momento: tensión (gancho), viaje, tensión (avisos y botes) y triste (hundimiento y final)
const parrafo = (escena: string) => datos.findIndex((d: Parrafo) => d.escena === escena);
const TRAMOS = [
  { musica: "m-tension", de: 0, a: INICIOS[parrafo("s2")] },
  { musica: "m-viaje", de: INICIOS[parrafo("s2")], a: INICIOS[parrafo("s3")] },
  { musica: "m-tension", de: INICIOS[parrafo("s3")], a: INICIOS[parrafo("s8")] },
  { musica: "m-triste", de: INICIOS[parrafo("s8")], a: TOTAL },
];

export const Titanic: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#070d26" }}>
    {TRAMOS.map((t) => (
      <Sequence key={t.de} from={t.de} durationInFrames={t.a - t.de}>
        <Audio loop src={staticFile(`titanic/${t.musica}.mp3`)}
          volume={(f) => 0.025 * interpolate(f, [0, 45, t.a - t.de - 45, t.a - t.de], [0, 1, 1, 0], lim)} />
      </Sequence>
    ))}
    {PLANOS.map((_, i) => {
      const dura = (TIEMPOS[i + 1] ?? TOTAL) - TIEMPOS[i];
      return (
        <Sequence key={i} from={TIEMPOS[i]} durationInFrames={dura}>
          <Toma i={i} dura={dura} />
        </Sequence>
      );
    })}
    {datos.map((p, i) => (
      <Sequence key={i} from={INICIOS[i]} durationInFrames={Math.round(p.segundos * FPS)}>
        <Subtitulos e={p} />
        <Audio src={staticFile(p.audio)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
