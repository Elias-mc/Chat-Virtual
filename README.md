# 💬 Chat Rooms — Real-time con Socket.io

<div align="center">

<img width="1773" height="921" alt="image" src="https://github.com/user-attachments/assets/78575e93-c8be-4095-9b41-1cb6b7586a9c" />


**Aplicación de chat en tiempo real con salas privadas, construida con Node.js + Socket.io**

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.3-010101?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io)
[![Express](https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/es/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](./LICENSE)

[🚀 Demo en vivo](#) · [Reportar un bug](../../issues) · [Ver código fuente](./server.js)

</div>

---

## 📋 Tabla de contenidos

- [Sobre el proyecto](#-sobre-el-proyecto)
- [Características](#-características)
- [Tech Stack](#-tech-stack)
- [Cómo funciona](#-cómo-funciona)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Primeros pasos](#-primeros-pasos)
- [Variables de entorno](#-variables-de-entorno)
- [Scripts disponibles](#-scripts-disponibles)
- [Eventos Socket.io](#-eventos-socketio)
- [Contacto](#-contacto)

---

## 🚀 Sobre el proyecto

Chat Rooms es una aplicación de mensajería en tiempo real que permite crear salas privadas e invitar a otros usuarios mediante un **código único** de 6 caracteres. Sin registro, sin base de datos, sin complicaciones: entrás con tu nombre, creás una sala o te unís a una existente, y empezás a chatear al instante.

Construida con **Node.js**, **Express** y **Socket.io** en el backend, y HTML + CSS + JavaScript vanilla en el frontend — todo sin frameworks, sin bundlers, sin dependencias innecesarias.

---

## ✨ Características

- **Salas privadas** — cada sala genera un código único de 6 caracteres (ej: `XK92BT`)
- **Mensajería en tiempo real** — comunicación bidireccional con WebSockets via Socket.io
- **Mensajes del sistema** — notificaciones cuando alguien entra o sale de la sala
- **Connection state recovery** — Socket.io recupera el estado de conexión automáticamente
- **Sin registro** — solo ingresá tu nombre y empezá a chatear
- **UI minimalista** — dark mode, burbujas de mensajes, scroll automático al último mensaje
- **Single file frontend** — todo el cliente en un único `index.html`, servido por Express

---

## 🛠 Tech Stack

| Tecnología | Rol |
|-----------|-----|
| **Node.js** | Runtime del servidor |
| **Express** | Servidor HTTP y servicio de archivos estáticos |
| **Socket.io 4** | WebSockets: comunicación en tiempo real y gestión de salas |
| **Morgan** | Logger de requests HTTP en desarrollo |
| **dotenv** | Gestión de variables de entorno |
| **JavaScript ES6+** | Lógica del cliente (módulos, eventos, DOM) |
| **HTML5 / CSS3** | Interfaz de usuario sin frameworks |

---

## ⚙️ Cómo funciona

```
Cliente                          Servidor (Socket.io)
  │                                      │
  │──── emit("create room") ────────────►│ genera código único
  │◄─── emit("room created", code) ──────│ socket.join(roomCode)
  │                                      │
  │──── emit("join room", code) ────────►│ verifica que existe
  │◄─── emit("joined room", code) ───────│ socket.join(roomCode)
  │◄─── emit("system message") ──────────│ notifica a la sala
  │                                      │
  │──── emit("chat message", msg) ──────►│
  │◄─── broadcast a toda la sala ────────│ io.to(roomCode).emit(...)
```

1. El cliente se conecta al servidor vía WebSocket
2. El usuario ingresa su nombre y crea una sala → el servidor genera un código con `Math.random().toString(36)`
3. Otro usuario ingresa el código y se une → Socket.io los coloca en el mismo **room**
4. Los mensajes se emiten solo a los sockets dentro de esa sala con `io.to(roomCode).emit()`

---

## 📁 Estructura del proyecto

```
Chat-Virtual/
├── client/
│   └── index.html        # Frontend completo (HTML + CSS + JS en un solo archivo)
├── server.js             # Servidor Express + Socket.io
├── .env                  # Variables de entorno (no se sube al repo)
├── .env.example          # Plantilla de variables de entorno
├── package.json
└── README.md
```

---

## 🏁 Primeros pasos

### Prerrequisitos

- Node.js `>= 18`
- npm

### Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/Elias-mc/Chat-Virtual.git

# 2. Entrar al directorio
cd Chat-Virtual

# 3. Instalar dependencias
npm install

# 4. Crear el archivo de entorno
cp .env.example .env

# 5. Iniciar el servidor
npm start
```

Abrí [http://localhost:3000](http://localhost:3000) en tu navegador.

Para probar el chat con múltiples usuarios, abrí la misma URL en **dos pestañas o navegadores distintos**.

---

## 🔑 Variables de entorno

Creá un archivo `.env` en la raíz del proyecto:

```env
PORT=3000
```

| Variable | Descripción | Default |
|----------|-------------|---------|
| `PORT` | Puerto en el que corre el servidor | `3000` |

---

## 📜 Scripts disponibles

```bash
npm start      # Inicia el servidor en producción
npm run dev    # Inicia el servidor con nodemon (hot reload)
```

> Para usar `npm run dev` instalá nodemon: `npm install -D nodemon` y agregá el script en `package.json`.

---

## 📡 Eventos Socket.io

### Cliente → Servidor

| Evento | Payload | Descripción |
|--------|---------|-------------|
| `create room` | `{ username }` | Crea una nueva sala y devuelve el código |
| `join room` | `{ username, roomCode }` | Intenta unirse a una sala existente |
| `chat message` | `string` | Envía un mensaje a todos en la sala |

### Servidor → Cliente

| Evento | Payload | Descripción |
|--------|---------|-------------|
| `room created` | `string (code)` | Confirmación de sala creada con su código |
| `joined room` | `string (code)` | Confirmación de unión exitosa |
| `room error` | `string (msg)` | Error al intentar unirse (sala inexistente) |
| `chat message` | `{ username, message }` | Nuevo mensaje de un usuario de la sala |
| `system message` | `string` | Notificación del sistema (usuario entró/salió) |

---

## 📬 Contacto

**Elias Macay**

- 💼 LinkedIn: [linkedin.com/in/elias-macay-b02753386](https://www.linkedin.com/in/elias-macay-b02753386/)
- 🐙 GitHub: [@Elias-mc](https://github.com/Elias-mc)
- 📧 Email: macayzamora1234@gmail.com
- 📍 Buenos Aires, Argentina

---

<div align="center">

Hecho con ❤️ por [Elias Macay](https://github.com/Elias-mc) — 2026

</div>
