'use client';
import React, { createContext, useState, useContext, ReactNode } from 'react';

export interface Notification {
  id: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
}

interface NotifContextType {
  notifications: Notification[];
  addNotification: (n: Notification) => void;
}

const NotifContext = createContext<NotifContextType | undefined>(undefined);

export const NotifProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const addNotification = (n: Notification) => setNotifications((prev) => [...prev, n]);
  return (
    <NotifContext.Provider value={{ notifications, addNotification }}>
      {children}
    </NotifContext.Provider>
  );
};

export const useNotif = (): NotifContextType => {
  const context = useContext(NotifContext);
  if (!context) {
    throw new Error('useNotif must be used within a NotifProvider');
  }
  return context;
};
