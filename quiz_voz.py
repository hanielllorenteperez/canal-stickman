"""Voces (gratis, edge-tts) y sonidos del concurso.
Uso: python quiz_voz.py quiz/muestra-1.json  ->  public/quiz/<nombre>/*.mp3 + src/quiz/<nombre>.json"""
import asyncio, json, math, struct, sys, wave
from pathlib import Path
import av
import edge_tts

AQUI = Path(__file__).parent
RECETA = AQUI / sys.argv[1]
NOMBRE = RECETA.stem
r = json.loads(RECETA.read_text(encoding="utf-8"))
OUT = AQUI / "public" / "quiz" / NOMBRE
OUT.mkdir(parents=True, exist_ok=True)
(AQUI / "src" / "quiz").mkdir(parents=True, exist_ok=True)


def dura(f):
    """Segundos hasta el final de la voz, sin el silencio que edge-tts deja al final
    (12/12, mejora copiada de Mundo Quiz: el vídeo va más ágil, sin huecos)."""
    total, ultimo = 0.0, 0.0
    with av.open(str(f)) as c:
        for x in c.decode(audio=0):
            a = x.to_ndarray()
            n = x.samples / x.sample_rate
            if abs(a).max() > 0.02:
                ultimo = total + n
            total += n
    return min(total, ultimo + 0.12) if ultimo else total


async def decir(texto, voz, ritmo, destino, volumen="+0%"):
    for i in range(8):   # el servicio de voz a veces corta: más intentos y con más espera
        try:
            await edge_tts.Communicate(texto, voz, rate=ritmo, volume=volumen).save(str(destino))
            d = dura(destino)
            if d > 0.3:
                return round(d, 3)
        except Exception as e:
            print("reintento", i + 1, e)
        await asyncio.sleep(3 * (i + 1))
    raise SystemExit("No se pudo hacer la voz: " + texto)


def whoosh(destino, seg=0.32, vol=0.22):
    """Transición suave entre preguntas: tono que sube rápido («fiuu»). (12/12, copiado de Mundo Quiz.)"""
    sr, n, fase, data = 44100, int(44100 * 0.32), 0.0, b""
    for k in range(n):
        t = k / n
        fase += 2 * math.pi * (380 + 900 * t * t) / sr
        v = vol * math.sin(math.pi * t) ** 2 * (math.sin(fase) + 0.25 * math.sin(2 * fase))
        data += struct.pack("<h", int(max(-1, min(1, v)) * 32000))
    with wave.open(str(destino), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(data)


def tono(destino, notas, vol=0.5):
    """Sonidito sintetizado (sin licencias): lista de (frecuencia, segundos)."""
    sr = 44100
    data = b""
    for fr, seg in notas:
        n = int(sr * seg)
        for k in range(n):
            env = math.exp(-k / (sr * seg * 0.35))
            v = vol * env * (math.sin(2 * math.pi * fr * k / sr) + 0.3 * math.sin(4 * math.pi * fr * k / sr))
            data += struct.pack("<h", int(max(-1, min(1, v)) * 32000))
    with wave.open(str(destino), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(data)


async def main():
    datos = {"receta": r, "carpeta": f"quiz/{NOMBRE}", "objetos": []}
    datos["intro"] = await decir(r["intro"], r["voz_es"], r["ritmo_es"], OUT / "intro.mp3")
    datos["outro"] = await decir(r["outro"], r["voz_es"], r["ritmo_es"], OUT / "outro.mp3")
    for n, o in enumerate(r["objetos"], 1):
        q = await decir(f"¿Qué es esto en {r['idioma']}?" if r.get("formato") == "sombra" else f"¿Cómo se dice {o['es']} en {r['idioma']}?", r["voz_es"], r["ritmo_es"], OUT / f"q{n}.mp3")
        # respuesta: una vez a ritmo normal y otra despacio, más alta que la voz en español
        a = await decir(f"{o['en']}.", r["voz_en"], "-5%", OUT / f"a{n}.mp3", "+60%")
        l = await decir(f"{o['en']}.", r["voz_en"], "-50%", OUT / f"l{n}.mp3", "+60%")
        dato = {"q": q, "a": a, "l": l}
        if o.get("ej"):   # frase de ejemplo tras la respuesta (13/12: más contenido propio)
            dato["d"] = await decir(o["ej"], r["voz_en"], "-10%", OUT / f"d{n}.mp3", "+60%")
        datos["objetos"].append(dato)
        print(n, o["en"], q, a, l)
    tono(OUT / "tic.wav", [(1300, 0.09)], 0.35)
    tono(OUT / "ding.wav", [(880, 0.12), (1320, 0.35)], 0.4)
    whoosh(OUT / "whoosh.wav")
    tono(OUT / "pop.wav", [(520, 0.06), (780, 0.08)], 0.3)
    (AQUI / "src" / "quiz" / f"{NOMBRE}.json").write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
    # para montar con: npx remotion render src/index.tsx QuizAuto x.mp4 --props=public/quiz/<nombre>/props.json
    (OUT / "props.json").write_text(json.dumps({"d": datos}, ensure_ascii=False), encoding="utf-8")
    print("listo")


asyncio.run(main())
