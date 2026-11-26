// Los planos del vídeo, en orden. Cada uno empieza cuando la voz dice su palabra ancla
// (párrafo del guion, palabra) y dura hasta que empieza el siguiente.
import React from "react";
import { useCurrentFrame } from "remotion";
import { DE_PIE } from "../Palo";
import { Nieve, Rotulo } from "../Video";
import * as K from "./kit";

export type Plano = { p: number; a: string; cam?: [number, number, number]; C: React.FC };

export const Camara = React.createContext("");

const lista: Plano[] = [];
/** p = párrafo, a = palabra ancla ("" = principio; "dos#2" = la segunda vez), cam = [x, y, zoom]. */
const P = (p: number, a: string, C: React.FC, cam?: [number, number, number]) => lista.push({ p, a, C, cam });

const R: React.FC<{ y?: number; x?: number; t: string; f?: string; tam?: number; en?: number; color?: string }> =
  ({ y = 170, x = 960, t, f, tam = 70, en = 4, color }) => (
    <g transform={React.useContext(Camara)}><Rotulo en={en} x={x} y={y} texto={t} fondo={f} tam={tam} color={color} /></g>
  );

const MarBarco: React.FC<{ x?: number; ang?: number; y?: number; s?: number; luces?: boolean; children?: React.ReactNode }> =
  ({ x = 960, ang = 0, y = 760, s = 1, luces = true, children }) => (
    <g>
      <K.Noche />
      <K.Barco x={x} y={y} ang={ang} s={s} luces={luces} />
      <K.Mar y={780} />
      {children}
    </g>
  );

const f = () => useCurrentFrame();

// ───────── 1. El gancho ─────────
P(0, "", () => <g><MarBarco x={K.useVa(700, 900, 120)} /><K.Reloj x={1580} y={260} h={11} m={40} s={0.8} /></g>);
P(0, "medio", () => <g><K.Noche /><K.Barco x={960} y={790} s={0.35} /><K.Mar y={795} /><R t="OCÉANO ATLÁNTICO" /></g>);
P(0, "bajo", () => <g><K.Camarote /><K.Persona palo x={760} y={910} t={1.2} cara="susto" /><R t="¡CRAAAC!" x={1500} y={300} tam={100} f="#9fd0ff" /></g>, [760, 700, 1.25]);
P(0, "nadie", () => <g><K.Camarote /><K.Persona palo x={760} y={910} t={1.2} cara="tranquilo" /></g>);
P(1, "", () => <g><MarBarco /><K.Reloj x={400} y={300} h={Math.floor(K.useVa(11.7, 14.3, 80))} m={40} s={0.7} /><R x={1300} t="2 H 40 MIN" /></g>);
P(1, "barco", () => <MarBarco ang={K.useVa(0, 9, 90)} y={K.useVa(760, 860, 90)} />, [1000, 600, 1.3]);
P(1, "fondo", () => <g><K.Fondo c="#123a63" c2="#02060f" /><K.Barco x={960} y={K.useVa(400, 850, 70)} s={0.7} ang={14} luces={false} humo={false} /></g>);
P(2, "", () => <g><K.Fondo c="#101b38" /><K.Gente total={60} col={12} paso={105} y={270} color="#fff" /><K.Cifra n={2200} y={170} tam={110} despues=" PERSONAS" /></g>);
P(2, "solo", () => <g><K.Fondo c="#101b38" /><K.Gente total={60} vivos={19} apaga col={12} paso={105} y={270} /><K.Cifra n={700} y={170} tam={110} color="#ffd83d" antes="SOLO " /></g>);
P(3, "", () => <g><K.Cubierta><K.Persona palo x={960} y={940} t={1.5} pose={K.PIENSA} cara="susto" /></K.Cubierta></g>);
P(3, "serías", () => <g><K.Cubierta><K.Persona palo x={960} y={940} t={1.5} cara="susto" /></K.Cubierta><R t="¿SERÍAS UNA DE ELLAS?" y={110} tam={72} /></g>, [960, 650, 1.2]);

// ───────── 2. Subes a bordo ─────────
P(4, "", () => <g><K.Puerto /><K.Persona palo x={K.useVa(-100, 380, 90)} y={940} pose={K.anda(f())} mira={1} cara="feliz" /><R t="10 DE ABRIL DE 1912" /></g>);
P(4, "puerto", () => <g><K.Puerto /><K.Persona palo x={380} y={940} cara="feliz" /><R t="SOUTHAMPTON" /></g>, [620, 700, 1.35]);
P(4, "delante", () => <g><K.Puerto x={960} /><R t="TITANIC" tam={120} y={230} f="#fff" /></g>, [960, 640, 1.15]);
P(4, "rumbo", () => <g><K.Fondo c="#2f7fc4" /><path d="M 1450 150 q 200 80 150 330 l 90 160 v 300 h 330 V 100 Z M 120 120 q 220 40 200 230 q 60 190 -80 330 l -250 40 V 100 Z" fill="#d8c48f" stroke={K.T} strokeWidth={9} /><path d="M 1520 480 Q 960 250 300 450" stroke="#fff" strokeWidth={12} strokeDasharray="30 26" fill="none" /><K.Barco x={K.useVa(1400, 520, 100)} y={560} s={0.22} /><R x={1500} y={800} t="SOUTHAMPTON" tam={46} f="#fff" /><R x={360} y={800} t="NUEVA YORK" tam={46} /></g>);
P(4, "primer", () => <g><K.Puerto x={K.useVa(960, 700, 70)} /><R t="PRIMER VIAJE" /></g>);
P(5, "", () => <g><K.Noche dia /><K.Barco x={960} y={760} s={1.6} /><K.Mar y={780} color="#2f7fc4" /><K.Persona palo x={170} y={1000} t={0.75} cara="susto" mira={1} /><R t="¡ENORME!" /></g>);
P(5, "cuatro", () => <g><K.Noche dia /><K.Barco x={960} y={900} s={1.7} /><K.Mar y={960} color="#2f7fc4" /><R t="4 CHIMENEAS" y={140} /></g>, [960, 500, 1.2]);
P(5, "gran", () => <g><K.Salon /><path d="M 520 900 h 90 v -70 h 90 v -70 h 90 v -70 h 340 v 70 h 90 v 70 h 90 v 70 h 90 Z" fill="#caa06a" stroke={K.T} strokeWidth={9} /><K.Persona x={960} y={620} t={0.8} gorro="mujer" cara="feliz" /><R t="GRAN ESCALERA" y={150} /></g>);
P(5, "comedores", () => <g><K.Salon />{[430, 960, 1490].map((x, i) => <g key={x}><K.Persona x={x - 130} y={940} t={0.7} pose={K.SENTADO} gorro={i % 2 ? "mujer" : "copa"} cara="feliz" mira={1} /><path d={`M ${x - 70} 790 h 200 M ${x + 30} 790 v 130`} stroke="#fff" strokeWidth={26} /><circle cx={x + 30} cy={755} r={22} fill="#ffd96a" /></g>)}<R t="COMEDORES DE LUJO" y={380} /></g>);
P(6, "", () => <g><K.Fondo c="#1d3357" /><K.Persona palo x={520} y={960} t={1.35} pose={K.AGARRA} cara="normal" mira={1} /><K.Billete x={1230} y={500} s={1.2} clase="¿CLASE?" /></g>);
P(6, "billete", () => <g><K.Fondo c="#1d3357" /><K.Billete x={960} y={500} s={K.useVa(1.4, 2, 50)} clase="¿CLASE?" gira={-4} /></g>);
P(7, "", () => <g><K.Salon /><K.Persona x={700} y={920} gorro="copa" cara="feliz" /><K.Persona x={1200} y={920} gorro="mujer" cara="tranquilo" /><R t="1.ª CLASE" /></g>);
P(7, "millonarios", () => <g><K.Salon /><K.Persona x={960} y={940} t={1.4} gorro="copa" cara="feliz" pose={K.SALUDA} /><R t="MILLONARIOS" y={90} /></g>, [960, 600, 1.15]);
P(7, "segunda", () => <g><K.Pasillo /><K.Persona x={560} y={920} gorro="gorra" /><K.Persona x={960} y={920} gorro="mujer" cara="feliz" /><K.Persona x={1330} y={920} t={0.65} gorro="pelo" cara="feliz" /><R t="2.ª CLASE" /></g>);
P(7, "familias", () => <g><K.Pasillo /><K.Persona x={760} y={940} gorro="gorra" cara="feliz" /><K.Persona x={1020} y={940} t={0.65} gorro="pelo" cara="feliz" /><K.Persona x={1240} y={940} gorro="mujer" cara="feliz" /><R t="FAMILIAS" /></g>, [1000, 700, 1.3]);
P(7, "tercera", () => <g><K.Pasillo />{[260, 560, 860, 1160, 1460, 1700].map((x, i) => <K.Persona key={x} borde={false} x={x} y={920 + (i % 2) * 40} t={i % 3 === 2 ? 0.55 : 0.85} gorro={i % 2 ? "mujer" : "gorra"} />)}<R t="3.ª CLASE" /></g>);
P(7, "buscan", () => <g><K.Cubierta><K.Persona x={600} y={940} gorro="gorra" cara="feliz" pose={K.SENALA} mira={1} /><K.Persona x={880} y={940} t={0.65} gorro="pelo" cara="feliz" mira={1} /></K.Cubierta><R x={1300} y={300} t="UNA VIDA NUEVA" /></g>);
P(8, "", () => <g><K.Fondo c="#1d3357" /><K.Persona palo x={620} y={960} t={1.4} pose={K.AGARRA} mira={1} /><K.Billete x={1180} y={560} /></g>);
P(8, "noche", () => <g><K.Fondo c="#0a1128" /><K.Billete x={960} y={500} s={K.useVa(1.5, 2.1, 70)} /></g>);
P(9, "", () => <g><K.Cubierta><K.Persona palo x={560} y={940} pose={K.PIENSA} cara="normal" mira={1} /></K.Cubierta><R x={1250} t="OTRO DETALLE" /></g>);
P(9, "veinte", () => <g><K.Fondo c="#101b38" />{new Array(20).fill(0).map((_, i) => f() > i * 1.5 && <K.Bote key={i} x={320 + (i % 5) * 320} y={380 + Math.floor(i / 5) * 150} s={0.5} />)}<K.Cifra n={20} y={200} tam={120} despues=" BOTES" /></g>);
P(9, "caben", () => <g><K.Fondo c="#101b38" /><K.Bote x={960} y={720} s={2} gente={14} /><K.Cifra n={1178} y={300} tam={170} color="#ffd83d" despues=" PLAZAS" /></g>);
P(9, "bordo", () => <g><K.Fondo c="#101b38" /><K.Gente total={44} vivos={23} apaga col={11} paso={110} y={330} /><R t="SOIS MUCHAS MÁS" /></g>);
P(10, "", () => <g><K.Fondo c="#3a2f4f" /><K.Persona palo x={960} y={960} t={1.5} pose={K.PIENSA} cara="susto" /><R t="¿ERA ILEGAL?" /></g>);
P(10, "no", () => <g><K.Fondo c="#3a2f4f" /><K.Texto y={640} tam={420} color="#ff5a4d">NO</K.Texto></g>);
P(10, "ley", () => <g><K.Fondo c="#3a2f4f" /><rect x={660} y={150} width={600} height={760} rx={24} fill="#f6e7bd" stroke={K.T} strokeWidth={10} />{[380, 450, 520, 590, 660, 730].map((y) => <path key={y} d={`M 740 ${y} h 440`} stroke="#8b7a55" strokeWidth={16} />)}<K.Texto y={280} tam={70}>LA LEY</K.Texto><R y={820} t="EXIGÍA MENOS" f="#ff9d1f" tam={56} en={30} /></g>);

// ───────── 3. Los avisos ─────────
P(11, "", () => <g><MarBarco x={K.useVa(800, 1000, 140)} /><R t="14 DE ABRIL" /></g>, [960, 650, 1.1]);
P(12, "", () => <g><K.Radio /><K.Persona x={760} y={920} pose={K.AGARRA} gorro="pelo" mira={1} /><R x={560} t="LA RADIO" /></g>);
P(12, "varios", () => <g><K.Radio />{[0, 1, 2].map((i) => f() > i * 14 && <R key={i} x={500 + i * 70} y={260 + i * 170} t="⚠ AVISO" f="#ff9d1f" en={i * 14} />)}</g>);
P(12, "todos", () => <g><K.Radio /><K.Persona x={720} y={930} t={1.15} pose={K.AGARRA} gorro="pelo" cara="susto" mira={1} /></g>, [900, 600, 1.35]);
P(12, "hay", () => <g><K.Noche /><K.Iceberg x={1100} y={800} /><K.Mar y={780} /><R t="¡HIELO DELANTE!" f="#9fd0ff" /></g>);
P(12, "grandes", () => <g><K.Noche /><K.Iceberg x={300} y={790} s={0.6} /><K.Iceberg x={900} y={800} s={0.9} /><K.Iceberg x={1550} y={790} s={0.7} /><K.Mar y={780} /><R t="CAMPOS DE HIELO" /></g>);
P(13, "", () => <MarBarco x={K.useVa(200, 1000, 100)}><R t="NO FRENA" f="#ff5a4d" color="#fff" /></MarBarco>);
P(13, "veintidós", () => <g><K.Fondo c="#101b38" /><path d="M 560 700 A 400 400 0 0 1 1360 700" fill="none" stroke="#fff" strokeWidth={60} /><path d="M 960 700 L 960 360" transform={`rotate(${K.useVa(-85, 48, 35)} 960 700)`} stroke="#ff5a4d" strokeWidth={28} strokeLinecap="round" /><circle cx={960} cy={700} r={40} fill="#fff" /><K.Texto y={880} tam={100}>22 NUDOS</K.Texto></g>);
P(13, "cuarenta", () => <g><K.Noche /><K.Barco x={K.useVa(500, 1300, 80)} y={760} /><K.Mar y={780} olas={18} /><K.Gotas x={1500} y={780} /><R t="≈ 40 KM/H" /></g>, [1100, 650, 1.15]);
P(14, "", () => <g><K.Noche /><K.Mar y={720} /><Nieve n={25} /><R t="NOCHE HELADA" /></g>);
P(14, "luna", () => <g><K.Noche /><circle cx={960} cy={380} r={120} fill="none" stroke="#fff" strokeWidth={9} strokeDasharray="24 22" /><path d="M 830 510 L 1090 250" stroke="#ff5a4d" strokeWidth={26} strokeLinecap="round" /><K.Mar y={760} /><R t="SIN LUNA" /></g>);
P(14, "mar", () => <g><K.Noche /><K.Mar y={620} olas={0} /><K.Barco x={960} y={600} s={0.45} /><g transform="translate(0 1200) scale(1 -1)" opacity={0.25}><K.Barco x={960} y={560} s={0.45} humo={false} /></g><R t="COMO UN ESPEJO" /></g>);
P(14, "espejo", () => <g><K.Noche /><K.Mar y={620} olas={0} /><K.Barco x={960} y={600} s={0.8} /><g transform="translate(0 1260) scale(1 -1)" opacity={0.3}><K.Barco x={960} y={600} s={0.8} humo={false} /></g></g>);
P(14, "sin", () => <g><K.Noche /><K.Iceberg x={520} y={720} /><K.Mar y={700} olas={22} /><K.Gotas x={520} y={700} /><R x={520} y={850} t="CON OLAS: SE VE" tam={46} f="#9fe08a" /><K.Iceberg x={1420} y={720} oscuro /><path d="M 960 100 V 1000" stroke="#fff" strokeWidth={8} strokeDasharray="20 20" /><R x={1420} y={850} t="SIN OLAS: CASI NO" tam={46} f="#ff9d1f" /></g>);
P(14, "mucho", () => <g><K.Noche /><K.Iceberg x={1100} y={790} oscuro /><K.Mar y={780} olas={0} /><R t="¿LO VES?" /></g>, [1100, 650, 1.35]);
const Cofa: React.FC<{ cara?: "normal" | "susto"; campana?: boolean; telefono?: boolean }> = ({ cara = "normal", campana, telefono }) => (
  <g>
    <K.Noche />
    <path d="M 960 780 V 1500" stroke="#c8b48a" strokeWidth={60} />
    <K.Persona x={820} y={860} gorro="gorra" cara={cara} mira={1} pose={telefono ? K.PIENSA : campana ? K.SALUDA : DE_PIE} />
    <K.Persona x={1100} y={860} gorro="gorra" cara={cara} mira={1} />
    <path d="M 640 700 H 1280 L 1220 940 H 700 Z" fill="#e9e4d8" stroke={K.T} strokeWidth={10} />
    {campana && <g transform={`translate(620 380) rotate(${Math.sin(f() / 2) * 22})`} stroke={K.T} strokeWidth={9}><path d="M -80 90 Q -60 -80 0 -80 Q 60 -80 80 90 Z" fill="#e7c15a" /><circle cy={105} r={22} fill="#b98a2a" /></g>}
  </g>
);
P(15, "", () => <g><Cofa /><R t="LOS VIGÍAS" /></g>);
P(15, "miran", () => <Cofa />, [960, 560, 1.5]);
P(15, "no", () => <g><Cofa /><g transform="translate(1520 400)" stroke={K.T} strokeWidth={10} fill="#333"><circle cx={-70} r={70} /><circle cx={70} r={70} /><path d="M -160 110 L 160 -110" stroke="#ff5a4d" strokeWidth={30} strokeLinecap="round" /></g><R t="SIN PRISMÁTICOS" /></g>);

// ───────── 4. El golpe ─────────
P(16, "", () => <g><K.Fondo c="#0a1128" /><K.Reloj x={960} y={430} h={11} m={39} s={1.4} texto="23:39" /></g>);
P(16, "vigía", () => <g><K.Noche /><K.Iceberg x={1500} y={760} s={K.useVa(0.3, 0.8, 70)} oscuro /><K.Mar y={750} /><K.Persona x={380} y={1050} gorro="gorra" cara="susto" mira={1} t={1.3} /><R t="FREDERICK FLEET" x={600} tam={52} f="#fff" /></g>);
P(16, "toca", () => <g><Cofa cara="susto" campana /><R t="¡TAN! ¡TAN! ¡TAN!" x={1300} /></g>);
P(16, "coge", () => <g><Cofa cara="susto" telefono /><path d="M 690 480 q -40 60 20 110" stroke="#222" strokeWidth={44} strokeLinecap="round" fill="none" /></g>, [900, 600, 1.4]);
P(16, "grita", () => <g><K.Fondo c="#7a1f2b" /><K.Persona x={560} y={1060} t={1.8} gorro="gorra" cara="susto" mira={1} /><K.Burbuja x={1260} y={360} texto="¡ICEBERG AL FRENTE!" tam={60} /></g>);
P(17, "", () => <g><K.Noche /><K.Iceberg x={1550} y={800} s={1.2} /><K.Barco x={K.useVa(380, 640, 70)} y={770} ang={K.useVa(0, -3, 50)} s={0.9} /><K.Mar y={780} /><R t="¡GIRA!" x={600} /></g>);
P(17, "demasiado", () => <g><K.Noche /><K.Barco x={820} y={770} s={0.95} /><K.Iceberg x={1420} y={800} s={1.1} /><K.Mar y={780} /><R t="DEMASIADO TARDE" f="#ff5a4d" color="#fff" /></g>, [1200, 650, 1.35]);
P(18, "", () => { const v = Math.sin(f() * 2.2) * 8; return <g transform={`translate(${v} ${v / 2})`}><K.Noche /><K.Iceberg x={1380} y={800} s={1.3} /><K.Barco x={K.useVa(780, 920, 60)} y={770} /><K.Mar y={780} /></g>; }, [1350, 640, 1.5]);
P(18, "no#1", () => <g><K.Noche /><K.Barco x={960} y={770} /><K.Iceberg x={K.useVa(1700, 2000, 80)} y={790} /><K.Mar y={780} /><R t="SIN EXPLOSIÓN" /></g>);
P(18, "muchos", () => <g><K.Camarote /><K.Persona x={1500} y={860} t={0.8} pose={K.SENTADO} cara="dormido" mira={-1} gorro="pelo" /><R x={1450} y={300} t="Z z z..." f="#fff" /></g>, [1350, 650, 1.2]);
P(19, "", () => <g><K.Casco llenos={3} en={6} /><R t="ENTRA AGUA" f="#9fd0ff" /></g>);
P(20, "", () => <g><K.Casco llenos={0} /><K.Cifra n={16} y={230} tam={100} despues=" COMPARTIMENTOS" /></g>);
P(20, "compartimentos", () => <g><K.Casco llenos={0} marca={16} /></g>, [960, 590, 1.3]);
P(20, "podía", () => <g><K.Casco llenos={2} en={10} /><R t="CON 2: FLOTA" f="#9fe08a" /></g>);
P(20, "esta", () => <g><K.Casco llenos={5} /><R t="DAÑADOS: AL MENOS 5" f="#ff9d1f" /></g>, [1250, 560, 1.25]);
P(20, "cinco", () => <g><K.Casco llenos={5} en={-80} marca={5} /><R t="DEMASIADOS" f="#ff5a4d" color="#fff" /></g>);
P(21, "", () => <g><K.Salon /><K.Persona x={960} y={940} t={1.3} gorro="pelo" /><R t="THOMAS ANDREWS" tam={60} f="#fff" y={150} /></g>);
P(21, "hace", () => <g><K.Salon /><K.Persona x={700} y={940} t={1.2} gorro="pelo" pose={K.AGARRA} mira={1} /><rect x={1000} y={380} width={500} height={380} fill="#dcecff" stroke={K.T} strokeWidth={10} /><path d="M 1060 600 h 380 l -40 80 h -300 Z M 1130 600 v 80 M 1220 600 v 80 M 1310 600 v 80" fill="none" stroke="#2f5f8a" strokeWidth={8} /><K.Texto x={1250} y={500} tam={64}>5 &gt; 4</K.Texto></g>);
P(21, "dice", () => <g><K.Salon /><K.Persona x={560} y={950} t={1.2} gorro="pelo" cara="susto" mira={1} habla /><K.Persona x={1350} y={950} t={1.2} gorro="capitan" mira={-1} /></g>);
P(21, "condenado", () => <g><K.Salon /><K.Persona x={960} y={1060} t={1.9} gorro="capitan" cara="susto" /><R t="EL BARCO SE HUNDE" f="#ff5a4d" color="#fff" y={140} /></g>);

// ───────── 5. No te quedes en la cama ─────────
P(22, "", () => <g><K.Camarote /><K.Persona palo x={1450} y={860} pose={K.SENTADO} cara="tranquilo" mira={-1} t={1.05} /><R x={600} t="TU CAMAROTE" /></g>);
P(22, "hace", () => <g><K.Camarote /><Nieve n={40} /></g>, [420, 360, 2.3]);
P(22, "dentro", () => <g><K.Camarote /><K.Persona palo x={900} y={920} t={1.15} cara="feliz" /><R x={1450} y={330} t="CALOR" f="#ff9d1f" /></g>);
P(22, "todo", () => <g><K.Camarote /><K.Persona palo x={900} y={920} t={1.15} cara="tranquilo" pose={{ ...DE_PIE, bi: [-150, -190], bd: [150, 190] }} /></g>, [900, 600, 1.45]);
P(23, "", () => <g><K.Camarote /><K.Persona palo x={900} y={920} t={1.2} cara="susto" pose={K.BRAZOS} /><R t="CONSEJO 1: LEVÁNTATE" y={150} /></g>);
P(23, "abrígate", () => <g><K.Camarote /><K.Persona palo x={900} y={940} t={1.4} ropa="pieles" gorro="gorra" /><R x={1420} y={360} t="ABRÍGATE" /></g>, [900, 600, 1.2]);
P(23, "ponte", () => <g><K.Camarote /><K.Persona palo x={900} y={940} t={1.4} chaleco cara="normal" /><R x={1420} y={360} t="CHALECO" f="#ff9d1f" /></g>, [900, 650, 1.35]);
P(23, "sube", () => <g><K.Pasillo /><K.Persona palo chaleco x={K.useVa(700, 1100, 40)} y={K.useVa(900, 600, 40)} pose={K.anda(f() * 2)} mira={1} /><R t="¡SUBE!" tam={110} /></g>);
P(24, "", () => <g><K.Pasillo /><K.Persona palo chaleco x={600} y={930} cara="susto" /><R t="¿EN 3.ª CLASE?" /></g>);
P(24, "mucho", () => <g><K.Pasillo /><K.Persona palo chaleco x={960} y={1060} t={1.9} cara="susto" pose={K.PIENSA} /><R t="MUCHO MÁS DIFÍCIL" f="#ff9d1f" y={140} /></g>);
P(24, "lejos", () => <g><K.Fondo c="#101b38" />{[200, 380, 560, 740].map((y) => <path key={y} d={`M 300 ${y} h 1320`} stroke="#8fa3c7" strokeWidth={14} />)}<path d="M 400 740 H 900 V 560 H 600 V 380 H 1300 V 200 H 1500" fill="none" stroke="#ffd83d" strokeWidth={18} strokeDasharray="36 22" strokeDashoffset={-f() * 4} /><K.Persona palo x={400} y={750} t={0.35} cara="susto" /><K.Bote x={1550} y={180} s={0.5} /><R x={500} y={850} t="TÚ" tam={50} /><R x={1550} y={290} t="BOTES" tam={50} f="#fff" /></g>);
P(24, "entre", () => <g><K.Pasillo /><K.Persona palo chaleco x={K.useVa(1500, 500, 90)} y={940} pose={K.anda(f())} cara="susto" mira={-1} /></g>, [960, 640, 1.2]);
P(25, "", () => <g><K.Radio /><K.Persona x={760} y={920} pose={K.AGARRA} gorro="pelo" cara="susto" mira={1} /><R x={560} t="¡AYUDA!" f="#ff5a4d" color="#fff" /></g>);
P(25, "sin", () => <g><K.Radio /></g>, [1280, 520, 1.6]);
P(25, "C", () => <g><K.Fondo c="#101b38" /><K.Texto y={470} tam={260} color="#9fe0ff">CQD</K.Texto>{f() > 40 && <K.Texto y={790} tam={260} color="#ffd83d">SOS</K.Texto>}</g>);

// ───────── 6. Los botes medio vacíos ─────────
P(26, "", () => <g><K.Fondo c="#0a1128" /><K.Reloj x={960} y={430} h={12} m={45} s={1.4} texto="00:45" /></g>);
P(26, "baja", () => <g><K.Cubierta><K.Bote x={960} y={K.useVa(560, 820, 70)} gente={6} cuerdas /></K.Cubierta><R t="PRIMER BOTE" /></g>);
P(26, "tiene", () => <g><K.Fondo c="#101b38" /><K.Gente total={65} col={13} paso={100} y={300} color="#fff" /><K.Cifra n={65} y={180} tam={110} despues=" PLAZAS" /></g>);
P(27, "", () => <g><K.Fondo c="#101b38" /><K.Gente total={65} vivos={28} apaga col={13} paso={100} y={300} /><K.Cifra n={28} y={180} tam={110} color="#ffd83d" antes="≈ " despues=" PERSONAS" /></g>);
P(28, "", () => <g><K.Noche /><K.Mar y={720} /><K.Bote x={960} y={730} gente={8} /><R t="¿POR QUÉ?" /></g>);
P(28, "porque", () => <g><K.Cubierta><K.Persona x={700} y={940} gorro="copa" cara="tranquilo" /><K.Persona x={1150} y={940} gorro="mujer" cara="feliz" /></K.Cubierta><K.Burbuja x={960} y={280} texto="¿HUNDIRSE? ¡QUÉ VA!" /></g>);
P(28, "bajar", () => <g><K.Noche /><K.Barco x={400} y={760} s={0.8} /><K.Mar y={780} /><K.Bote x={1450} y={K.useVa(480, 760, 80)} s={0.6} gente={6} cuerdas /></g>, [1300, 640, 1.3]);
P(28, "barca", () => <g><K.Noche /><K.Mar y={640} olas={16} /><K.Bote x={960} y={660} s={0.7} gente={5} /><R t="BARCA PEQUEÑA" /></g>);
P(28, "quedarse", () => <g><MarBarco s={1.25} /><R t="GIGANTE ILUMINADO" /></g>);
P(29, "", () => <g><K.Cubierta><K.Persona palo chaleco x={560} y={940} t={1.15} cara="susto" mira={1} /><K.Bote x={1350} y={760} s={0.9} gente={5} cuerdas /></K.Cubierta><R t="CONSEJO 2" /></g>);
P(29, "no", () => <g><K.Cubierta><K.Bote x={960} y={800} gente={6} cuerdas /><K.Persona palo chaleco x={K.useVa(300, 860, 40)} y={780} t={0.7} pose={K.anda(f() * 2)} mira={1} /></K.Cubierta><R t="¡NO LO PIENSES!" f="#9fe08a" /></g>);
P(30, "", () => <g><K.Cubierta><K.Persona x={600} y={940} gorro="mujer" chaleco /><K.Persona x={850} y={940} t={0.65} gorro="pelo" chaleco /><K.Persona x={1350} y={940} gorro="capitan" pose={K.SENALA} habla /></K.Cubierta><R t="MUJERES Y NIÑOS PRIMERO" tam={60} /></g>);
P(30, "cifras", () => <g><K.Fondo c="#101b38" /><K.Texto y={400} tam={120}>LAS CIFRAS</K.Texto><K.Billete x={960} y={680} s={0.9} clase="¿CLASE?" /></g>);
const Porciento: React.FC<{ n: number; quien: string; clase: string; vivos: number; gorro: K.Gorro }> = ({ n, quien, clase, vivos, gorro }) => (
  <g>
    <K.Fondo c="#101b38" />
    <K.Persona x={330} y={900} t={1.25} gorro={gorro} cara={n > 60 ? "feliz" : n > 30 ? "normal" : "susto"} />
    <K.Gente total={100} vivos={vivos} apaga col={10} paso={58} x={1000} y={200} />
    <K.Cifra n={n} x={1600} y={520} tam={150} color="#ffd83d" despues="%" />
    <R t={`${quien} · ${clase}`} y={100} tam={52} f="#fff" />
  </g>
);
P(31, "", () => <Porciento n={97} vivos={97} quien="MUJER" clase="1.ª CLASE" gorro="mujer" />);
P(31, "siete", () => <g><K.Salon /><K.Persona x={960} y={950} t={1.4} gorro="mujer" cara="feliz" chaleco /><R t="97 DE CADA 100" y={140} f="#9fe08a" /></g>);
P(31, "si#2", () => <Porciento n={51} vivos={51} quien="MUJER" clase="3.ª CLASE" gorro="mujer" />);
P(31, "menos", () => <g><K.Pasillo /><K.Persona x={760} y={940} t={1.2} gorro="mujer" chaleco /><K.Persona x={1180} y={940} t={1.2} gorro="mujer" cara="susto" /><R t="LA MITAD" f="#ff9d1f" /></g>);
P(32, "", () => <Porciento n={33} vivos={33} quien="HOMBRE" clase="1.ª CLASE" gorro="copa" />);
P(32, "tercera", () => <Porciento n={13} vivos={13} quien="HOMBRE" clase="3.ª CLASE" gorro="gorra" />, [960, 540, 1.04]);
P(32, "y", () => <Porciento n={8} vivos={8} quien="HOMBRE" clase="2.ª CLASE" gorro="pelo" />);
P(33, "", () => <g><K.Fondo c="#0a1128" /><K.Persona palo chaleco x={560} y={970} t={1.4} pose={K.AGARRA} cara="susto" mira={1} /><K.Billete x={1220} y={520} s={1.15} /><R x={1220} y={220} t="¿TU NÚMERO?" /></g>);

// ───────── 7. Las luces ─────────
const Lejano: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -90 0 h 190 l -25 22 h -140 Z M -20 0 v -40" stroke="#05070f" strokeWidth={14} fill="#05070f" /><circle cx={-20} cy={-46} r={9} fill="#ffe9a8" /><circle cx={35} cy={-6} r={7} fill="#ffe9a8" /><circle cx={-60} cy={-6} r={7} fill="#ffe9a8" /></g>
);
P(34, "", () => <g><K.Cubierta><K.Persona palo chaleco x={500} y={940} pose={K.SENALA} mira={1} /></K.Cubierta><Lejano x={1500} y={640} /></g>);
P(34, "barco", () => <g><K.Noche /><K.Mar y={660} /><Lejano x={960} y={650} s={1.6} /><R t="¡UN BARCO!" /></g>, [960, 600, 1.4]);
P(35, "", () => <g><K.Noche /><K.Barco x={700} y={770} ang={2} />{[0, 1].map((i) => <K.Cohete key={i} x={900 + i * 420} en={20 + i * 30} />)}<K.Mar y={780} /></g>);
P(35, "uno", () => <g><K.Noche />{[0, 1, 2].map((i) => <K.Cohete key={i} x={400 + i * 560} en={i * 24 - 8} />)}<K.Mar y={820} /></g>);
P(35, "ocho", () => <g><K.Noche />{new Array(8).fill(0).map((_, i) => <K.Cohete key={i} x={190 + i * 220} en={-30 + i * 2} />)}<K.Mar y={820} /><R y={650} t="8 COHETES" /></g>);
P(36, "", () => <g><K.Noche /><K.Iceberg x={400} y={800} s={0.6} /><K.Iceberg x={1620} y={790} s={0.5} /><Lejano x={1000} y={770} s={2.6} /><K.Mar y={780} /><R t="EL CALIFORNIAN" f="#fff" /></g>);
P(36, "algunos", () => <g><K.Cubierta><K.Persona x={560} y={940} gorro="gorra" mira={1} pose={K.SENALA} /><K.Persona x={820} y={940} gorro="capitan" mira={1} /></K.Cubierta><K.Cohete x={1500} en={4} /></g>);
P(36, "pero", () => <g><K.Radio encendida={false} /><R x={560} t="RADIO APAGADA" f="#ff5a4d" color="#fff" /></g>);
P(36, "operador", () => <g><K.Camarote /><K.Persona x={1500} y={860} t={0.85} pose={K.SENTADO} cara="dormido" mira={-1} gorro="pelo" /><R x={1350} y={300} t="Z z z..." f="#fff" /></g>, [1400, 650, 1.35]);
P(36, "y", () => <g><K.Noche /><K.Barco x={450} y={760} s={0.55} ang={4} /><Lejano x={1550} y={760} s={1.8} /><K.Mar y={770} /><R t="NO ACUDE" f="#ff5a4d" color="#fff" /></g>);
P(37, "", () => <g><K.Radio /><R x={560} t="¡OÍDO!" f="#9fe08a" /></g>, [1100, 540, 1.2]);
P(37, "Carpathia", () => <g><K.Noche /><K.Barco x={K.useVa(300, 500, 60)} y={760} s={0.55} /><K.Mar y={770} /><R t="EL CARPATHIA" f="#fff" /></g>);
P(37, "vuelta", () => <g><K.Noche /><K.Barco x={K.useVa(500, 1400, 90)} y={760} s={0.55} /><K.Mar y={770} olas={18} /><K.Gotas x={K.useVa(850, 1750, 90)} y={770} /><R t="A TODA MÁQUINA" /></g>);
P(37, "pero", () => <g><K.Fondo c="#101b38" /><K.Reloj x={960} y={430} h={Math.floor(f() / 12) % 12} m={(f() * 5) % 60} s={1.4} texto="HORAS..." /></g>);
P(38, "", () => <MarBarco ang={6} y={800} />);

// ───────── 8. La música ─────────
const Banda: React.FC<{ ang?: number }> = ({ ang = 0 }) => (
  <K.Cubierta ang={ang}>
    {[620, 960, 1300].map((x) => <g key={x}><K.Persona x={x} y={940} gorro="pelo" cara="tranquilo" pose={K.AGARRA} mira={1} /><K.Violin x={x + 85} y={700} /></g>)}
    <K.Notas x={960} y={440} />
  </K.Cubierta>
);
P(39, "", () => <g><K.Cubierta><K.Persona x={500} y={940} gorro="mujer" cara="susto" /><K.Persona x={760} y={940} gorro="gorra" cara="susto" /></K.Cubierta><K.Notas x={1400} y={520} /></g>);
P(39, "músicos", () => <g><Banda /><R t="LOS MÚSICOS" /></g>);
P(39, "calmar", () => <Banda />, [960, 650, 1.35]);
P(40, "", () => <g><K.Fondo c="#2a1f3d" /><K.Violin x={960} y={560} s={3} /><K.Notas x={960} y={420} /></g>);
P(40, "última", () => <g><K.Fondo c="#2a1f3d" /><K.Notas x={960} y={600} /><K.Texto y={520} tam={150}>¿CUÁL FUE?</K.Texto></g>);
P(40, "verdad", () => <g><K.Fondo c="#2a1f3d" /><K.Persona x={560} y={960} gorro="mujer" mira={1} habla /><K.Persona x={1360} y={960} gorro="copa" mira={-1} habla /><K.Burbuja x={560} y={300} texto="¡ESTA!" /><K.Burbuja x={1360} y={300} texto="NO, OTRA" /></g>);
P(41, "", () => <MarBarco ang={K.useVa(8, 12, 90)} y={830} />, [1250, 650, 1.4]);
P(41, "cubierta", () => <g><K.Cubierta ang={K.useVa(6, 11, 90)}><K.Persona palo chaleco x={900} y={920} cara="susto" pose={K.BRAZOS} /></K.Cubierta></g>);
P(41, "quedan", () => <g><K.Cubierta ang={11}><K.Bote x={1400} y={760} s={0.8} gente={14} cuerdas /></K.Cubierta><R t="QUEDAN POCOS BOTES" /></g>);
P(41, "ahora", () => <g><K.Cubierta ang={12}>{[300, 520, 740, 960].map((x, i) => <K.Persona key={x} borde={false} x={x + K.useVa(0, 120, 80)} y={930} gorro={i % 2 ? "mujer" : "gorra"} chaleco cara="susto" pose={K.anda(f() + i * 9)} mira={1} />)}<K.Bote x={1500} y={780} s={0.7} gente={12} cuerdas /></K.Cubierta></g>);

// ───────── 9. Las dos y veinte ─────────
P(42, "", () => { const apaga = f() > 22; return <g><MarBarco ang={16} y={860} luces={!apaga} />{apaga && <R t="SE APAGAN LAS LUCES" />}</g>; });
P(42, "casco", () => { const s = K.useVa(0, 1, 40); return <g><K.Noche /><g clipPath="url(#popa)"><K.Barco x={960 - s * 90} y={820 + s * 40} ang={18 + s * 6} luces={false} humo={false} /></g><clipPath id="popa"><rect x={-600} y={-500} width={1560} height={2000} /></clipPath><g clipPath="url(#proa)"><K.Barco x={960 + s * 90} y={850 + s * 90} ang={18 - s * 8} luces={false} humo={false} /></g><clipPath id="proa"><rect x={960} y={-500} width={1600} height={2000} /></clipPath><K.Mar y={800} /></g>; });
P(42, "las#2", () => <g><K.Fondo c="#05070f" /><K.Reloj x={960} y={430} h={2} m={20} s={1.4} texto="02:20" /></g>);
P(42, "Titanic", () => <g><K.Noche /><K.Mar y={720} olas={3} /></g>);
P(43, "", () => <g><K.Noche /><K.Mar y={640} /><K.Bote x={600} y={650} gente={12} /><R t="¿EN UN BOTE?" /></g>);
const EnAgua: React.FC<{ cara?: "frio" | "susto"; children?: React.ReactNode }> = ({ cara = "frio", children }) => (
  <g>
    <K.Noche />
    <K.Persona palo chaleco x={960} y={1010} t={1.3} cara={cara} pose={K.tirita(f())} />
    <K.Mar y={700} color="#0f2a4f" />
    {children}
  </g>
);
P(43, "estás#2", () => <EnAgua cara="susto"><K.Gotas x={960} y={700} /></EnAgua>);
P(43, "dos", () => <EnAgua><K.Texto x={1500} y={360} tam={190} color="#9fd0ff">−2 °C</K.Texto></EnAgua>);
P(44, "", () => <g><K.Fondo c="#0b1f3f" /><K.Persona palo chaleco x={960} y={1060} t={1.9} cara="susto" /><R t="EL PRIMER PELIGRO" y={140} /></g>);
P(44, "golpe", () => <EnAgua cara="susto"><K.Gotas x={960} y={700} n={22} /><R t="GOLPE DE FRÍO" f="#9fd0ff" /></EnAgua>);
P(44, "corazón", () => { const l = 1 + Math.abs(Math.sin(f() / 3)) * 0.18; return <g><K.Fondo c="#2a0f1a" /><path transform={`translate(960 520) scale(${l})`} d="M 0 220 C -420 -40 -240 -330 0 -140 C 240 -330 420 -40 0 220 Z" fill="#e23b3b" stroke={K.T} strokeWidth={14} /><R t="EL CORAZÓN SE DISPARA" y={140} tam={60} /></g>; });
P(44, "puedes", () => <EnAgua><R t="SIN CONTROL" /></EnAgua>, [960, 650, 1.4]);
P(44, "casi", () => <g><K.Noche /><K.Mar y={700} olas={3} /></g>);
P(44, "quince", () => <g><K.Fondo c="#101b38" /><K.Texto y={500} tam={220} color="#9fd0ff">15 – 30</K.Texto><K.Texto y={720} tam={130}>MINUTOS</K.Texto></g>);
P(45, "", () => <EnAgua cara="susto"><R t="CONSEJO 3" /></EnAgua>);
P(45, "sube", () => <g><K.Noche /><K.Mar y={720} /><K.Bote x={960} y={720} vuelto /><K.Persona palo chaleco x={960} y={680} t={0.8} cara="frio" pose={K.tirita(f())} /><R t="¡SAL DEL AGUA!" f="#9fe08a" /></g>);
const Volcado: React.FC = () => (
  <g><K.Noche /><K.Mar y={720} /><K.Bote x={960} y={740} s={2} vuelto />{[640, 850, 1060, 1270].map((x, i) => <K.Persona key={x} borde={false} x={x} y={650 + (i === 0 || i === 3 ? 35 : 0)} t={0.6} cara="frio" gorro={i % 2 ? "gorra" : "pelo"} pose={K.tirita(f() + i * 5)} />)}</g>
);
P(46, "", () => <g><Volcado /><R t="BOTE BOCA ABAJO" /></g>);
P(46, "aguantaron", () => <Volcado />, [960, 580, 1.4]);
P(46, "intentando", () => <Volcado />, [640, 560, 1.8]);
P(47, "", () => <g><K.Noche /><K.Mar y={640} /><K.Bote x={960} y={660} s={1.3} gente={6} /><R t="¿Y LOS SITIOS LIBRES?" /></g>);
P(47, "muchos", () => <g><K.Noche /><K.Mar y={700} /><K.Bote x={K.useVa(900, 1500, 110)} y={720} s={0.8} gente={7} /><R t="NO VOLVIERON" /></g>);
P(47, "miedo", () => <g><K.Noche /><K.Mar y={640} olas={14} /><K.Bote x={960} y={660} s={1.5} gente={7} /></g>, [960, 600, 1.3]);
P(47, "solo", () => <g><K.Noche /><K.Mar y={700} /><K.Bote x={K.useVa(1600, 900, 90)} y={720} s={0.9} gente={4} /><circle cx={K.useVa(1600, 900, 90) - 260} cy={640} r={90} fill="#ffe9a8" opacity={0.35} /><R t="SOLO UNO REGRESÓ" f="#9fe08a" /></g>);
P(47, "encontró", () => <g><K.Fondo c="#101b38" /><K.Gente total={4} col={4} paso={230} y={520} color="#ffd83d" /><K.Texto y={260} tam={100}>4 CON VIDA</K.Texto></g>);
P(47, "Una", () => <g><K.Fondo c="#101b38" /><K.Gente total={4} vivos={3} apaga col={4} paso={230} y={520} /></g>);

// ───────── 10. El panadero ─────────
const Cocina: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g>
    <K.Fondo c="#d9c7a3" c2="#b9a27c" />
    <rect x={-600} y={900} width={3120} height={700} fill="#6d5a45" stroke={K.T} strokeWidth={8} />
    <path d="M 120 620 h 520 v 280 h -520 Z" fill="#8b8f99" stroke={K.T} strokeWidth={9} />
    {[210, 380, 550].map((x) => <ellipse key={x} cx={x} cy={580} rx={75} ry={42} fill="#d59a4a" stroke={K.T} strokeWidth={9} />)}
    {children}
  </g>
);
P(48, "", () => <Cocina><K.Persona x={1100} y={940} t={1.2} gorro="cocinero" cara="feliz" pose={K.SALUDA} /><R t="UNA HISTORIA RARA" x={1300} y={150} tam={54} /></Cocina>);
P(48, "Charles", () => <Cocina><K.Persona x={1100} y={1000} t={1.5} gorro="cocinero" cara="feliz" /><R t="CHARLES JOUGHIN" x={1100} y={170} f="#fff" /></Cocina>, [1100, 600, 1.15]);
P(48, "bebió", () => <Cocina><K.Persona x={1100} y={940} t={1.2} gorro="cocinero" pose={K.PIENSA} cara="tranquilo" /><path d="M 1210 520 h 70 v 90 h -70 Z" fill="#c9862f" stroke={K.T} strokeWidth={9} /></Cocina>);
P(48, "tiró", () => <g><K.Cubierta><K.Persona x={600} y={940} gorro="cocinero" pose={K.BRAZOS} /></K.Cubierta>{[0, 1, 2].map((i) => { const q = ((f() + i * 18) % 54) / 54; return <path key={i} d="M -50 -60 v 120 h 90 M -50 0 h 90 v 60" transform={`translate(${760 + q * 800} ${450 - Math.sin(q * 3) * 220 + q * 300}) rotate(${q * 500})`} stroke="#c8935a" strokeWidth={22} fill="none" />; })}<R t="¡SILLAS AL AGUA!" /></g>);
P(48, "aguantó", () => <g><K.Noche /><K.Barco x={900} y={900} ang={24} luces={false} humo={false} /><K.Persona x={450} y={565} t={0.5} gorro="cocinero" /><K.Mar y={800} /></g>);
P(49, "", () => <g><K.Noche /><K.Persona x={960} y={850} t={1.1} gorro="cocinero" cara="tranquilo" /><K.Mar y={640} /><K.Burbuja x={1400} y={300} texto="¡2 HORAS!" /></g>);
P(49, "bebida", () => <g><K.Fondo c="#3a2f4f" /><K.Persona x={700} y={970} t={1.4} gorro="cocinero" cara="feliz" habla /><K.Burbuja x={1300} y={340} texto="NO SENTÍ FRÍO" /></g>);
P(50, "", () => <g><K.Noche alba /><K.Mar y={720} /><K.Bote x={960} y={730} gente={7} /><R t="SOBREVIVIÓ" f="#9fe08a" /></g>);
P(50, "pero", () => <g><K.Fondo c="#3a2f4f" /><K.Texto y={300} tam={190}>¿2 HORAS?</K.Texto><K.Persona x={960} y={990} t={0.9} gorro="cocinero" pose={K.PIENSA} /><R y={460} t="SE DUDA" f="#ff9d1f" en={20} /></g>);
P(50, "no#1", () => <g><K.Fondo c="#3a2f4f" /><path d="M 880 330 h 160 v 90 q 70 40 70 130 v 270 h -300 v -270 q 0 -90 70 -130 Z" fill="#5f8a4a" stroke={K.T} strokeWidth={12} /><path d="M 700 880 L 1220 320" stroke="#ff5a4d" strokeWidth={50} strokeLinecap="round" /><R t="NO LO IMITES" /></g>);
P(50, "cuerpo", () => <g><K.Noche /><K.Persona palo x={960} y={940} t={1.4} cara="frio" pose={K.tirita(f())} /><R t="PIERDES CALOR ANTES" f="#9fd0ff" /></g>);

// ───────── 11. El amanecer ─────────
const Alba: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g><K.Noche alba /><circle cx={420} cy={K.useVa(780, 560, 120)} r={130} fill="#ffd45c" /><K.Mar y={700} color="#2c4f7c" />{children}</g>
);
P(51, "", () => <Alba><R t="04:00" /></Alba>);
P(51, "aparece", () => <Alba><K.Barco x={K.useVa(2100, 1350, 80)} y={690} s={0.6} /><K.Mar y={700} color="#2c4f7c" /><R t="¡EL CARPATHIA!" /></Alba>);
P(51, "recoge", () => <Alba><K.Barco x={1400} y={690} s={0.8} /><K.Mar y={700} color="#2c4f7c" /><K.Bote x={K.useVa(300, 800, 90)} y={760} s={0.7} gente={9} /></Alba>);
P(51, "unas", () => <g><K.Fondo c="#2c4f7c" /><K.Gente total={44} col={11} paso={110} y={330} /><K.Cifra n={700} y={200} tam={130} antes="≈ " /></g>);
P(52, "", () => <g><K.Fondo c="#05070f" /><K.Cifra n={1500} y={560} tam={220} antes="≈ " /><K.Texto y={760} tam={80}>NO VOLVIERON</K.Texto></g>);
P(53, "", () => <g><K.Noche /><K.Mar y={720} olas={3} /></g>, [960, 700, 1.15]);
P(53, "mil", () => <g><K.Fondo c="#1d3357" /><rect x={560} y={160} width={800} height={720} rx={30} fill="#f6e7bd" stroke={K.T} strokeWidth={10} /><K.Texto y={420} tam={190}>1914</K.Texto>{[560, 640, 720].map((y) => <path key={y} d={`M 680 ${y} h 560`} stroke="#8b7a55" strokeWidth={18} />)}<R y={830} t="SEGURIDAD EN EL MAR" tam={44} f="#fff" /></g>);
P(53, "convenio", () => <g><K.Fondo c="#1d3357" /><circle cx={960} cy={520} r={330} fill="#3f8fe0" stroke={K.T} strokeWidth={12} /><path d="M 760 330 q 200 -60 260 90 q -40 130 -190 110 q -130 -50 -70 -200 Z M 1000 600 q 160 -40 190 90 q -60 140 -150 100 Z" fill="#7fbf6a" stroke={K.T} strokeWidth={9} /><R y={110} t="CONVENIO INTERNACIONAL" tam={50} /></g>);
P(53, "botes", () => <g><K.Fondo c="#1d3357" />{[460, 960, 1460].map((x) => <K.Bote key={x} x={x} y={620} s={0.85} gente={12} />)}<R t="BOTES PARA TODOS" /></g>);
P(53, "radios", () => <g><K.Radio /><K.Persona x={760} y={920} pose={K.AGARRA} gorro="pelo" cara="feliz" mira={1} /><R x={560} t="TAMBIÉN DE NOCHE" tam={50} /></g>);

// ───────── 12. ¿Y tú? ─────────
const Lista: React.FC<{ n: number }> = ({ n }) => (
  <g>
    <K.Fondo c="#101b38" />
    <K.Persona palo chaleco x={360} y={920} t={1.2} pose={K.SENALA} cara="feliz" mira={1} />
    {["LEVÁNTATE PRONTO", "SUBE A CUBIERTA", "ACEPTA EL BOTE", "NO CAIGAS AL AGUA"].slice(0, n).map((t, i) => (
      <R key={t} x={1220} y={210 + i * 180} t={t} tam={56} f={i === n - 1 ? "#ffd83d" : "#fff"} en={i === n - 1 ? 3 : -40} />
    ))}
  </g>
);
P(54, "", () => <Lista n={0} />);
P(54, "levantarte", () => <Lista n={1} />);
P(54, "llegar", () => <Lista n={2} />);
P(54, "aceptar", () => <Lista n={3} />);
P(54, "no#1", () => <Lista n={4} />);
P(55, "", () => <g><K.Cubierta><K.Persona palo chaleco x={960} y={940} t={1.3} pose={K.PIENSA} /></K.Cubierta><R t="NO TODO DEPENDÍA DE TI" tam={60} /></g>);
P(55, "Dependía#2", () => <g><K.Fondo c="#101b38" /><K.Persona palo chaleco x={960} y={1000} t={1.6} cara="susto" /><R t="DEPENDÍA DE..." y={140} /></g>);
P(55, "clase", () => <g><K.Fondo c="#101b38" /><K.Billete x={420} y={540} s={0.8} clase="1.ª CLASE" /><K.Billete x={960} y={540} s={0.8} clase="2.ª CLASE" gira={3} /><K.Billete x={1500} y={540} s={0.8} gira={8} /><R t="TU CLASE" /></g>);
P(55, "hombre", () => <g><K.Fondo c="#101b38" /><K.Persona x={660} y={940} t={1.3} gorro="gorra" /><K.Persona x={1260} y={940} t={1.3} gorro="mujer" /><R t="HOMBRE O MUJER" /></g>);
P(55, "lado", () => <g><K.Noche /><K.Barco x={960} y={760} /><K.Mar y={780} /><R x={380} y={400} t="← ESTE LADO" tam={50} f="#fff" /><R x={1540} y={400} t="O ESTE →" tam={50} f="#fff" /></g>);
P(55, "suerte", () => <g><K.Fondo c="#2a1f3d" /><g transform={`translate(960 540) rotate(${f() * 7})`}><rect x={-170} y={-170} width={340} height={340} rx={50} fill="#fff" stroke={K.T} strokeWidth={14} />{[[-85, -85], [85, -85], [0, 0], [-85, 85], [85, 85]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={34} fill={K.T} />)}</g><R t="LA SUERTE" /></g>);
P(56, "", () => <g><K.Cubierta ang={7}><K.Persona palo chaleco x={620} y={940} t={1.3} pose={K.AGARRA} cara="susto" mira={1} /></K.Cubierta><K.Billete x={1320} y={460} /></g>);
P(56, "habrías", () => <g><Alba /><K.Persona palo chaleco x={960} y={1010} t={1.5} cara="susto" /><R t="¿LLEGARÍAS AL AMANECER?" y={220} tam={76} /></g>);
P(57, "", () => <g><Alba /><K.Persona palo x={500} y={980} t={1.35} cara="feliz" pose={K.SALUDA} /><R x={1200} y={330} t="ESCRÍBELO ABAJO" f="#fff" /></g>);
P(57, "dime", () => <g><K.Fondo c="#101b38" /><K.Persona palo x={500} y={970} t={1.4} cara="feliz" pose={K.SENALA} mira={1} /><R x={1240} y={330} t="¿QUÉ NOCHE" tam={80} /><R x={1240} y={500} t="SOBREVIVIMOS" tam={80} /><R x={1240} y={670} t="LA PRÓXIMA VEZ?" tam={80} /></g>);

export const PLANOS = lista;
