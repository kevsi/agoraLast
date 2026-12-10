'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useSocket } from './useSocket'

export interface Article {
  id: string | number
  title: string
  slug: string
  zone: string
  excerpt?: string
  author: { username: string; avatar?: string }
  coverImage?: string
  viewCount?: number
  sourceName?: string
  createdAt: string | Date
}

interface UseLiveFeedOptions {
  initialArticles: Article[]
  fetchFn: () => Promise<Article[]>
  pollingInterval?: number // défaut 30000 (30s)
}

export function useLiveFeed({
  initialArticles,
  fetchFn,
  pollingInterval = 30000,
}: UseLiveFeedOptions) {
  const [articles, setArticles] = useState<Article[]>(initialArticles)
  const [newArticles, setNewArticles] = useState<Article[]>([])
  const [newCount, setNewCount] = useState(0)
  const [lastFetch, setLastFetch] = useState(new Date())
  const { socket, connected } = useSocket()
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // ─── POLLING — callback ────────────────────────
  const pollForUpdates = useCallback(async () => {
    // Pause si l'onglet est caché (économie ressources)
    if (document.hidden) return
    try {
      const fresh = await fetchFn()
      const current = articles
      const actuallyNew = fresh.filter(
        a => !current.find(c => String(c.id) === String(a.id))
      )
      if (actuallyNew.length > 0) {
        setNewArticles(prev => [...actuallyNew, ...prev])
        setNewCount(prev => prev + actuallyNew.length)
        setLastFetch(new Date())
      }
    } catch (err) {
      console.warn('[useLiveFeed] Erreur polling :', err)
    }
  }, [articles, fetchFn])

  // ─── CHARGEMENT INITIAL ────────────────────
  // Sans ce premier chargement, `articles` reste vide (l'appelant passe [])
  // et le polling ne remplit que `newArticles` : le flux n'affichait jamais rien.
  useEffect(() => {
    if (initialArticles.length > 0) return
    let cancelled = false
    fetchFn()
      .then((fresh) => {
        if (cancelled || fresh.length === 0) return
        setArticles(fresh)
        setLastFetch(new Date())
      })
      .catch((err) => console.warn('[useLiveFeed] Erreur chargement initial :', err))
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ─── SOCKET.IO — push immédiat ───────────
  useEffect(() => {
    if (!socket) return

    const handleNewArticle = (article: Article) => {
      // Évite les doublons
      setArticles(prev => {
        if (prev.find(a => String(a.id) === String(article.id))) return prev
        return prev
      })
      setNewArticles(prev => {
        if (prev.find(a => String(a.id) === String(article.id))) return prev
        return [article, ...prev]
      })
      setNewCount(prev => prev + 1)
    }

    socket.on('new_article', handleNewArticle)
    return () => { socket.off('new_article', handleNewArticle) }
  }, [socket])

  // ─── POLLING — fallback si Socket.io KO ──
  useEffect(() => {
    if (connected) {
      // Socket.io actif → polling moins fréquent (backup)
      if (pollingRef.current) clearInterval(pollingRef.current)
      pollingRef.current = setInterval(pollForUpdates, pollingInterval * 2)
    } else {
      // Socket.io inactif → polling actif toutes les 30s
      if (pollingRef.current) clearInterval(pollingRef.current)
      pollingRef.current = setInterval(pollForUpdates, pollingInterval)
    }
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current)
    }
  }, [connected, pollingInterval, pollForUpdates])

  // ─── CHARGER LES NOUVEAUX ────────────────
  const loadNewArticles = useCallback(() => {
    setArticles(prev => {
      const merged = [...newArticles, ...prev]
      // Déduplique par id
      const seen = new Set<string | number>()
      return merged.filter(a => {
        const id = String(a.id)
        if (seen.has(id)) return false
        seen.add(id)
        return true
      })
    })
    setNewArticles([])
    setNewCount(0)
  }, [newArticles])

  return {
    articles,         // Articles actuellement affichés
    newCount,         // Nombre de nouveaux non chargés
    loadNewArticles,  // Fonction pour charger les nouveaux
    connected,        // État Socket.io
    lastFetch,        // Dernière mise à jour
  }
}
