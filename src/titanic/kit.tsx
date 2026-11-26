// Escenarios, objetos y personajes del vídeo del Titanic. Lienzo de 1920x1080.
import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { Cara, DE_PIE, Palo, Pose, Ropa } from "../Palo";

export const LETRA = "'Arial Black', Arial, sans-serif";
export const T = "#17171c";
const lim = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

/** Va de a hasta b durante los primeros n fotogramas del plano. */
export const useVa = (a: number, b: number, n = 60, desde = 0) =>
  interpolate(useCurrentFrame(), [desde, desde + n], [a, b], lim);

// ───────── poses ─────────

export const anda = (f: number): Pose => {
  const s = Math.sin(f / 4);
  return { bi: [-30 * s - 8, -30 * s], bd: [30 * s + 8, 30 * s + 12], pi: [28 * s, 28 * s - 14 * Math.max(0, -s)], pd: [-28 * s, -28 * s - 14 * Math.max(0, s)] };
};
export const tirita = (f: number): Pose => {
  const j = Math.sin(f * 2.4) * 4;
  return { bi: [-30 + j, 105 + j], bd: [30 - j, -105 - j], pi: [-15 + j, 4], pd: [15 - j, -4], inclina: j };
};
export const SALUDA: Pose = { ...DE_PIE, bd: [120, 165] };
export const SENALA: Pose = { ...DE_PIE, bd: [92, 95] };
export const BRAZOS: Pose = { bi: [-140, -160], bd: [140, 160], pi: [-14, -8], pd: [14, 8] };
export const PIENSA: Pose = { ...DE_PIE, bd: [60, 200] };
export const AGARRA: Pose = { bi: [55, 80], bd: [75, 100], pi: [-12, -6], pd: [12, 6] };
export const SENTADO: Pose = { bi: [30, 80], bd: [55, 95], pi: [80, 5], pd: [100, 20], baja: 118 };

export type Gorro = "capitan" | "copa" | "gorra" | "mujer" | "cocinero" | "pelo";

type PersonaProps = {
  x: number; y: number; t?: number; pose?: Pose; cara?: Cara; ropa?: Ropa; mira?: number; habla?: boolean;
  gorro?: Gorro; chaleco?: boolean; palo?: boolean; borde?: boolean;
};

/** Palo (el protagonista) u otra persona (palo={false}) con su gorro. */
export const Persona: React.FC<PersonaProps> = ({ gorro, chaleco, palo = false, t = 1, x, y, pose = DE_PIE, ...r }) => {
  const sube = pose.baja ?? 0;
  return (
    <g>
      <Palo x={x} y={y} t={t} pose={pose} mascota={palo} {...r} />
      <g transform={`translate(${x} ${y}) scale(${t}) translate(0 ${sube})`} stroke={T} strokeWidth={8} strokeLinejoin="round">
        {chaleco && (
          <g fill="#ff8a2a">
            <rect x={-48} y={-268} width={42} height={92} rx={12} />
            <rect x={6} y={-268} width={42} height={92} rx={12} />
          </g>
        )}
        {gorro === "capitan" && <path d="M -62 -415 Q 0 -480 62 -415 L 74 -400 L -74 -400 Z" fill="#fff" />}
        {gorro === "copa" && <path d="M -78 -412 H -46 V -495 H 46 V -412 H 78" fill="#222" />}
        {gorro === "gorra" && <path d="M -64 -400 Q -50 -462 20 -452 Q 62 -446 66 -410 L 98 -396 Z" fill="#7b6a52" />}
        {gorro === "mujer" && (
          <g fill="#a4508b">
            <ellipse cx={0} cy={-412} rx={104} ry={18} />
            <path d="M -52 -415 Q 0 -490 52 -415 Z" />
          </g>
        )}
        {gorro === "cocinero" && <path d="M -48 -412 V -450 Q -90 -495 -35 -502 Q 0 -545 35 -502 Q 90 -495 48 -450 V -412 Z" fill="#fff" />}
        {gorro === "pelo" && <path d="M -68 -370 Q -75 -440 0 -434 Q 75 -440 68 -370 Q 40 -420 0 -408 Q -40 -420 -68 -370 Z" fill="#5a3a22" />}
      </g>
    </g>
  );
};

// ───────── cielo y mar ─────────

export const Fondo: React.FC<{ c: string; c2?: string }> = ({ c, c2 }) => {
  const id = `g${c}${c2 ?? c}`.replace(/#/g, "");
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c} />
          <stop offset="1" stopColor={c2 ?? c} />
        </linearGradient>
      </defs>
      <rect x={-600} y={-500} width={3120} height={2080} fill={`url(#${id})`} />
    </g>
  );
};

export const Estrellas: React.FC<{ n?: number }> = ({ n = 90 }) => {
  const f = useCurrentFrame();
  return (
    <g fill="#fff">
      {new Array(n).fill(0).map((_, i) => (
        <circle key={i} cx={random(`ex${i}`) * 2100 - 90} cy={random(`ey${i}`) * 600 - 40} r={1.5 + random(`er${i}`) * 3}
          opacity={0.45 + 0.45 * Math.sin(f / 9 + i)} />
      ))}
    </g>
  );
};

export const Noche: React.FC<{ dia?: boolean; alba?: boolean }> = ({ dia, alba }) => (
  <g>
    {dia ? <Fondo c="#7fc4f2" c2="#dff1fb" /> : alba ? <Fondo c="#5b6fb5" c2="#ffb26b" /> : <Fondo c="#070d26" c2="#24406e" />}
    {!dia && !alba && <Estrellas />}
  </g>
);

export const Mar: React.FC<{ y?: number; color?: string; olas?: number }> = ({ y = 760, color = "#12305a", olas = 8 }) => {
  const f = useCurrentFrame();
  const linea = (dy: number, v: number) => {
    let d = `M -600 ${y + dy}`;
    for (let x = -600; x <= 2520; x += 120) d += ` Q ${x + 60} ${y + dy + Math.sin(x / 190 + f / v) * olas} ${x + 120} ${y + dy}`;
    return d;
  };
  return (
    <g>
      <path d={`${linea(0, 13)} L 2640 1600 L -600 1600 Z`} fill={color} />
      <path d={linea(70, 11)} stroke="#ffffff" strokeOpacity={0.14} strokeWidth={7} fill="none" />
      <path d={linea(180, 9)} stroke="#ffffff" strokeOpacity={0.1} strokeWidth={9} fill="none" />
    </g>
  );
};

/** El Titanic de perfil. (x, y) = centro en la línea de flotación. */
export const Barco: React.FC<{ x: number; y: number; s?: number; ang?: number; luces?: boolean; humo?: boolean }> =
  ({ x, y, s = 1, ang = 0, luces = true, humo = true }) => {
    const f = useCurrentFrame();
    return (
      <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`} stroke={T} strokeWidth={7} strokeLinejoin="round">
        <path d="M -560 -300 V -130 M 540 -330 V -120" strokeWidth={9} fill="none" />
        <path d="M -560 -300 L -300 -210 M -560 -300 L 540 -330" strokeWidth={3} fill="none" />
        {[-250, -90, 70, 230].map((px) => (
          <g key={px}>
            <path d={`M ${px} -175 L ${px + 14} -300 h 66 L ${px + 66} -175 Z`} fill="#e7a33b" />
            <path d={`M ${px + 11} -272 L ${px + 14} -300 h 66 l -3 28 Z`} fill="#222" />
            {humo && [0, 1, 2].map((i) => {
              const p = ((f + i * 16 + px) % 48) / 48;
              return <circle key={i} cx={px + 45 - p * 150} cy={-320 - p * 90} r={16 + p * 30} fill="#8d97a8" opacity={0.55 * (1 - p)} stroke="none" />;
            })}
          </g>
        ))}
        <path d="M -390 -120 V -178 H 370 V -120 Z" fill="#f2f0e9" />
        <path d="M -620 -125 L 640 -125 L 560 60 L -540 60 Z" fill="#1c1c22" />
        <path d="M -605 -98 L 628 -98" stroke="#f2f0e9" strokeWidth={9} />
        <path d="M -556 22 L 578 22 L 560 60 L -540 60 Z" fill="#a8322b" />
        {luces && (
          <g fill="#ffd96a" stroke="none">
            {new Array(22).fill(0).map((_, i) => <rect key={i} x={-375 + i * 33} y={-160} width={16} height={18} />)}
            {new Array(34).fill(0).map((_, i) => <circle key={`b${i}`} cx={-540 + i * 32} cy={-60} r={7} />)}
            {new Array(30).fill(0).map((_, i) => <circle key={`c${i}`} cx={-480 + i * 32} cy={-26} r={6} />)}
          </g>
        )}
      </g>
    );
  };

export const Iceberg: React.FC<{ x: number; y: number; s?: number; oscuro?: boolean }> = ({ x, y, s = 1, oscuro }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={T} strokeWidth={7} strokeLinejoin="round">
    <path d="M -280 0 L -170 -170 L -110 -140 L -20 -330 L 60 -220 L 110 -250 L 270 0 Z" fill={oscuro ? "#46618c" : "#e8f5ff"} />
    <path d="M -20 -330 L 10 -150 L -50 0 H 120 L 60 -220 Z" fill={oscuro ? "#3a5179" : "#bcdcf5"} stroke="none" />
  </g>
);

export const Bote: React.FC<{ x: number; y: number; s?: number; gente?: number; vuelto?: boolean; cuerdas?: boolean }> =
  ({ x, y, s = 1, gente = 0, vuelto, cuerdas }) => {
    const f = useCurrentFrame();
    const mece = Math.sin(f / 14 + x) * 6;
    return (
      <g transform={`translate(${x} ${y + (cuerdas ? 0 : mece)}) scale(${s})`} stroke={T} strokeWidth={8} strokeLinejoin="round">
        {cuerdas && <path d="M -190 -10 V -900 M 190 -10 V -900" strokeWidth={9} stroke="#c8b48a" />}
        {new Array(gente).fill(0).map((_, i) => {
          const px = -170 + (i % 8) * 48 + (i >= 8 ? 24 : 0);
          const py = -52 - (i >= 8 ? 34 : 0);
          return <g key={i}><circle cx={px} cy={py} r={25} fill="#fff" /><circle cx={px - 7} cy={py - 3} r={3} fill={T} stroke="none" /><circle cx={px + 9} cy={py - 3} r={3} fill={T} stroke="none" /></g>;
        })}
        <path d={vuelto ? "M -250 40 Q -200 -60 0 -62 Q 200 -60 250 40 Z" : "M -250 -35 H 250 Q 215 65 120 70 H -120 Q -215 65 -250 -35 Z"} fill="#b98a55" />
        <path d={vuelto ? "M -220 6 H 220" : "M -232 -2 H 232"} strokeWidth={6} fill="none" />
      </g>
    );
  };

// ───────── lugares ─────────

export const Cubierta: React.FC<{ alba?: boolean; ang?: number; children?: React.ReactNode }> = ({ alba, ang = 0, children }) => (
  <g>
    <Noche alba={alba} />
    <Mar y={640} />
    <g transform={`rotate(${ang} 960 900)`}>
      <rect x={-600} y={900} width={3120} height={700} fill="#9a6c40" />
      {new Array(22).fill(0).map((_, i) => <path key={i} d={`M ${-500 + i * 150} 900 L ${-700 + i * 175} 1300`} stroke="#6f4a29" strokeWidth={6} />)}
      <g stroke="#e9e4d8" strokeWidth={14}>
        <path d="M -600 700 H 2520" />
        <path d="M -600 780 H 2520 M -600 840 H 2520" strokeWidth={6} />
        {new Array(16).fill(0).map((_, i) => <path key={i} d={`M ${-420 + i * 190} 700 V 900`} />)}
      </g>
      {children}
    </g>
  </g>
);

export const Camarote: React.FC = () => (
  <g stroke={T} strokeWidth={8} strokeLinejoin="round">
    <Fondo c="#8a5b3d" c2="#6d452d" />
    <rect x={-600} y={900} width={3120} height={700} fill="#53331f" />
    <circle cx={420} cy={340} r={125} fill="#0b1738" stroke="#d9b45a" strokeWidth={30} />
    <circle cx={390} cy={310} r={4} fill="#fff" stroke="none" />
    <circle cx={460} cy={370} r={4} fill="#fff" stroke="none" />
    <g fill="#b98a55">
      <rect x={1150} y={560} width={60} height={350} />
      <rect x={1180} y={780} width={640} height={50} />
      <rect x={1780} y={700} width={50} height={200} />
    </g>
    <rect x={1200} y={715} width={590} height={75} rx={30} fill="#e9eef7" />
    <circle cx={980} cy={230} r={150} fill="#ffd96a" opacity={0.18} stroke="none" />
    <circle cx={980} cy={230} r={40} fill="#ffe9a8" />
  </g>
);

export const Pasillo: React.FC = () => (
  <g stroke={T} strokeWidth={8}>
    <Fondo c="#c9bda6" c2="#a89b83" />
    <rect x={-600} y={900} width={3120} height={700} fill="#6d5a45" />
    {[40, 420, 1340, 1720].map((x) => (
      <g key={x}>
        <rect x={x} y={300} width={220} height={600} fill="#8d6a48" />
        <circle cx={x + 180} cy={620} r={14} fill="#e7c15a" />
      </g>
    ))}
    <path d="M 760 900 h 80 v -90 h 80 v -90 h 80 v -90 h 80 v -90 h 80 v 360 Z" fill="#7b5c40" />
    <path d="M -600 220 H 2520" strokeWidth={26} stroke="#7d7466" />
  </g>
);

export const Salon: React.FC = () => (
  <g stroke={T} strokeWidth={8} strokeLinejoin="round">
    <Fondo c="#5b2330" c2="#8a3b45" />
    <rect x={-600} y={900} width={3120} height={700} fill="#3d2418" />
    {[140, 560, 1360, 1780].map((x) => <rect key={x} x={x - 40} y={120} width={80} height={780} fill="#e7c15a" />)}
    <path d="M 960 0 V 130" />
    <path d="M 830 180 Q 960 130 1090 180 Q 960 260 830 180 Z" fill="#ffe9a8" />
    {[860, 920, 980, 1040].map((x) => <circle key={x} cx={x} cy={250} r={14} fill="#fff6cf" />)}
  </g>
);

export const Radio: React.FC<{ encendida?: boolean }> = ({ encendida = true }) => {
  const f = useCurrentFrame();
  return (
    <g stroke={T} strokeWidth={8} strokeLinejoin="round">
      <Fondo c="#3a4a5c" c2="#26323f" />
      <rect x={-600} y={900} width={3120} height={700} fill="#1c242e" />
      <rect x={880} y={620} width={820} height={50} fill="#8d6a48" />
      <path d="M 920 670 V 900 M 1660 670 V 900" strokeWidth={26} />
      <rect x={1180} y={390} width={420} height={230} rx={20} fill="#6f7f8f" />
      {[1260, 1390, 1520].map((x) => <circle key={x} cx={x} cy={470} r={42} fill="#e9eef7" />)}
      <circle cx={1260} cy={565} r={18} fill={encendida && f % 16 < 8 ? "#5dff7a" : "#2c3a30"} />
      <path d="M 960 590 h 110 l 20 30 h -150 Z" fill="#222" />
      {encendida && [0, 1, 2].map((i) => {
        const p = ((f + i * 10) % 30) / 30;
        return <path key={i} d={`M 1390 ${340 - p * 190} q ${-90 - p * 90} ${-50} ${-180 - p * 180} 0`} transform={`translate(${90 + p * 90} 0)`} fill="none" stroke="#9fe0ff" strokeWidth={12} opacity={1 - p} />;
      })}
    </g>
  );
};

export const Puerto: React.FC<{ x?: number }> = ({ x = 1060 }) => (
  <g>
    <Noche dia />
    <circle cx={260} cy={190} r={80} fill="#ffe27a" />
    <Barco x={x} y={800} s={1.15} />
    <Mar y={810} color="#2f7fc4" />
    <path d="M -600 900 H 2520 V 1600 H -600 Z" fill="#8b7a66" stroke={T} strokeWidth={8} />
  </g>
);

/** El casco cortado: 16 compartimentos que se llenan. */
export const Casco: React.FC<{ llenos: number; en?: number; marca?: number }> = ({ llenos, en = 0, marca }) => {
  const f = useCurrentFrame();
  return (
    <g stroke={T} strokeWidth={8} strokeLinejoin="round">
      <Fondo c="#0b1f3f" c2="#0b1f3f" />
      <path d="M 100 360 H 1820 L 1700 700 H 220 Z" fill="#e9e4d8" />
      {new Array(16).fill(0).map((_, i) => {
        const x = 240 + i * 90;
        const lleno = i >= 16 - llenos ? interpolate(f, [en + (15 - i) * 7, en + (15 - i) * 7 + 18], [0, 1], lim) : 0;
        return (
          <g key={i}>
            <rect x={x} y={480} width={90} height={210} fill="#fff" />
            <rect x={x} y={690 - 200 * lleno} width={90} height={200 * lleno} fill="#2f7ff0" stroke="none" />
            <text x={x + 45} y={525} textAnchor="middle" fontFamily={LETRA} fontSize={30} fill={T} stroke="none">{16 - i}</text>
          </g>
        );
      })}
      {marca !== undefined && <rect x={240 + (16 - marca) * 90} y={470} width={marca * 90} height={230} fill="none" stroke="#ffd83d" strokeWidth={16} />}
      <Mar y={760} color="#173a6b" />
    </g>
  );
};

// ───────── objetos ─────────

export const Billete: React.FC<{ x: number; y: number; s?: number; clase?: string; gira?: number }> = ({ x, y, s = 1, clase = "3.ª CLASE", gira = -8 }) => (
  <g transform={`translate(${x} ${y}) rotate(${gira}) scale(${s})`} stroke={T} strokeWidth={9} strokeLinejoin="round">
    <path d="M -260 -130 H 260 V -35 Q 220 0 260 35 V 130 H -260 V 35 Q -220 0 -260 -35 Z" fill="#f6e7bd" />
    <g fontFamily={LETRA} textAnchor="middle" stroke="none" fill={T}>
      <text y={-62} fontSize={38}>R.M.S. TITANIC</text>
      <text y={28} fontSize={66} fill="#a8322b">{clase}</text>
      <text y={96} fontSize={30}>SOUTHAMPTON → NUEVA YORK</text>
    </g>
  </g>
);

export const Reloj: React.FC<{ x: number; y: number; h: number; m: number; s?: number; texto?: string }> = ({ x, y, h, m, s = 1, texto }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={T} strokeLinecap="round">
    <circle r={190} fill="#fff" strokeWidth={18} />
    {new Array(12).fill(0).map((_, i) => <path key={i} d="M 0 -170 V -148" transform={`rotate(${i * 30})`} strokeWidth={9} />)}
    <path d="M 0 0 V -90" transform={`rotate(${(h % 12) * 30 + m / 2})`} strokeWidth={18} />
    <path d="M 0 0 V -140" transform={`rotate(${m * 6})`} strokeWidth={11} />
    <circle r={14} fill={T} />
    {texto && <text y={290} textAnchor="middle" fontFamily={LETRA} fontSize={84} fill="#fff" stroke={T} strokeWidth={14} paintOrder="stroke">{texto}</text>}
  </g>
);

export const Texto: React.FC<{ x?: number; y: number; tam?: number; color?: string; children: React.ReactNode }> = ({ x = 960, y, tam = 90, color = "#fff", children }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={LETRA} fontSize={tam} fill={color} stroke={T} strokeWidth={tam * 0.16} paintOrder="stroke" strokeLinejoin="round">{children}</text>
);

/** Número que va subiendo. */
export const Cifra: React.FC<{ n: number; x?: number; y: number; tam?: number; color?: string; antes?: string; despues?: string }> =
  ({ n, antes = "", despues = "", ...r }) => {
    const v = Math.round(useVa(0, n, 28));
    return <Texto {...r}>{antes}{v.toLocaleString("de-DE")}{despues}</Texto>;
  };

/** Rejilla de personitas; las primeras «vivos» van en amarillo y el resto apagadas. */
export const Gente: React.FC<{ total: number; vivos?: number; x?: number; y?: number; col?: number; paso?: number; color?: string; apaga?: boolean }> =
  ({ total, vivos, x = 960, y = 250, col = 10, paso = 90, color = "#ffd83d", apaga }) => {
    const f = useCurrentFrame();
    const x0 = x - ((col - 1) * paso) / 2;
    return (
      <g stroke={T} strokeWidth={5}>
        {new Array(total).fill(0).map((_, i) => {
          if (f < i * (24 / total)) return null;
          const si = vivos === undefined || i < vivos;
          const c = !apaga && vivos === undefined ? color : si ? color : "#5b6477";
          const px = x0 + (i % col) * paso;
          const py = y + Math.floor(i / col) * paso * 1.25;
          return (
            <g key={i} transform={`translate(${px} ${py}) scale(${paso / 90})`} fill={c}>
              <circle cy={-26} r={17} />
              <path d="M -24 42 Q -26 -6 0 -6 Q 26 -6 24 42 Z" />
            </g>
          );
        })}
      </g>
    );
  };

export const Cohete: React.FC<{ x: number; en?: number }> = ({ x, en = 0 }) => {
  const f = useCurrentFrame() - en;
  if (f < 0) return null;
  const sube = interpolate(f, [0, 18], [800, 230 + random(`co${x}`) * 120], lim);
  const abre = interpolate(f, [18, 40], [0, 1], lim);
  return (
    <g stroke="#fff" strokeLinecap="round">
      {f < 18 ? (
        <path d={`M ${x} ${sube} v 70`} strokeWidth={10} />
      ) : (
        <g opacity={1 - abre * 0.6}>
          {new Array(14).fill(0).map((_, i) => (
            <path key={i} d={`M 0 ${-30 - abre * 90} v ${-40}`} transform={`translate(${x} ${sube}) rotate(${(i * 360) / 14})`} strokeWidth={11} />
          ))}
          <circle cx={x} cy={sube} r={24} fill="#fff" />
        </g>
      )}
    </g>
  );
};

export const Notas: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  return (
    <g fill="#ffd83d" stroke={T} strokeWidth={5}>
      {[0, 1, 2, 3].map((i) => {
        const p = ((f + i * 14) % 56) / 56;
        return (
          <g key={i} transform={`translate(${x + i * 90 - 130 + Math.sin(p * 6) * 30} ${y - p * 220})`} opacity={1 - p}>
            <ellipse rx={22} ry={16} />
            <path d="M 20 0 V -80 q 40 10 30 40" fill="none" stroke="#ffd83d" strokeWidth={9} />
          </g>
        );
      })}
    </g>
  );
};

export const Violin: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-25)`} stroke={T} strokeWidth={7}>
      <path d="M 0 -50 Q 45 -55 30 -10 Q 55 40 0 48 Q -55 40 -30 -10 Q -45 -55 0 -50 Z" fill="#a45a2a" />
      <path d="M 0 -50 V -125" strokeWidth={14} />
      <path d={`M ${-80 + Math.sin(f / 4) * 25} 12 h 150`} stroke="#e9e4d8" strokeWidth={9} />
    </g>
  );
};

export const Burbuja: React.FC<{ x: number; y: number; texto: string; tam?: number }> = ({ x, y, texto, tam = 56 }) => {
  const w = texto.length * tam * 0.68 + 70;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M ${-w / 2} -60 H ${w / 2} V 55 H -20 L -70 115 L -60 55 H ${-w / 2} Z`} fill="#fff" stroke={T} strokeWidth={9} strokeLinejoin="round" />
      <text y={tam * 0.34} textAnchor="middle" fontFamily={LETRA} fontSize={tam} fill={T}>{texto}</text>
    </g>
  );
};

export const Gotas: React.FC<{ x: number; y: number; n?: number }> = ({ x, y, n = 14 }) => {
  const f = useCurrentFrame();
  return (
    <g fill="#8fd0ff" stroke={T} strokeWidth={3}>
      {new Array(n).fill(0).map((_, i) => {
        const p = ((f + i * 5) % 30) / 30;
        return <circle key={i} cx={x + (random(`go${i}`) - 0.5) * 420 * (0.4 + p)} cy={y - Math.sin(p * Math.PI) * (60 + random(`gh${i}`) * 90)} r={9} opacity={1 - p} />;
      })}
    </g>
  );
};
