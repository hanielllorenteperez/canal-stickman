# -*- coding: utf-8 -*-
"""Fábrica del canal «¿Lo sabes en Inglés?» (gratis, sin IAs de pago).

  python quiz/fabrica_quiz.py comprobar        -> revisa la lista y que todos los dibujos existan
  python quiz/fabrica_quiz.py preparar 6       -> elige 6 Shorts nuevos (5 palabras cada uno, sin repetir)
                                                  y deja sus recetas en quiz/hoy/*.json + dibujos en public/quiz/img/

Las palabras salen de quiz/palabras.txt. Las ya usadas se apuntan en quiz/estado-bot.json
(lo hace subir_quiz.py al subir cada Short). Cuando se han usado todas, empieza otra vuelta.
"""
import json
import random
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

AQUI = Path(__file__).resolve().parent          # maquina/quiz
RAIZ = AQUI.parent                              # maquina
LISTA = AQUI / "palabras.txt"
ESTADO = AQUI / "estado-bot.json"
HOY = AQUI / "hoy"
IMG = RAIZ / "public" / "quiz" / "img"
FLUENT = "https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/"
COLORES = ["#7c5cff", "#ff5c8a", "#ff9f1c", "#2ec4b6", "#3a86ff", "#e2365b", "#06a77d", "#f15bb5", "#8338ec", "#fb5607"]
# varias pistas por turno (13/12): la misma música en todos los vídeos cuenta como contenido repetitivo
# (archivo, nombre para el crédito, volumen para que suenen igual)
MUSICAS = [
    ("gracia--mischief-maker.mp3", "Mischief Maker", 1.0),
    ("sneaky-snitch.mp3", "Sneaky Snitch", 1.77),
    ("investigations.mp3", "Investigations", 2.29),
    ("monkeys-spinning-monkeys.mp3", "Monkeys Spinning Monkeys", 2.01),
]
EJEMPLOS = {}   # palabra en español -> (frase de ejemplo, traducción)
for _l in (AQUI / "ejemplos.txt").read_text(encoding="utf-8").splitlines():
    _p = [x.strip() for x in _l.split("|")]
    if len(_p) == 4 and not _l.startswith("#") and _p[1]:
        EJEMPLOS[_p[0]] = (_p[1], _p[3])


# ---------- lista de palabras ----------
def cargar_lista():
    temas, palabras, vistos = {}, [], set()
    for n, linea in enumerate(LISTA.read_text(encoding="utf-8").splitlines(), 1):
        linea = linea.strip()
        if not linea or linea.startswith("#"):
            continue
        partes = [p.strip() for p in linea.split("|")]
        if linea.startswith("@"):
            temas[partes[0][1:]] = {"nombre": partes[1], "frase": partes[2]}
            continue
        if len(partes) != 5:
            print(f"  línea {n} mal escrita (necesita 5 partes): {linea}")
            continue
        tema, es, en, suena, dibujo = partes
        clave = en.lower()
        if clave in vistos:
            print(f"  línea {n}: «{en}» está repetida, se ignora")
            continue
        vistos.add(clave)
        palabras.append({"tema": tema, "es": es, "en": en, "suena": suena, "dibujo": dibujo, "clave": clave})
    return temas, palabras


def leer_estado():
    if ESTADO.exists():
        return json.loads(ESTADO.read_text(encoding="utf-8"))
    return {"ciclo": 1, "usadas": [], "shorts": []}


def guardar_estado(e):
    ESTADO.write_text(json.dumps(e, ensure_ascii=False, indent=1), encoding="utf-8")


# ---------- dibujos (Microsoft Fluent Emoji, MIT) ----------
def nombre_png(dibujo):
    return dibujo.lower().replace(" ", "_").replace("ñ", "n").replace("'", "") + ".png"


def bajar(url):
    req = urllib.request.Request(url, headers={"User-Agent": "quiz-bot"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def conseguir_dibujo(dibujo):
    """Baja el dibujo 3D a public/quiz/img/ (si no estaba ya). Devuelve la ruta para la plantilla o None."""
    IMG.mkdir(parents=True, exist_ok=True)
    destino = IMG / nombre_png(dibujo)
    if destino.exists() and destino.stat().st_size > 1000:
        return f"img/{destino.name}"
    carpeta = urllib.parse.quote(dibujo)
    base = dibujo.lower().replace(" ", "_")
    rutas = [f"{carpeta}/3D/{urllib.parse.quote(base)}_3d.png",
             f"{carpeta}/Default/3D/{urllib.parse.quote(base)}_3d_default.png"]
    for ruta in rutas:
        for intento in range(3):
            try:
                datos = bajar(FLUENT + ruta)
                if datos[:4] == b"\x89PNG":
                    destino.write_bytes(datos)
                    return f"img/{destino.name}"
                break
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    break
                time.sleep(2)
            except Exception:
                time.sleep(2)
    return None


# ---------- elegir los Shorts ----------
def elegir(temas, palabras, estado, cuantos, semilla=None):
    rnd = random.Random(semilla)
    usadas = set(estado["usadas"])
    recientes = [s.get("tema") for s in estado["shorts"][-4:]]
    elegidos = []
    for _ in range(cuantos):
        libres = [p for p in palabras if p["clave"] not in usadas]
        if len(libres) < 5:  # se acabó la vuelta: empezar otra
            estado["ciclo"] = estado.get("ciclo", 1) + 1
            estado["usadas"] = []
            usadas = set()
            libres = list(palabras)
            print(f"  Se usaron todas las palabras: empieza la vuelta {estado['ciclo']}")
        por_tema = {}
        for p in libres:
            por_tema.setdefault(p["tema"], []).append(p)
        candidatos = [t for t, l in por_tema.items() if len(l) >= 5 and t not in recientes]
        if not candidatos:
            candidatos = [t for t, l in por_tema.items() if len(l) >= 5]
        if candidatos:
            # más probabilidad a los temas con más palabras libres
            tema = rnd.choices(candidatos, weights=[len(por_tema[t]) for t in candidatos])[0]
            cinco = rnd.sample(por_tema[tema], 5)
        else:
            tema = "mezcla"
            cinco = rnd.sample(libres, 5)
        for p in cinco:
            usadas.add(p["clave"])
        recientes = (recientes + [tema])[-4:]
        elegidos.append((tema, cinco))
    return elegidos


def sin_repetir(opciones, previos, rnd):
    """Un título que no se haya usado en los últimos 60 Shorts (ni en esta tanda)."""
    libres = [t for t in opciones if t not in previos]
    t = rnd.choice(libres or opciones)
    previos.add(t)
    return t


def textos(tema, info, cinco, rnd, previos=None, formato='normal', musica=MUSICAS[0]):
    previos = set() if previos is None else previos
    frase = info["frase"]
    masc = frase.startswith("estos")
    todas = "todos" if masc else "todas"
    intro = rnd.choice([
        f"¿Sabes decir {frase} en inglés? ¡A ver si aciertas {todas}!",
        f"Reto de inglés: ¿sabes decir {frase}? ¡Tienes tres segundos!",
        f"¡Vamos a jugar! ¿Sabes decir {frase} en inglés?",
        f"¿Te sabes {frase} en inglés? ¡A ver si aciertas {todas}!",
        f"Cinco palabras en inglés. ¡Di la respuesta antes que yo!",
        f"Escucha, piensa y repite. ¡Vamos con el inglés!",
        f"A ver ese inglés: ¡tres segundos por palabra!",
        f"Aprende {frase} en inglés jugando. ¡Empezamos!",
    ])
    outro = rnd.choice([
        "¿Cuántas acertaste? Escríbelo en los comentarios y suscríbete para aprender más.",
        "¿Cuántas has acertado? Cuéntamelo en los comentarios y suscríbete para jugar cada día.",
        "¿Cuántas sabías? Escríbelo abajo y suscríbete: hay un juego nuevo cada día.",
    ])
    f5 = frase.replace("cinco", "5")
    nombre = info["nombre"]
    f1, f2 = cinco[1]['es'], cinco[2]['es']
    titulos = [
        f"¿Sabes decir {f5} en inglés? 🇺🇸",
        f"¿Cómo se dice «{cinco[0]['es']}» en inglés? 🤔",
        f"Quiz de inglés: {nombre} 🇺🇸 ¿Aciertas las 5?",
        f"¿Aciertas estas 5 palabras en inglés? ({nombre}) 🇺🇸",
        f"«{f1.capitalize()}» y «{f2}» en inglés, ¿las sabes? 🇺🇸",
        f"5 palabras de {nombre} en inglés en 30 segundos ⏱️",
        f"¿Sabrías decir «{f2}» en inglés? 🇺🇸",
        f"Vocabulario de {nombre}: ¿cuánto inglés sabes? 🧠",
        f"Aprende {nombre} en inglés jugando 🇺🇸",
        f"Antes de que acabe el reloj: «{f1}» en inglés ⏳",
        f"Mini clase de inglés: {nombre} 📚",
    ]
    if tema == "mezcla":
        titulos = ["¿Aciertas estas 5 palabras en inglés? 🇺🇸", "¿Cómo se dice en inglés? 🤔 5 palabras, 3 segundos",
                   f"«{f1.capitalize()}», «{f2}» y 3 más en inglés 🇺🇸", f"Mezcla de palabras en inglés: ¿cuántas sabes? 🧠"]
    if formato == "sombra":
        titulos = [f"Adivina la sombra y dilo en inglés 🇺🇸", f"¿Qué es esta sombra? Dilo en inglés 🕵️",
                   f"Reto de sombras: {nombre} en inglés 👤", f"Solo ves la silueta… ¿lo sabes en inglés? 🇺🇸"]
        intro = "Hoy solo ves la sombra. ¿Qué es, y cómo se dice en inglés?"
    titulo = (sin_repetir(titulos, previos, rnd) + " #shorts")[:100]
    lista = ", ".join(f"{p['es']} → {p['en']}" for p in cinco)
    descripcion = (
        "¿Cuántas acertaste? 👇 Escríbelo en los comentarios.\n"
        f"Palabras de hoy: {lista}\n"
        "#aprenderingles #ingles #inglesfacil #shorts\n\n"
        f"Música: «{musica[1]}» Kevin MacLeod (incompetech.com), licencia CC BY 4.0.\n"
        "Dibujos 3D: Microsoft Fluent Emoji (MIT)."
    )
    etiquetas = ["aprender inglés", "inglés fácil", "vocabulario en inglés", "cómo se dice en inglés",
                 "inglés para principiantes", "pronunciación en inglés", "quiz de inglés", "shorts de inglés",
                 f"{nombre} en inglés"] + [p["en"].lower() for p in cinco]
    return intro, outro, titulo, descripcion, etiquetas


def preparar(cuantos):
    temas, palabras = cargar_lista()
    estado = leer_estado()
    # copia para elegir sin tocar la libreta (las palabras se apuntan al SUBIR)
    tmp = json.loads(json.dumps(estado))
    HOY.mkdir(exist_ok=True)
    for viejo in HOY.glob("*.json"):
        viejo.unlink()
    ahora = datetime.now(timezone.utc)
    rnd = random.Random(ahora.timestamp())
    hechos = []
    n_color = len(estado["shorts"])
    previos = {s.get("titulo", "").replace(" #shorts", "") for s in estado["shorts"][-60:]}
    for k, (tema, cinco) in enumerate(elegir(temas, palabras, tmp, cuantos, ahora.timestamp()), 1):
        # si falta algún dibujo, se cambia esa palabra por otra libre del mismo tema (o cualquiera)
        objetos = []
        for p in cinco:
            img = conseguir_dibujo(p["dibujo"])
            if not img:
                print(f"  ⚠ sin dibujo para {p['en']} ({p['dibujo']}), se salta")
                continue
            objetos.append((p, img))
        if len(objetos) < 5:
            usadas = set(tmp["usadas"]) | {p["clave"] for p, _ in objetos} | {p["clave"] for p in cinco}
            for p in palabras:
                if len(objetos) >= 5:
                    break
                if p["clave"] not in usadas:
                    img = conseguir_dibujo(p["dibujo"])
                    if img:
                        objetos.append((p, img))
                        usadas.add(p["clave"])
        if len(objetos) < 5:
            print("  ⚠ no hay 5 palabras con dibujo; se salta este Short")
            continue
        n = n_color + k - 1
        formato = "sombra" if n % 4 == 3 else "normal"   # 1 de cada 4: adivinar por la silueta
        info = temas.get(tema, temas["mezcla"])
        pista = MUSICAS[n % len(MUSICAS)]
        intro, outro, titulo, desc, etiq = textos(tema, info, [p for p, _ in objetos], rnd, previos, formato, pista)
        nombre = f"q{ahora:%Y%m%d-%H%M}-{k}"
        receta = {
            "idioma": "inglés", "formato": formato, "estilo": n % 3, "bandera": "us",
            "voz_es": "es-ES-AlvaroNeural", "ritmo_es": "-4%", "voz_en": "en-US-AndrewNeural",
            "intro": intro, "titulo": "¿Lo sabes en INGLÉS?", "outro": outro, "musica": pista[0], "vol": pista[2],
            "objetos": [{"es": p["es"], "en": p["en"], "suena": p["suena"], "img": img,
                         "ej": EJEMPLOS.get(p["es"], ("", ""))[0], "ej_es": EJEMPLOS.get(p["es"], ("", ""))[1],
                         "color": COLORES[(n_color + k * 5 + i) % len(COLORES)]} for i, (p, img) in enumerate(objetos)],
            "tema": tema,
            "claves": [p["clave"] for p, _ in objetos],
            "youtube": {"titulo": titulo, "descripcion": desc, "etiquetas": etiq},
        }
        (HOY / f"{nombre}.json").write_text(json.dumps(receta, ensure_ascii=False, indent=1), encoding="utf-8")
        hechos.append(nombre)
        print(f"  {nombre}: [{tema}] " + ", ".join(p["en"] for p, _ in objetos) + f"  ·  {titulo}")
    print("LISTA=" + " ".join(hechos))


def comprobar():
    temas, palabras = cargar_lista()
    print(f"{len(palabras)} palabras en {len({p['tema'] for p in palabras})} temas")
    for t in sorted({p["tema"] for p in palabras}):
        if t not in temas:
            print("  tema sin frase:", t)
    malos = [p for p in palabras if not conseguir_dibujo(p["dibujo"])]
    for p in malos:
        print(f"  ✗ sin dibujo: {p['en']} → {p['dibujo']}")
    print("Todo bien" if not malos else f"{len(malos)} sin dibujo")


if __name__ == "__main__":
    orden = sys.argv[1] if len(sys.argv) > 1 else "comprobar"
    if orden == "preparar":
        preparar(int(sys.argv[2]) if len(sys.argv) > 2 else 1)
    else:
        comprobar()
