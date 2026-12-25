<img width="1024" height="1024" alt="AjedrezLab-Ciro" src="https://github.com/user-attachments/assets/68e0dae1-4d84-4ffc-809b-0352ae0ddc89" />

# ♞ AjedrezLab

**AjedrezLab** es una aplicación web progresiva (PWA) de ajedrez diseñada para analizar posiciones tácticas en tiempo real y jugar partidas contra un motor de ajedrez directamente desde el navegador, con soporte sin conexión.

## ✨ Características

- **Modo Análisis (MultiPV 3):** Muestra las 3 mejores jugadas recomendadas con su evaluación y permite resaltarlas en el tablero o aplicarlas con un clic.
- **Modo Jugar contra Motor:** Permite elegir tu color (blancas o negras), ajustar el nivel de dificultad (desde ~800 hasta ~2400+ Elo) y ocultar la evaluación/pistas durante la partida.
- **Selector de motores integrado:**
  - **Auto:** Intenta cargar `stockfish.js` (Web Worker UCI) y, si falla, cambia automáticamente a **Negamax**.
  - **Stockfish UCI:** Motor local o personalizado mediante ruta/URL o cargando un archivo `.js` desde tu equipo.
  - **Negamax integrado:** Motor ligero con poda Alfa-Beta que funciona siempre sin dependencias externas.
- **Historial y navegación:** Controles `⏮ ◀ ▶ ⏭`, inversión de tablero, deshacer jugadas, reinicio y copia de PGN.
- **Carga de PGN y FEN:** Importa partidas completas o posiciones específicas para analizarlas (incluye un ejemplo precargado).
- **Soporte PWA:** Instalable en escritorio o móvil y preparada para funcionar offline mediante Service Worker (`sw.js`).

## 📁 Estructura del proyecto

```text
ajedrezlab/
├── index.html          # Aplicación principal (UI, tablero, adaptador de motores y Negamax)
├── manifest.json       # Metadatos de la PWA
├── sw.js               # Service Worker (caché offline: ajedrezlab-v3)
├── chess.min.js        # Librería de reglas y validación (chess.js)
├── stockfish.js        # Motor Stockfish UCI local (y stockfish.wasm si tu build lo requiere)
└── icons/
    ├── icon-192.png    # Icono de 192x192
    └── icon-512.png    # Icono de 512x512
```

## 🚀 Ejecución en local

Como los Service Workers y los Web Workers (`stockfish.js`) requieren servirse por HTTP/HTTPS, no abras `index.html` directamente con doble clic. Usa un servidor local:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Luego abre en tu navegador:

```text
http://127.0.0.1:8000/
```

## ⚙️ Notas sobre motores y modo offline

- **Stockfish local:** Si utilizas una compilación de Stockfish que dependa de un archivo `stockfish.wasm`, colócalo en la raíz junto a `stockfish.js` y añádelo a `CORE_ASSETS` en `sw.js`.
- **Hilos / `SharedArrayBuffer`:** El servidor simple de Python (`python3 -m http.server`) no envía cabeceras `COOP`/`COEP`. Para evitar errores en local, usa una versión single-thread/lite de Stockfish o deja el selector en **Auto** para contar con el respaldo de Negamax.
- **Estilos offline:** La lógica del juego, `chess.min.js` y los motores están cacheados localmente. Tailwind CSS y Google Fonts se cargan desde CDN cuando hay conexión.

## 🛠️ Tecnologías

- HTML5, CSS3 y JavaScript (ES6+)
- [Tailwind CSS](https://tailwindcss.com/)
- [chess.js](https://github.com/jhlywa/chess.js)
- Stockfish (Web Worker UCI) y Negamax Alfa-Beta integrado
- Service Workers & Web App Manifest (PWA)

## 📄 Licencia

Este proyecto se distribuye bajo la licencia que definas en tu archivo `LICENSE` (por ejemplo, MIT).
