"""Hace la voz (gratis, edge-tts) y apunta en qué segundo se dice cada palabra.
Uso: python voz.py guion.json  ->  public/voz-N.mp3 y src/datos.json"""
import asyncio, json, sys
from pathlib import Path
import av
import edge_tts

AQUI = Path(__file__).parent
guion = json.loads((AQUI / sys.argv[1]).read_text(encoding="utf-8"))
# segundo argumento opcional: nombre del vídeo (guarda la voz aparte)
NOMBRE = sys.argv[2] if len(sys.argv) > 2 else ""
CARPETA = AQUI / "public" / NOMBRE
CARPETA.mkdir(parents=True, exist_ok=True)
(AQUI / "src").mkdir(exist_ok=True)


def dura(archivo):
    """Segundos de audio que de verdad hay dentro del archivo."""
    with av.open(str(archivo)) as c:
        return sum(f.samples / f.sample_rate for f in c.decode(audio=0))


async def decir(texto, destino):
    for intento in range(5):  # en este PC a veces se corta la conexión
        try:
            com = edge_tts.Communicate(texto, guion["voz"], rate=guion["ritmo"], boundary="WordBoundary")
            palabras = []
            with open(destino, "wb") as f:
                async for c in com.stream():
                    if c["type"] == "audio":
                        f.write(c["data"])
                    elif c["type"] == "WordBoundary":
                        palabras.append({"t": round(c["offset"] / 1e7, 3), "d": round(c["duration"] / 1e7, 3), "w": c["text"]})
            # a veces llega el audio cortado: tiene que llegar hasta la última palabra de la frase
            ultima = texto.split()[-1].strip("¿?¡!.,;:")
            if palabras and palabras[-1]["w"].strip("¿?¡!.,;:") in ultima and dura(destino) >= palabras[-1]["t"] + palabras[-1]["d"]:
                return palabras
            print("reintento", intento + 1, "voz cortada")
        except Exception as e:
            print("reintento", intento + 1, e)
        await asyncio.sleep(2)
    raise SystemExit("No se pudo hacer la voz")


def con_signos(texto, palabras):
    """Devuelve a cada palabra sus signos (¿ ? , .) para los subtítulos."""
    pos = 0
    for p in palabras:
        i = texto.find(p["w"], pos)
        if i < 0:
            continue
        a, b = i, i + len(p["w"])
        while a > 0 and texto[a - 1] in "¿¡«(":
            a -= 1
        while b < len(texto) and texto[b] in ".,;:?!…»)":
            b += 1
        p["w"], pos = texto[a:b], b
    return palabras


async def main():
    datos = []
    for n, e in enumerate(guion["escenas"], 1):
        palabras = await decir(e["texto"], CARPETA / f"voz-{n}.mp3")
        palabras = con_signos(e["texto"], palabras)
        fin = palabras[-1]["t"] + palabras[-1]["d"]
        datos.append({"escena": e["escena"], "audio": (f"{NOMBRE}/" if NOMBRE else "") + f"voz-{n}.mp3", "segundos": round(fin + 0.55, 3), "palabras": palabras})
        print(n, e["escena"], round(fin, 1), "s")
    (AQUI / "src" / f"{NOMBRE or 'datos'}.json").write_text(json.dumps(datos, ensure_ascii=False), encoding="utf-8")
    print("total", round(sum(d["segundos"] for d in datos), 1), "s")


asyncio.run(main())
