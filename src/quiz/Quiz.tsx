// Short vertical de concurso: «¿Cómo se dice X en inglés?» con Palo de presentador.
// Los tiempos salen del JSON que hace quiz_voz.py (duración real de cada voz).
import React from "react";
import {
  AbsoluteFill, Audio, cancelRender, continueRender, delayRender, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { Palo, Pose, DE_PIE } from "../Palo";

export const FPS = 30;
const s = (seg: number) => Math.round(seg * FPS);
const TINTA = "#17171c";
const FUENTE = "Fredoka, 'Arial Rounded MT Bold', 'Segoe UI', sans-serif";

export type QuizDatos = {
  receta: {
    idioma: string; titulo: string; musica: string; formato?: string; estilo?: number;
    vol?: number;
    objetos: { es: string; en: string; suena: string; img: string; color: string; ej?: string; ej_es?: string }[];
  };
  carpeta: string;
  intro: number;
  outro: number;
  objetos: { q: number; a: number; l: number; d?: number }[];
};

// ---------- tiempos ----------
export const tiempos = (d: QuizDatos) => {
  const intro = s(d.intro + 0.9);
  let t = intro;
  const obj = d.objetos.map((o) => {
    const de = t;
    const q = s(0.45);
    const cuenta = q + s(o.q + 0.15);
    const revela = cuenta + s(3);
    const voz = revela + s(0.3);
    const lenta = voz + s(o.a + 0.2); // repite la palabra despacio (o.a ya viene sin el silencio final)
    const dato = lenta + s(o.l + 0.4); // frase de ejemplo
    const dura = o.d ? dato + s(o.d + 0.8) : lenta + s(o.l + 0.6);
    t += dura;
    return { de, q, cuenta, revela, voz, lenta, dato, dura };
  });
  const outro = { de: t, dura: s(d.outro + 1.6) };
  return { intro, obj, outro, total: t + outro.dura };
};

// La fuente se carga ANTES de dibujar el primer fotograma (si no, en Linux saldría otra letra).
if (typeof window !== "undefined" && typeof FontFace !== "undefined") {
  const espera = delayRender("Cargando Fredoka");
  const ff = new FontFace("Fredoka", `url(${staticFile("quiz/fredoka.ttf")}) format("truetype")`, { weight: "300 700" });
  ff.load().then((f) => { document.fonts.add(f); continueRender(espera); }).catch((e) => cancelRender(e));
}

// tamaño de letra para que un texto quepa en «ancho» píxeles (Fredoka negrita ≈ 0,62 em por letra)
const cabe = (txt: string, max: number, ancho: number) => Math.min(max, Math.floor(ancho / (0.62 * Math.max(1, txt.length))));

// ---------- piezas ----------
const Fuente: React.FC = () => (
  <style>{`@font-face{font-family:Fredoka;src:url(${staticFile("quiz/fredoka.ttf")}) format("truetype");font-weight:300 700;}`}</style>
);

const Bandera: React.FC<{ w?: number }> = ({ w = 120 }) => {
  const h = w * 0.58;
  return (
    <svg width={w} height={h} viewBox="0 0 190 110" style={{ borderRadius: 10, boxShadow: "0 4px 0 rgba(0,0,0,.25)" }}>
      {Array.from({ length: 13 }).map((_, i) => (
        <rect key={i} x={0} y={(i * 110) / 13} width={190} height={110 / 13 + 0.5} fill={i % 2 ? "#fff" : "#c8102e"} />
      ))}
      <rect x={0} y={0} width={80} height={59} fill="#0a3161" />
      {Array.from({ length: 20 }).map((_, i) => (
        <circle key={i} cx={9 + (i % 5) * 15.5 + (Math.floor(i / 5) % 2) * 7} cy={8 + Math.floor(i / 5) * 14} r={3} fill="#fff" />
      ))}
    </svg>
  );
};

const Fondo: React.FC<{ color: string }> = ({ color }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, ${color}ee 0%, ${color} 45%, #111 160%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.16 }}>
        {Array.from({ length: 26 }).map((_, i) => {
          const x = random(`x${i}`) * 1080;
          const y = ((random(`y${i}`) * 2100 - f * (0.6 + random(`v${i}`) * 1.4)) % 2100 + 2100) % 2100 - 90;
          const r = 14 + random(`r${i}`) * 46;
          return random(`k${i}`) > 0.5
            ? <circle key={i} cx={x} cy={y} r={r} fill="none" stroke="#fff" strokeWidth={8} />
            : <path key={i} d={`M ${x - r} ${y} L ${x + r} ${y} M ${x} ${y - r} L ${x} ${y + r}`} stroke="#fff" strokeWidth={9} strokeLinecap="round" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const Texto: React.FC<{ children: React.ReactNode; size: number; color?: string; borde?: number; style?: React.CSSProperties }> = ({
  children, size, color = "#fff", borde = 0, style,
}) => (
  <div
    style={{
      fontFamily: FUENTE, fontWeight: 700, fontSize: size, color, lineHeight: 1.05, textAlign: "center",
      WebkitTextStroke: borde ? `${borde}px ${TINTA}` : undefined, paintOrder: "stroke fill",
      textShadow: borde ? `0 ${borde * 0.8}px 0 ${TINTA}` : undefined, ...style,
    }}
  >
    {children}
  </div>
);

const Cabecera: React.FC<{ titulo: string; n?: number; total?: number }> = ({ titulo, n, total = 5 }) => (
  <div style={{ position: "absolute", top: 120, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22, background: "#fff", padding: "16px 34px", borderRadius: 999, border: `7px solid ${TINTA}`, boxShadow: `0 9px 0 ${TINTA}` }}>
      <Bandera w={96} />
      <Texto size={62} color={TINTA}>{titulo}</Texto>
    </div>
    {n !== undefined && (
      <div style={{ display: "flex", gap: 16 }}>
        {Array.from({ length: total }).map((_, i) => (
          <div key={i} style={{
            width: i === n ? 92 : 34, height: 34, borderRadius: 99, border: `5px solid ${TINTA}`,
            background: i < n ? "#ffd23f" : i === n ? "#fff" : "rgba(255,255,255,.35)",
            fontFamily: FUENTE, fontWeight: 700, fontSize: 24, color: TINTA, display: "flex", alignItems: "center", justifyContent: "center",
          }}>{i === n ? `${n + 1}/${total}` : ""}</div>
        ))}
      </div>
    )}
  </div>
);

const Confeti: React.FC<{ desde: number }> = ({ desde }) => {
  const f = useCurrentFrame() - desde;
  if (f < 0 || f > 60) return null;
  const colores = ["#ffd23f", "#ff5c8a", "#3a86ff", "#2ec4b6", "#fff", "#ff9f1c"];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {Array.from({ length: 70 }).map((_, i) => {
        const ang = random(`a${i}`) * Math.PI * 2;
        const vel = 14 + random(`s${i}`) * 26;
        const x = 540 + Math.cos(ang) * vel * f;
        const y = 1290 + Math.sin(ang) * vel * f * 0.8 + 0.9 * f * f;
        return <rect key={i} x={x} y={y} width={18} height={30} rx={4} fill={colores[i % colores.length]}
          transform={`rotate(${f * 14 + i * 37} ${x + 9} ${y + 15})`} opacity={interpolate(f, [40, 60], [1, 0], { extrapolateLeft: "clamp" })} />;
      })}
    </svg>
  );
};

const POSES: Record<string, Pose> = {
  señala: { bi: [-20, -8], bd: [118, 100], pi: [-12, -6], pd: [12, 6] },
  piensa: { bi: [-20, -8], bd: [60, -150], pi: [-12, -6], pd: [12, 6], inclina: -6 },
  celebra: { bi: [-125, -155], bd: [125, 155], pi: [-18, -8], pd: [18, 8] },
  saluda: { bi: [-20, -8], bd: [110, 160], pi: [-12, -6], pd: [12, 6] },
};

// ---------- una pregunta ----------
const Pregunta: React.FC<{ d: QuizDatos; i: number; t: ReturnType<typeof tiempos>["obj"][number] }> = ({ d, i, t }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = d.receta.objetos[i];
  const entra = spring({ frame: f, fps, config: { damping: 11, stiffness: 120 } });
  const flota = Math.sin(f / 14) * 12;
  const revelado = f >= t.revela;
  const sr = spring({ frame: f - t.revela, fps, config: { damping: 9, stiffness: 140 } });
  const enCuenta = f >= t.cuenta && !revelado;
  const restante = 3 - (f - t.cuenta) / fps;
  const num = Math.ceil(restante);
  const colorCuenta = num === 3 ? "#2ec4b6" : num === 2 ? "#ffd23f" : "#ff4d4d";
  const latido = 1 + 0.12 * Math.max(0, 1 - ((f - t.cuenta) % fps) / 8);
  const ejemplo = !!(o.ej && d.objetos[i].d) && f >= t.dato;
  const habla = f >= t.q && f < t.q + s(d.objetos[i].q);
  const pose = revelado ? POSES.celebra : enCuenta ? POSES.piensa : POSES.señala;

  return (
    <AbsoluteFill>
      <Fondo color={o.color} />
      {/* silueta: no se ve qué es hasta la respuesta */}
      <Cabecera titulo={d.receta.titulo} n={i} total={d.receta.objetos.length} />
      {/* tarjeta con el objeto */}
      <div style={{
        position: "absolute", left: 150, top: 430, width: 780, height: 720, background: "#fff", borderRadius: 60,
        border: `9px solid ${TINTA}`, boxShadow: `0 16px 0 ${TINTA}`, transform: `scale(${entra}) rotate(${(1 - entra) * -8}deg)`,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      }}>
        <Img src={staticFile(`quiz/${o.img}`)} style={{ width: 470, height: 470, transform: `translateY(${flota}px) scale(${revelado ? 1 + 0.08 * Math.sin(Math.min(1, (f - t.revela) / 10) * Math.PI) : 1})`, filter: d.receta.formato === "sombra" && !revelado ? "brightness(0)" : "drop-shadow(0 22px 18px rgba(0,0,0,.25))" }} />
        <Texto size={cabe(o.es, 78, 1400)} color={TINTA} style={{ marginTop: 16, letterSpacing: 2, padding: "0 30px" }}>{d.receta.formato === "sombra" && !revelado ? "¿ ? ?" : o.es.toUpperCase()}</Texto>
      </div>
      {/* cuenta atrás */}
      {enCuenta && (
        <div style={{ position: "absolute", top: 1195, width: "100%", display: "flex", justifyContent: "center" }}>
          <svg width={230} height={230} style={{ transform: `scale(${latido})` }}>
            <circle cx={115} cy={115} r={98} fill="#fff" stroke={TINTA} strokeWidth={9} />
            <circle cx={115} cy={115} r={80} fill="none" stroke={colorCuenta} strokeWidth={22} strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 80} strokeDashoffset={2 * Math.PI * 80 * (1 - restante / 3)} transform="rotate(-90 115 115)" />
            <text x={115} y={148} textAnchor="middle" fontFamily={FUENTE} fontWeight={700} fontSize={100} fill={TINTA}>{num}</text>
          </svg>
        </div>
      )}
      <Confeti desde={t.revela} />
      {/* respuesta */}
      {revelado && (
        <div style={{ position: "absolute", top: 1200, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
          <div style={{ transform: `scale(${sr})`, background: "#ffd23f", border: `9px solid ${TINTA}`, borderRadius: 40, padding: "6px 54px", boxShadow: `0 12px 0 ${TINTA}` }}>
            <Texto size={cabe(o.en, 150, 880)} color={TINTA}>{o.en.toUpperCase()}</Texto>
          </div>
          {ejemplo ? (
            <div style={{ width: 700, marginLeft: 260, background: "#fff", border: `7px solid ${TINTA}`, borderRadius: 36, padding: "18px 30px", boxShadow: `0 10px 0 ${TINTA}`, transform: `scale(${spring({ frame: f - t.dato, fps, config: { damping: 12 } })})` }}>
              <Texto size={cabe(o.ej!, 58, 1150)} color={TINTA}>{o.ej}</Texto>
              <Texto size={cabe(o.ej_es || "", 40, 1150)} color="#e2365b" style={{ marginTop: 10 }}>{o.ej_es}</Texto>
            </div>
          ) : <div style={{
            opacity: interpolate(f - t.revela, [8, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            background: f >= t.lenta ? "#fff" : "rgba(23,23,28,.82)", border: f >= t.lenta ? `6px solid ${TINTA}` : "6px solid transparent",
            borderRadius: 999, padding: "10px 38px",
            transform: `scale(${f >= t.lenta ? 1.12 + 0.05 * Math.sin((f - t.lenta) / 4) : 1})`,
          }}>
            {f >= t.lenta
              ? <Texto size={cabe("despacio: " + o.suena, 56, 800)} color={TINTA}>despacio: <span style={{ color: "#e2365b" }}>{o.suena}</span></Texto>
              : <Texto size={cabe("se pronuncia: " + o.suena, 52, 900)}>se pronuncia: <span style={{ color: "#ffd23f" }}>{o.suena}</span></Texto>}
          </div>}
        </div>
      )}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <Palo x={175} y={1770} t={0.72} pose={pose} cara={revelado ? "feliz" : "normal"} mira={1} habla={habla} />
      </svg>
      <Sequence from={0} durationInFrames={s(0.3)}><Audio src={staticFile(`${d.carpeta}/pop.wav`)} volume={0.7} /></Sequence>
      <Sequence from={t.q}><Audio src={staticFile(`${d.carpeta}/q${i + 1}.mp3`)} /></Sequence>
      {[0, 1, 2].map((k) => (
        <Sequence key={k} from={t.cuenta + k * fps} durationInFrames={s(0.3)}><Audio src={staticFile(`${d.carpeta}/tic.wav`)} volume={0.8} /></Sequence>
      ))}
      <Sequence from={t.revela} durationInFrames={s(0.6)}><Audio src={staticFile(`${d.carpeta}/ding.wav`)} volume={0.7} /></Sequence>
      <Sequence from={t.voz}><Audio src={staticFile(`${d.carpeta}/a${i + 1}.mp3`)} /></Sequence>
      <Sequence from={t.lenta}><Audio src={staticFile(`${d.carpeta}/l${i + 1}.mp3`)} /></Sequence>
      {o.ej && d.objetos[i].d ? <Sequence from={t.dato}><Audio src={staticFile(`${d.carpeta}/d${i + 1}.mp3`)} /></Sequence> : null}
    </AbsoluteFill>
  );
};

// ---------- inicio y final ----------
const Inicio: React.FC<{ d: QuizDatos }> = ({ d }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = spring({ frame: f, fps, config: { damping: 10 } });
  const objs = d.receta.objetos;
  return (
    <AbsoluteFill>
      <Fondo color={["#7c5cff", "#3a86ff", "#0fa451"][(d.receta.estilo || 0) % 3]} />
      <div style={{ position: "absolute", top: 230, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 30, transform: `scale(${e})` }}>
        <Bandera w={220} />
        <Texto size={128} borde={10}>¿Lo sabes en<br /><span style={{ color: "#ffd23f" }}>INGLÉS?</span></Texto>
        <div style={{ background: "#fff", border: `7px solid ${TINTA}`, borderRadius: 999, padding: "10px 40px", boxShadow: `0 9px 0 ${TINTA}` }}>
          <Texto size={58} color={TINTA}>{objs.length} preguntas · 3 segundos</Texto>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1010, width: "100%", display: "flex", justifyContent: "center", gap: 18 }}>
        {objs.map((o, i) => {
          const sp = spring({ frame: f - 8 - i * 4, fps, config: { damping: 9 } });
          return (
            <div key={i} style={{ width: 170, height: 170, borderRadius: 36, background: "#fff", border: `6px solid ${TINTA}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sp}) rotate(${(i - 2) * 5}deg)` }}>
              <Img src={staticFile(`quiz/${o.img}`)} style={{ width: 130, height: 130, filter: "brightness(0)", opacity: 0.85 }} />
            </div>
          );
        })}
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <Palo x={540} y={1720} t={0.85} pose={POSES.saluda} cara="feliz" habla={f < s(d.intro)} />
      </svg>
      <Audio src={staticFile(`${d.carpeta}/intro.mp3`)} />
    </AbsoluteFill>
  );
};

const Final: React.FC<{ d: QuizDatos }> = ({ d }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const objs = d.receta.objetos;
  return (
    <AbsoluteFill>
      <Fondo color={["#ff5c8a", "#ff9f1c", "#06a77d"][(d.receta.estilo || 0) % 3]} />
      <div style={{ position: "absolute", top: 190, width: "100%", transform: `scale(${spring({ frame: f, fps, config: { damping: 10 } })})` }}>
        <Texto size={120} borde={10}>¿Cuántas<br />acertaste?</Texto>
      </div>
      <div style={{ position: "absolute", top: 520, left: 140, width: 800, display: "flex", flexDirection: "column", gap: 18 }}>
        {objs.map((o, i) => {
          const sp = spring({ frame: f - 6 - i * 5, fps, config: { damping: 12 } });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, background: "#fff", border: `6px solid ${TINTA}`, borderRadius: 30, padding: "8px 26px", transform: `translateX(${(1 - sp) * 900}px)` }}>
              <Img src={staticFile(`quiz/${o.img}`)} style={{ width: 96, height: 96 }} />
              <Texto size={cabe(o.es, 48, 300)} color="#666" style={{ flex: 1, textAlign: "left" }}>{o.es}</Texto>
              <Texto size={cabe(o.en, 60, 380)} color={TINTA}>{o.en}</Texto>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1240, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <Texto size={56} borde={6}>Escríbelo en los comentarios</Texto>
        <div style={{ background: "#ff0000", border: `7px solid ${TINTA}`, borderRadius: 26, padding: "12px 46px", boxShadow: `0 9px 0 ${TINTA}`, transform: `scale(${1 + 0.05 * Math.sin(f / 5)})` }}>
          <Texto size={64}>SUSCRÍBETE</Texto>
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <Palo x={175} y={1780} t={0.7} pose={POSES.celebra} cara="feliz" habla={f < s(d.outro)} />
      </svg>
      <Audio src={staticFile(`${d.carpeta}/outro.mp3`)} />
    </AbsoluteFill>
  );
};

// ---------- vídeo completo ----------
export const Quiz: React.FC<{ d: QuizDatos }> = ({ d }) => {
  const t = tiempos(d);
  return (
    <AbsoluteFill style={{ background: "#111" }}>
      <Fuente />
      <Sequence durationInFrames={t.intro}><Inicio d={d} /></Sequence>
      {t.obj.map((o, i) => (
        <Sequence key={i} from={o.de} durationInFrames={o.dura}><Pregunta d={d} i={i} t={o} /></Sequence>
      ))}
      <Sequence from={t.outro.de} durationInFrames={t.outro.dura}><Final d={d} /></Sequence>
      {[...t.obj.map((o) => o.de), t.outro.de].map((b, k) => (
        <Sequence key={`w${k}`} from={Math.max(0, b - 7)} durationInFrames={s(0.4)}><Audio src={staticFile(`${d.carpeta}/whoosh.wav`)} volume={0.6} /></Sequence>
      ))}
      <Audio loop src={staticFile(`quiz/${d.receta.musica}`)}
        volume={(f) => (d.receta.vol ?? 1) * (t.obj.some((o) => f >= o.de + o.voz - 3 && f < o.de + o.dura) ? 0.025 : 0.07)} />
    </AbsoluteFill>
  );
};

export { DE_PIE };
