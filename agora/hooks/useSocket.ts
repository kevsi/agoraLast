'use client'

import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'

let globalSocket: Socket | null = null

export function useSocket() {
  // Use lazy initializer to check global socket state during initial render
  const [connected, setConnected] = useState(() => globalSocket?.connected ?? false)
  const [socket, setSocket] = useState<Socket | null>(() => globalSocket)
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    if (globalSocket?.connected) {
      socketRef.current = globalSocket
      // Initial state already set via lazy initializer, no need to call setConnected
      return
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
      setConnected(true)
      console.log('[Socket] Connecté')
    })

    socket.on('disconnect', () => {
      setConnected(false)
      console.log('[Socket] Déconnecté')
    })

    socket.on('connect_error', (err: Error) => {
      console.warn('[Socket] Erreur connexion :', err.message)
    })

    globalSocket = socket
    socketRef.current = socket
    // Microtâche : pas de rendu synchrone dans le corps de l'effet
    // (règle react-hooks/set-state-in-effect).
    void Promise.resolve().then(() => setSocket(socket))

    return () => {
      // Ne ferme pas le socket global au démontage
      // Il persiste pour les autres composants
    }
  }, [])

  // Return the socket instance, its ref and the connected state.
  // Consumer should access socketRef.current for the socket instance.
  return { socket, socketRef, connected }
}
