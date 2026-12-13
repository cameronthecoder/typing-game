import { WebSocketServer, WebSocket } from 'ws'
import { randomWords } from '../src/words.js'

const WORD_COUNT = 25
const MAX_PLAYERS = 8
const COUNTDOWN_SECONDS = 3
const RACE_LIMIT_MS = 3 * 60 * 1000 // ends the race if someone walks away
const HEARTBEAT_MS = 15 * 1000
const CODE_LETTERS = 'BCDFGHJKLMNPQRSTVWXZ' // no vowels, so codes never spell anything

const rooms = new Map()

function createRoom() {
  let code
  do {
    code = Array.from({ length: 4 }, () => CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)]).join('')
  } while (rooms.has(code))
  const room = { code, phase: 'lobby', count: 0, words: [], players: new Map(), timer: null }
  rooms.set(code, room)
  return room
}

function send(socket, data) {
  if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(data))
}

function broadcast(room) {
  const players = [...room.players.values()].map(({ socket, ...player }) => player)
  for (const { id, socket } of room.players.values()) {
    send(socket, {
      type: 'state',
      you: id,
      code: room.code,
      phase: room.phase,
      count: room.count,
      words: room.words,
      players,
    })
  }
}

// phase: lobby -> countdown -> racing -> done -> countdown -> ...
function startRace(room) {
  if (room.phase === 'countdown' || room.phase === 'racing') return
  room.phase = 'countdown'
  room.count = COUNTDOWN_SECONDS
  room.words = randomWords(WORD_COUNT)
  for (const player of room.players.values()) {
    Object.assign(player, { racing: true, progress: 0, wpm: 0, finished: false })
  }
  room.timer = setTimeout(() => tick(room), 1000)
  broadcast(room)
}

function tick(room) {
  room.count--
  if (room.count > 0) {
    room.timer = setTimeout(() => tick(room), 1000)
  } else {
    room.phase = 'racing'
    room.timer = setTimeout(() => endRace(room), RACE_LIMIT_MS)
  }
  broadcast(room)
}

function endRace(room) {
  clearTimeout(room.timer)
  room.phase = 'done'
  broadcast(room)
}

function updateProgress(room, player, { progress, wpm }) {
  if (room.phase !== 'racing' || !player.racing || player.finished) return
  if (!Number.isInteger(progress) || progress < player.progress || progress > room.words.length) return
  if (!Number.isFinite(wpm) || wpm < 0) return
  player.progress = progress
  player.wpm = Math.round(wpm)
  player.finished = progress === room.words.length
  endIfEveryoneFinished(room) || broadcast(room)
}

function endIfEveryoneFinished(room) {
  const racers = [...room.players.values()].filter((p) => p.racing)
  if (room.phase !== 'racing' || !racers.every((p) => p.finished)) return false
  endRace(room)
  return true
}

function leave(room, player) {
  room.players.delete(player.id)
  if (!room.players.size) {
    clearTimeout(room.timer)
    rooms.delete(room.code)
  } else if (room.phase === 'countdown' && ![...room.players.values()].some((p) => p.racing)) {
    clearTimeout(room.timer)
    room.phase = 'lobby'
    broadcast(room)
  } else {
    endIfEveryoneFinished(room) || broadcast(room)
  }
}

let nextId = 1

function onConnection(socket) {
  let room
  let player

  socket.isAlive = true
  socket.on('pong', () => (socket.isAlive = true))
  socket.on('error', () => socket.terminate())
  socket.on('close', () => player && leave(room, player))

  socket.on('message', (raw) => {
    let data
    try {
      data = JSON.parse(raw)
    } catch {
      return
    }
    if (!data || typeof data !== 'object') return

    if (!player) {
      if (data.type !== 'join') return
      const target = data.code ? rooms.get(String(data.code).toUpperCase()) : createRoom()
      if (!target) return send(socket, { type: 'error', message: 'No room with that code. Check it and try again.' })
      if (target.players.size >= MAX_PLAYERS) return send(socket, { type: 'error', message: 'That room is full.' })
      const name = String(data.name ?? '').trim().slice(0, 20) || 'Player'
      room = target
      // Anyone who joins mid-race waits for the next one (racing: false).
      player = { id: nextId++, name, racing: false, progress: 0, wpm: 0, finished: false, socket }
      room.players.set(player.id, player)
      broadcast(room)
    } else if (data.type === 'start') {
      startRace(room)
    } else if (data.type === 'progress') {
      updateProgress(room, player, data)
    }
  })
}

function attach(httpServer) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 4096 })
  wss.on('connection', onConnection)

  httpServer.on('upgrade', (request, socket, head) => {
    // Every other path belongs to Vite's own hot reload socket.
    if (request.url.split('?')[0] !== '/race') return
    wss.handleUpgrade(request, socket, head, (ws) => wss.emit('connection', ws))
  })

  const heartbeat = setInterval(() => {
    for (const socket of wss.clients) {
      if (!socket.isAlive) {
        socket.terminate()
        continue
      }
      socket.isAlive = false
      socket.ping()
    }
  }, HEARTBEAT_MS)

  httpServer.on('close', () => {
    clearInterval(heartbeat)
    for (const socket of wss.clients) socket.terminate()
  })
}

// Runs the race server alongside both `vite` and `vite preview`.
export function raceServer() {
  return {
    name: 'race-server',
    configureServer: (server) => attach(server.httpServer),
    configurePreviewServer: (server) => attach(server.httpServer),
  }
}
