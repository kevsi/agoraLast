import { io, Socket } from 'socket.io-client'

let globalSocket: Socket | null = null

export function connect(): Socket {
  if (globalSocket?.connected) {
    return globalSocket
  }

  const token = typeof window !== 'undefined'
    ? localStorage.getItem('agora_token')
    : null

  const socket = io(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001', {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
  })

  socket.on('connect', () => {
    console.log('[Socket] Connecté')
  })

  socket.on('disconnect', () => {
    console.log('[Socket] Déconnecté')
  })

  socket.on('connect_error', (err: Error) => {
    console.warn('[Socket] Erreur connexion :', err.message)
  })

  globalSocket = socket
  return socket
}

export function disconnect(): void {
  if (globalSocket) {
    globalSocket.disconnect()
    globalSocket = null
  }
}
