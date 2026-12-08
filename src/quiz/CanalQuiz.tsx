// Logo (800×800) y banner (2048×1152) del canal «¿Lo sabes en Inglés?»
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Palo } from "../Palo";

const TINTA = "#17171c";
const FUENTE = "Fredoka, 'Segoe UI', sans-serif";
const Fuente: React.FC = () => (
  <style>{`@font-face{font-family:Fredoka;src:url(${staticFile("quiz/fredoka.ttf")}) format("truetype");font-weight:300 700;}`}</style>
);

const Bandera: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.58} viewBox="0 0 190 110" style={{ borderRadius: w / 14, border: `${w / 30}px solid ${TINTA}` }}>
    {Array.from({ length: 13 }).map((_, i) => (
      <rect key={i} x={0} y={(i * 110) / 13} width={190} height={110 / 13 + 0.5} fill={i % 2 ? "#fff" : "#c8102e"} />
    ))}
    <rect x={0} y={0} width={80} height={59} fill="#0a3161" />
    {Array.from({ length: 20 }).map((_, i) => (
      <circle key={i} cx={9 + (i % 5) * 15.5 + (Math.floor(i / 5) % 2) * 7} cy={8 + Math.floor(i / 5) * 14} r={3} fill="#fff" />
    ))}
  </svg>
);

const FONDO = "radial-gradient(circle at 50% 40%, #8f74ff 0%, #6a4cf0 55%, #3c2a9e 120%)";

export const LogoQuiz: React.FC = () => (
  <AbsoluteFill style={{ background: FONDO }}>
    <Fuente />
    <svg width={800} height={800} style={{ position: "absolute" }}>
      {/* Palo de medio cuerpo, grande y centrado */}
      <Palo x={400} y={1010} t={1.75} cara="feliz" pose={{ bi: [-20, -8], bd: [20, 8], pi: [-12, -6], pd: [12, 6] }} />
    </svg>
    <div style={{ position: "absolute", right: 70, top: 70, transform: "rotate(10deg)" }}>
      <div style={{ width: 190, height: 190, borderRadius: 999, background: "#ffd23f", border: `12px solid ${TINTA}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FUENTE, fontWeight: 700, fontSize: 150, color: TINTA, lineHeight: 1 }}>?</div>
    </div>
    <div style={{ position: "absolute", left: 60, top: 100, transform: "rotate(-10deg)" }}><Bandera w={200} /></div>
  </AbsoluteFill>
);

export const PortadaQuiz: React.FC = () => {
  const objs = ["umbrella", "scissors", "", "broom", "socks", "key", "teapot"]; // hueco 3: martillo quitado (08/12, Haniel)
  return (
    <AbsoluteFill style={{ background: FONDO }}>
      <Fuente />
      {/* zona segura central 1235×338 (se ve en todos los aparatos) */}
      <div style={{ position: "absolute", left: 406, top: 407, width: 1235, height: 338, display: "flex", alignItems: "center", justifyContent: "center", gap: 24 }}>
        <svg width={190} height={338} style={{ flexShrink: 0 }}>
          <Palo x={95} y={330} t={0.62} cara="feliz" pose={{ bi: [-20, -8], bd: [110, 160], pi: [-12, -6], pd: [12, 6] }} />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
            <Bandera w={96} />
            <div style={{ fontFamily: FUENTE, fontWeight: 700, fontSize: 74, whiteSpace: "nowrap", color: "#fff", WebkitTextStroke: `9px ${TINTA}`, paintOrder: "stroke fill", lineHeight: 1 }}>
              ¿Lo sabes en <span style={{ color: "#ffd23f" }}>Inglés?</span>
            </div>
          </div>
          <div style={{ fontFamily: FUENTE, fontWeight: 700, fontSize: 38, whiteSpace: "nowrap", color: TINTA, background: "#fff", border: `7px solid ${TINTA}`, borderRadius: 999, padding: "6px 30px", alignSelf: "flex-start" }}>
            Una palabra nueva en cada Short
          </div>
        </div>
      </div>
      {/* objetos flotando fuera de la zona segura (se ven en TV/ordenador) */}
      {objs.map((o, i) => {
        if (!o) return null;
        const izq = i % 2 === 0;
        const x = izq ? 60 + (i % 3) * 120 : 1700 + (i % 3) * 90;
        const y = 120 + i * 130;
        return <Img key={o} src={staticFile(`quiz/${o}.png`)} style={{ position: "absolute", left: x, top: y, width: 170, height: 170, transform: `rotate(${(i - 3) * 9}deg)`, opacity: 0.9 }} />;
      })}
    </AbsoluteFill>
  );
};
