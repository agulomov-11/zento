import React, { createContext, useContext, useMemo, useState } from 'react';
import { ChatMessage } from '../ai';

type ChatStore = {
  /** Zento AI suhbati — ekranlar almashganda saqlanib qoladi, qurilmaga yozilmaydi */
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  clearChat: () => void;
};

const ChatContext = createContext<ChatStore | null>(null);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const value = useMemo<ChatStore>(() => ({ messages, setMessages, clearChat: () => setMessages([]) }), [messages]);
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatStore {
  const store = useContext(ChatContext);
  if (!store) throw new Error('useChat ChatProvider ichida ishlatilishi kerak');
  return store;
}
