import React from "react";
import { AbsoluteFill, Audio, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import datos from "./datos.json";
import { Cara, DE_PIE, Palo, Pose } from "./Palo";

type Palabra = { t: number; d: number; w: string };
type Escena = { escena: string; audio: string; segundos: number; palabras: Palabra[] };
export const ESCENAS = datos as Escena[];
export const FPS = 30;
export const dur = (e: Escena) => Math.round(e.segundos * FPS);

const LETRA = "'Arial Black', Arial, sans-serif";
const SUELO = 900;
const lim = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

/** Fotograma en el que la voz dice esa palabra. */
const cuando = (e: Escena, trozo: string) => {
  const p = e.palabras.find((x) => x.w.toLowerCase().includes(trozo.toLowerCase()));
  return p ? Math.round(p.t * FPS) : 0;
};
const habla = (e: Escena, f: number) => e.palabras.some((p) => f >= p.t * FPS && f < (p.t + p.d) * FPS);

// ───────── fondos y cosas ─────────

const Cielo: React.FC<{ arriba: string; abajo: string; estrellas?: number }> = ({ arriba, abajo, estrellas = 60 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <defs>
        <linearGradient id={`c${arriba}${abajo}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={arriba} />
          <stop offset="1" stopColor={abajo} />
        </linearGradient>
      </defs>
      <rect x={-200} y={-200} width={2320} height={1480} fill={`url(#c${arriba}${abajo})`} />
      {new Array(estrellas).fill(0).map((_, i) => (
        <circle key={i} cx={random(`ex${i}`) * 1920} cy={random(`ey${i}`) * 520} r={1.5 + random(`er${i}`) * 3}
          fill="#fff" opacity={0.45 + 0.45 * Math.sin(f / 9 + i)} />
      ))}
    </g>
  );
};

const Montes: React.FC<{ suelo?: string }> = ({ suelo = "#e9f2fb" }) => (
  <g>
    <path d="M -200 800 L 260 420 L 520 650 L 900 330 L 1300 700 L 1560 480 L 2120 800 Z" fill="#6f86ad" />
    <path d="M 810 408 L 900 330 L 1000 423 L 940 405 L 900 440 L 860 400 Z M 190 478 L 260 420 L 335 487 L 262 466 Z" fill="#eef5ff" />
    <path d="M -200 810 Q 500 740 1000 800 T 2120 780 L 2120 1300 L -200 1300 Z" fill={suelo} />
  </g>
);

export const Nieve: React.FC<{ n?: number; viento?: number }> = ({ n = 90, viento = 2 }) => {
  const f = useCurrentFrame();
  return (
    <g fill="#fff">
      {new Array(n).fill(0).map((_, i) => {
        const vel = 3 + random(`v${i}`) * 5;
        const y = (random(`y${i}`) * 1100 + f * vel) % 1100;
        const x = (random(`x${i}`) * 2100 + f * viento * (1 + random(`w${i}`))) % 2100;
        return <circle key={i} cx={x - 90} cy={y - 10} r={2 + random(`r${i}`) * 5} opacity={0.85} />;
      })}
    </g>
  );
};

const Fuego: React.FC<{ x: number; y: number; t?: number }> = ({ x, y, t = 1 }) => {
  const f = useCurrentFrame();
  const llama = (c: string, a: number, h: number, k: number) => {
    const o = Math.sin(f / 3 + k) * 14;
    return <path d={`M ${-a} 0 Q ${-a} ${-h * 0.5} ${o} ${-h - o} Q ${a} ${-h * 0.5} ${a} 0 Z`} fill={c} />;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${t})`}>
      <circle cx={0} cy={-60} r={250 + Math.sin(f / 4) * 14} fill="#ff9a2e" opacity={0.14} />
      <circle cx={0} cy={-60} r={150 + Math.sin(f / 3) * 9} fill="#ffb13d" opacity={0.18} />
      {llama("#e8501e", 70, 170, 0)}
      {llama("#ff9d1f", 50, 120, 2)}
      {llama("#ffe45c", 28, 70, 4)}
      <g stroke="#17171c" strokeWidth={32} strokeLinecap="round">
        <path d="M -90 18 L 80 -10 M 90 18 L -80 -10" />
      </g>
      <g stroke="#7a4a26" strokeWidth={20} strokeLinecap="round">
        <path d="M -90 18 L 80 -10 M 90 18 L -80 -10" />
      </g>
    </g>
  );
};

export const Rotulo: React.FC<{ en: number; x: number; y: number; texto: string; fondo?: string; color?: string; tam?: number; gira?: number }> =
  ({ en, x, y, texto, fondo = "#ffd83d", color = "#17171c", tam = 64, gira = -2 }) => {
    const f = useCurrentFrame();
    const { fps } = useVideoConfig();
    if (f < en) return null;
    const s = spring({ frame: f - en, fps, config: { damping: 11, stiffness: 160 } });
    const ancho = texto.length * tam * 0.7 + 70;
    return (
      <g transform={`translate(${x} ${y}) rotate(${gira}) scale(${s})`}>
        <rect x={-ancho / 2} y={-tam * 0.85} width={ancho} height={tam * 1.55} rx={20} fill={fondo} stroke="#17171c" strokeWidth={9} />
        <text textAnchor="middle" y={tam * 0.28} fontFamily={LETRA} fontWeight={900} fontSize={tam} fill={color}>{texto}</text>
      </g>
    );
  };

const CUEVA = (
  <path fillRule="evenodd" fill="#2a1f1c"
    d="M -200 -200 H 2120 V 1280 H -200 Z M 90 1010 Q 60 300 520 190 Q 960 60 1420 200 Q 1880 320 1830 1010 Z" />
);

const Mamut: React.FC<{ x: number; y: number; t?: number }> = ({ x, y, t = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y + Math.abs(Math.sin(f / 8)) * -6}) scale(${t})`} stroke="#17171c" strokeWidth={9} strokeLinejoin="round">
      {[-150, -60, 50, 130].map((px, i) => (
        <rect key={px} x={px} y={-110} width={55} height={110 + Math.sin(f / 8 + i * 2) * 7} rx={18} fill="#6b4128" />
      ))}
      <path d="M -190 -100 Q -220 -330 -20 -330 Q 60 -400 160 -330 Q 240 -300 220 -170 Q 200 -80 60 -80 L -150 -80 Z" fill="#7d4e31" />
      <path d="M 195 -250 Q 270 -220 262 -110 Q 258 -50 300 -40" fill="none" stroke="#7d4e31" strokeWidth={48} strokeLinecap="round" />
      <path d="M 180 -160 Q 230 -50 350 -110" fill="none" stroke="#f7efd8" strokeWidth={22} strokeLinecap="round" />
      <circle cx={170} cy={-260} r={10} fill="#17171c" />
    </g>
  );
};

// ───────── escenas ─────────

const anda = (f: number): Pose => {
  const s = Math.sin(f / 4);
  return { bi: [-30 * s - 8, -30 * s], bd: [30 * s + 8, 30 * s + 12], pi: [28 * s, 28 * s - 14 * Math.max(0, -s)], pd: [-28 * s, -28 * s - 14 * Math.max(0, s)] };
};
const tirita = (f: number): Pose => {
  const j = Math.sin(f * 2.4) * 4;
  return { bi: [-30 + j, 105 + j], bd: [30 - j, -105 - j], pi: [-15 + j, 4], pd: [15 - j, -4], inclina: j };
};
const sentado = (lado: 1 | -1, f: number): Pose => {
  const r = Math.sin(f / 14) * 3;
  return { bi: [30 * lado + r, 80 * lado], bd: [55 * lado, 95 * lado + r], pi: [80 * lado, 5 * lado], pd: [100 * lado, 20 * lado], baja: 118 };
};

const Gancho: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 45], [-120, 620], lim);
  const llego = f > 45;
  return (
    <g>
      <Cielo arriba="#0b1230" abajo="#3c5a8f" />
      <circle cx={1620} cy={200} r={90} fill="#f4f1d8" />
      <Montes />
      <Palo x={x} y={SUELO} t={1.15} pose={llego ? DE_PIE : anda(f)} cara={llego ? "susto" : "normal"} mira={1} habla={habla(e, f)} />
      <Nieve />
      <Rotulo en={cuando(e, "Sobrevivir")} x={1230} y={380} texto="¿SOBREVIVIRÍAS?" tam={92} />
      <Rotulo en={cuando(e, "Edad")} x={1260} y={560} texto="EDAD DE HIELO" fondo="#fff" tam={74} gira={2} />
    </g>
  );
};

const Frio: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const baja = cuando(e, "bajar");
  const grados = Math.round(interpolate(f, [baja - 6, baja + 22], [10, -20], lim));
  const alto = interpolate(grados, [-20, 10], [70, 330]);
  return (
    <g>
      <Cielo arriba="#101b3d" abajo="#7ea6d6" estrellas={25} />
      <Montes />
      <Mamut x={1500} y={870} t={0.75} />
      <Palo x={420} y={SUELO} t={1.05} pose={tirita(f)} cara="frio" mira={1} />
      <Nieve n={170} viento={9} />
      <g transform="translate(930 300)">
        <rect x={-42} y={0} width={84} height={400} rx={42} fill="#fff" stroke="#17171c" strokeWidth={10} />
        <rect x={-20} y={380 - alto} width={40} height={alto} fill={grados < 0 ? "#2f7ff0" : "#e23b3b"} />
        <circle cx={0} cy={410} r={72} fill={grados < 0 ? "#2f7ff0" : "#e23b3b"} stroke="#17171c" strokeWidth={10} />
        <text x={110} y={230} fontFamily={LETRA} fontSize={120} fill="#fff" stroke="#17171c" strokeWidth={12} paintOrder="stroke">{grados}°C</text>
      </g>
      <Rotulo en={cuando(e, "veinte")} x={960} y={170} texto="HACE 20.000 AÑOS" tam={70} />
    </g>
  );
};

const Tiembla: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const temb = cuando(e, "temblar");
  const frio = f >= temb - 10;
  return (
    <g>
      <Cielo arriba="#16224a" abajo="#5f83b8" />
      <Montes />
      <Palo x={960} y={940} t={1.55} pose={frio ? tirita(f) : DE_PIE} cara={frio ? "frio" : "feliz"} ropa="camiseta" habla={!frio && habla(e, f)} />
      {f > cuando(e, "cuerpo") &&
        [-1, 1].map((l) =>
          [0, 1, 2].map((i) => {
            const p = ((f + i * 12) % 36) / 36;
            return (
              <path key={`${l}${i}`} d={`M ${960 + l * (200 + p * 190)} ${420 + i * 150} q ${l * 30} -30 ${l * 60} 0 t ${l * 60} 0`}
                stroke="#ff7a3d" strokeWidth={14} fill="none" strokeLinecap="round" opacity={1 - p} />
            );
          }),
        )}
      <Nieve n={120} viento={6} />
      <Rotulo en={cuando(e, "ropa")} x={420} y={260} texto="ROPA DE HOY" fondo="#fff" />
      <Rotulo en={temb} x={1500} y={300} texto="¡BRRR!" tam={90} fondo="#9fd0ff" gira={6} />
    </g>
  );
};

const Agua: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const moja = cuando(e, "mojas");
  const barras = cuando(e, "conduce");
  const sube = interpolate(f, [cuando(e, "veinticinco"), cuando(e, "veinticinco") + 30], [0, 1], lim);
  const aire = interpolate(f, [barras, barras + 15], [0, 1], lim);
  return (
    <g>
      <Cielo arriba="#0e1a38" abajo="#43689f" />
      <Montes />
      <ellipse cx={470} cy={915} rx={330} ry={55} fill="#3d86d6" stroke="#17171c" strokeWidth={8} />
      <Palo x={470} y={SUELO} t={1.2} pose={tirita(f)} cara={f < moja + 20 ? "susto" : "frio"} ropa="camiseta" />
      {f >= moja &&
        new Array(18).fill(0).map((_, i) => {
          const p = ((f - moja + i * 4) % 40) / 40;
          return <ellipse key={i} cx={320 + random(`g${i}`) * 300} cy={330 + p * 520} rx={7} ry={15} fill="#8fd0ff" stroke="#17171c" strokeWidth={3} />;
        })}
      <Nieve n={60} />
      {f >= barras && (
        <g fontFamily={LETRA}>
          <rect x={960} y={170} width={820} height={660} rx={36} fill="#fff" stroke="#17171c" strokeWidth={10} />
          <text x={1370} y={265} textAnchor="middle" fontSize={50} fill="#17171c">CUÁNTO TE ENFRÍA</text>
          <rect x={1100} y={720 - 16 * aire} width={200} height={16 * aire} fill="#9aa7b8" stroke="#17171c" strokeWidth={7} />
          <rect x={1440} y={720 - 380 * sube} width={200} height={380 * sube} fill="#2f7ff0" stroke="#17171c" strokeWidth={7} />
          <text x={1200} y={785} textAnchor="middle" fontSize={46} fill="#17171c">AIRE</text>
          <text x={1540} y={785} textAnchor="middle" fontSize={46} fill="#17171c">AGUA</text>
          <text x={1200} y={675} textAnchor="middle" fontSize={52} fill="#17171c">×1</text>
          {sube > 0.1 && <text x={1540} y={700 - 380 * sube} textAnchor="middle" fontSize={64} fill="#2f7ff0">≈×{Math.max(1, Math.round(25 * sube))}</text>}
        </g>
      )}
    </g>
  );
};

const Coser: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const aguja = Math.sin(f / 5) * 26;
  const lupa = cuando(e, "agujas");
  return (
    <g>
      <rect x={-200} y={-200} width={2320} height={1480} fill="#6b4a3a" />
      <rect x={-200} y={870} width={2320} height={400} fill="#4a342a" />
      <Fuego x={1540} y={890} t={1.1} />
      <Palo x={560} y={930} t={1.35} pose={sentado(1, f)} cara="tranquilo" ropa="pieles" mira={1} mascota={false} />
      <path d="M 720 800 q 120 -80 260 -10 q 40 90 -40 130 q -140 40 -230 -20 z" fill="#a9713f" stroke="#17171c" strokeWidth={9} />
      <g transform={`translate(${790 + aguja} ${760 - Math.abs(aguja)}) rotate(35)`}>
        <path d="M 0 -70 L 8 50 L 0 70 L -8 50 Z" fill="#f4ead0" stroke="#17171c" strokeWidth={5} />
      </g>
      {CUEVA}
      {f >= lupa && (
        <g transform={`translate(1230 420) scale(${interpolate(f, [lupa, lupa + 8], [0, 1], lim)})`}>
          <circle r={190} fill="#fdf6e3" stroke="#17171c" strokeWidth={16} />
          <g transform="rotate(40)">
            <path d="M -13 -140 Q 0 -165 13 -140 L 9 80 L 0 150 L -9 80 Z" fill="#e8d9ae" stroke="#17171c" strokeWidth={8} />
            <ellipse cx={0} cy={-120} rx={5} ry={15} fill="#17171c" />
            <path d="M 0 -120 q 90 30 60 110 t 40 110" stroke="#8b5a35" strokeWidth={8} fill="none" />
          </g>
        </g>
      )}
      <Rotulo en={lupa} x={1230} y={680} texto="AGUJAS DE HUESO" />
      <Rotulo en={cuando(e, "capas")} x={500} y={290} texto="VARIAS CAPAS" fondo="#fff" />
    </g>
  );
};

const Hoguera: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-200} y={-200} width={2320} height={1480} fill="#4b3129" />
      <rect x={-200} y={870} width={2320} height={400} fill="#352218" />
      <Fuego x={960} y={890} t={1.8} />
      <Palo x={510} y={930} t={1.2} pose={sentado(1, f)} cara="feliz" ropa="pieles" mira={1} />
      <Palo x={1410} y={930} t={1.1} pose={sentado(-1, f)} cara="tranquilo" ropa="pieles" mira={-1} mascota={false} />
      {CUEVA}
      <Rotulo en={cuando(e, "vida")} x={960} y={300} texto="FUEGO = VIDA" tam={88} fondo="#ff9d1f" />
    </g>
  );
};

const Refugio: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const levanta = interpolate(f, [cuando(e, "levantaban"), cuando(e, "huesos") + 8], [0, 1], lim);
  return (
    <g>
      <Cielo arriba="#0b1230" abajo="#4a6aa0" />
      <Montes />
      <Mamut x={330} y={850} t={0.9} />
      <g transform={`translate(1230 890) scale(1 ${0.15 + 0.85 * levanta})`}>
        <path d="M -380 0 Q -360 -460 0 -470 Q 360 -460 380 0 Z" fill="#9b6c43" stroke="#17171c" strokeWidth={11} />
        <g fill="none" strokeLinecap="round">
          {[-300, -170, 170, 300].map((x) => (
            <g key={x}>
              <path d={`M ${x * 1.18} 0 Q ${x * 1.05} -380 ${x * 0.1} -470`} stroke="#17171c" strokeWidth={36} />
              <path d={`M ${x * 1.18} 0 Q ${x * 1.05} -380 ${x * 0.1} -470`} stroke="#f2e8cc" strokeWidth={22} />
            </g>
          ))}
        </g>
        <path d="M -110 0 Q -110 -230 0 -230 Q 110 -230 110 0 Z" fill="#2a1a12" stroke="#17171c" strokeWidth={11} />
      </g>
      <Fuego x={1230} y={895} t={0.55} />
      <Palo x={1710} y={SUELO} t={0.9} pose={{ ...DE_PIE, bi: [-105, -100] }} cara="feliz" mira={-1} />
      <Nieve />
      <Rotulo en={cuando(e, "mamut")} x={960} y={220} texto="HUESOS DE MAMUT" tam={76} />
    </g>
  );
};

const Final: React.FC<{ e: Escena }> = ({ e }) => {
  const f = useCurrentFrame();
  const amanece = interpolate(f, [cuando(e, "llegado"), dur(e)], [0, 1], lim);
  const cara: Cara = f > cuando(e, "habrías") ? "susto" : "frio";
  return (
    <g>
      <Cielo arriba="#0b1230" abajo="#33528a" />
      <g opacity={amanece}>
        <Cielo arriba="#5b6fb5" abajo="#ffb26b" estrellas={0} />
      </g>
      <circle cx={1500} cy={880 - 330 * amanece} r={130} fill="#ffd45c" />
      <Montes />
      <Fuego x={1010} y={900} t={0.8 - 0.35 * amanece} />
      <Palo x={640} y={930} t={1.35} pose={sentado(1, f)} cara={cara} mira={0} habla={habla(e, f)} />
      <Nieve n={50} />
      <Rotulo en={cuando(e, "habrías")} x={960} y={230} texto="¿LLEGARÍAS AL AMANECER?" tam={78} />
      <Rotulo en={cuando(e, "amanecer") + 14} x={960} y={400} texto="ESCRÍBELO ABAJO" fondo="#fff" tam={52} gira={2} />
    </g>
  );
};

const MAPA: Record<string, React.FC<{ e: Escena }>> = {
  gancho: Gancho, frio: Frio, tiembla: Tiembla, agua: Agua, coser: Coser, fuego: Hoguera, mamut: Refugio, final: Final,
};

// ───────── subtítulos ─────────

export const Subtitulos: React.FC<{ e: Escena }> = ({ e }) => {
  const s = useCurrentFrame() / FPS;
  const grupos: Palabra[][] = [];
  let g: Palabra[] = [];
  for (const p of e.palabras) {
    g.push(p);
    if (g.length === 4 || /[.,;:?!]$/.test(p.w)) {
      grupos.push(g);
      g = [];
    }
  }
  if (g.length) grupos.push(g);
  let actual = grupos[0];
  for (const gr of grupos) if (s >= gr[0].t) actual = gr;
  return (
    <div style={{ position: "absolute", bottom: 38, width: "100%", display: "flex", justifyContent: "center", gap: 20, fontFamily: LETRA, fontSize: 66 }}>
      {actual.map((p, i) => (
        <span key={i} style={{ color: s >= p.t && s < p.t + p.d + 0.05 ? "#ffd83d" : "#fff", WebkitTextStroke: "14px #17171c", paintOrder: "stroke fill" }}>
          {p.w}
        </span>
      ))}
    </div>
  );
};

const Plano: React.FC<{ e: Escena; i: number }> = ({ e, i }) => {
  const f = useCurrentFrame();
  const Dibujo = MAPA[e.escena];
  const zoom = interpolate(f, [0, dur(e)], i % 2 ? [1.07, 1] : [1, 1.07]);
  const golpe = interpolate(f, [0, 7], [1.05, 1], lim);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%", transform: `scale(${zoom * golpe})`, transformOrigin: "50% 65%" }}>
        <Dibujo e={e} />
      </svg>
      <Subtitulos e={e} />
      <Audio src={staticFile(e.audio)} />
    </AbsoluteFill>
  );
};

export const Video: React.FC = () => {
  let desde = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1230" }}>
      <Audio src={staticFile("musica.mp3")} volume={0.025} loop />
      {ESCENAS.map((e, i) => {
        const from = desde;
        desde += dur(e);
        return (
          <Sequence key={e.escena} from={from} durationInFrames={dur(e)}>
            <Plano e={e} i={i} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
