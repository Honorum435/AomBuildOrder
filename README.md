# AoM Build Orders 🏛️

Aplicación de escritorio (**Electron + React**) para consultar build orders de **Age of Mythology: Retold** mientras jugás. Muestra un overlay sobre el juego cuando detecta que AoM está corriendo, y permite crear tus propios build orders personalizados.

---

## ✨ Características

- 🎮 **Overlay automático** — detecta el proceso de AoM y abre el overlay encima del juego.
- 📡 **Scraper integrado** — obtiene build orders actualizados desde sitios de la comunidad.
- ⚡ **Caché local** — los build orders se cachean 10 minutos para no repetir peticiones.
- 🏺 **Todas las civilizaciones** — Griega, Egipcia, Nórdica, Atlante, China y Japonesa.
- ✍️ **Build orders personalizados** — creá y guardá tus propias estrategias en JSON local.
- 🔍 **Filtros por dios y civilización** — encontrá rápido lo que buscás.

---

## 🗂️ Estructura del proyecto

```
aom-buildorders/
├── main.js                  # Proceso principal Electron (ventanas, tray, detección del juego)
├── api.js                   # Servidor Express (puerto 3001)
├── scraper.js               # Scraper con axios + cheerio
├── custom-buildorders.json  # Build orders personalizados (generado automáticamente)
├── public/
│   ├── index.html           # Ventana principal
│   └── overlay.html         # Overlay sobre el juego
└── src/
    ├── App.tsx              # UI en React + TypeScript
    ├── index.tsx            # Entry point del renderer
    └── data/
        └── buildorders.json # Build orders locales (fallback)
```

---

## 🚀 Instalación y uso

### Requisitos
- [Node.js](https://nodejs.org/) v18+
- [npm](https://www.npmjs.com/)

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/Honorum435/AomBuildOrder.git
cd AomBuildOrder/aom-buildorders

# 2. Instalar dependencias
npm install

# 3. Compilar el frontend (React → dist/)
npm run build

# 4. Iniciar la aplicación
npm start
```

> **Modo desarrollo** (recompila automáticamente al guardar):
> ```bash
> npm run dev
> ```

---

## 🛠️ Tecnologías

| Tecnología | Uso |
|---|---|
| Electron | Ventana principal y overlay |
| React + TypeScript | Interfaz de usuario |
| Express | API local (puerto 3001) |
| axios + cheerio | Scraping de build orders |
| esbuild | Bundler del frontend |

---

## 📡 API endpoints

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/gods` | Lista de dioses por civilización |
| `GET` | `/build-orders` | Todos los build orders (con filtros `?god=` `?civ=`) |
| `GET` | `/build-orders/:god` | Build orders de un dios específico |
| `GET` | `/custom-build-orders` | Build orders personalizados |
| `POST` | `/custom-build-orders` | Crear un build order personalizado |
| `DELETE` | `/custom-build-orders/:id` | Eliminar un build order personalizado |

---

## 🏺 Civilizaciones soportadas

| Civilización | Dioses |
|---|---|
| Griega | Zeus, Hades, Poseidón, Deméter |
| Egipcia | Ra, Isis, Set |
| Nórdica | Odín, Thor, Loki, Freyr |
| Atlante | Gaia, Oranos, Kronos |
| China | Fuxi, Nuwa, Shennong |
| Japonesa | Amaterasu, Tsukuyomi, Susanoo |

---

## 🛠️ Instalación y uso

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/Honorum435/AomBuildOrder.git
   cd AomBuildOrder