import { computed, onBeforeUnmount, ref } from 'vue'

// Connection to a race room. `room` mirrors the server's state and is null outside a room.
export function useRace() {
  const room = ref(null)
  const error = ref('')
  const connecting = ref(false)
  let socket

  const me = computed(() => room.value?.players.find((p) => p.id === room.value.you))

  function join(name, code) {
    disconnect()
    error.value = ''
    connecting.value = true

    const protocol = location.protocol === 'https:' ? 'wss' : 'ws'
    const current = (socket = new WebSocket(`${protocol}://${location.host}/race`))

    current.onopen = () => send({ type: 'join', name, code })
    current.onmessage = (event) => {
      if (current !== socket) return
      const data = JSON.parse(event.data)
      connecting.value = false
      if (data.type === 'error') {
        disconnect()
        error.value = data.message
      } else {
        room.value = data
      }
    }
    current.onclose = () => {
      if (current !== socket) return // closed on purpose
      error.value = room.value
        ? 'Lost the connection to the room. Join again to keep playing.'
        : "Couldn't reach the game server. Try again."
      disconnect()
    }
  }

  function send(data) {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(data))
  }

  function disconnect() {
    const old = socket
    socket = undefined
    old?.close()
    room.value = null
    connecting.value = false
  }

  onBeforeUnmount(disconnect)

  return { room, me, error, connecting, join, send, disconnect }
}
