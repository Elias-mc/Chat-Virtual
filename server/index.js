// server.js

import express from "express"
import logger from "morgan"
import dotenv from "dotenv"

import { Server } from "socket.io"
import { createServer } from "node:http"

dotenv.config()

const app = express()
const server = createServer(app)

const io = new Server(server, {
    connectionStateRecovery: {}
})

const port = process.env.PORT ?? 3000

app.use(logger("dev"))

app.get("/", (req, res) => {
    res.sendFile(process.cwd() + "/client/index.html")
})

function generateRoomCode() {
    return Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase()
}

io.on("connection", (socket) => {

    console.log("Usuario conectado")

    // CREAR SALA
    socket.on("create room", ({ username }) => {

        const roomCode = generateRoomCode()

        socket.data.username = username
        socket.data.roomCode = roomCode

        socket.join(roomCode)

        socket.emit("room created", roomCode)

        console.log(`${username} creó la sala ${roomCode}`)
    })

    // UNIRSE A SALA
    socket.on("join room", ({ username, roomCode }) => {

        const roomExists =
            io.sockets.adapter.rooms.has(roomCode)

        if (!roomExists) {
            socket.emit("room error", "La sala no existe")
            return
        }

        socket.data.username = username
        socket.data.roomCode = roomCode

        socket.join(roomCode)

        socket.emit("joined room", roomCode)

        io.to(roomCode).emit(
            "system message",
            `${username} se unió al chat`
        )

        console.log(`${username} entró a ${roomCode}`)
    })

    // MENSAJES
    socket.on("chat message", (message) => {

        const roomCode = socket.data.roomCode
        const username = socket.data.username

        if (!roomCode) return

        io.to(roomCode).emit("chat message", {
            username,
            message
        })
    })

    socket.on("disconnect", () => {

        const username = socket.data.username

        if (username) {
            console.log(`${username} se desconectó`)
        }
    })
})

server.listen(port, () => {
    console.log(`Servidor corriendo en puerto ${port}`)
})