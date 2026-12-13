"use client";

import { useState, useEffect, useCallback, useRef } from 'react';

interface UseAutoRefreshOptions<T> {
  fetchFn: () => Promise<T>;
  initialData: T;
  intervalMs: number;
  enabled?: boolean;
}

interface UseAutoRefreshReturn<T> {
  data: T;
  loading: boolean;
  lastUpdated: Date | null;
  isRefreshing: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
}

export function useAutoRefresh<T>({
  fetchFn,
  initialData,
  intervalMs,
  enabled = true,
}: UseAutoRefreshOptions<T>): UseAutoRefreshReturn<T> {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setIsRefreshing(true);
    }
    
    try {
      const newData = await fetchFn();
      
      // Compare with previous data to avoid unnecessary re-renders
      const currentStr = JSON.stringify(data);
      const newStr = JSON.stringify(newData);
      
      if (currentStr !== newStr) {
        setData(newData);
        setLastUpdated(new Date());
      }
      
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fetch error'));
    } finally {
      if (isRefresh) {
        setIsRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  }, [fetchFn, data]);

  // Initial fetch
  useEffect(() => {
    // `fetchData` écrit `loading` : la microtâche évite un rendu synchrone dans le corps de
    // l'effet (règle react-hooks/set-state-in-effect).
    if (enabled) void Promise.resolve().then(() => fetchData(false));
  }, [enabled, fetchData]);

  // Polling interval
  useEffect(() => {
    if (!enabled || intervalMs <= 0) return;

    // Pause polling when tab is inactive
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Pause
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      } else {
        // Resume - fetch immediately
        fetchData(false);
        intervalRef.current = setInterval(() => fetchData(true), intervalMs);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Start polling
    intervalRef.current = setInterval(() => fetchData(true), intervalMs);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled, intervalMs, fetchData]);

  const refresh = useCallback(async () => {
    await fetchData(true);
  }, [fetchData]);

  return {
    data,
    loading,
    lastUpdated,
    isRefreshing,
    error,
    refresh,
  };
}
