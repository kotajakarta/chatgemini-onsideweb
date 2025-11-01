import React, { useState, useEffect, useRef } from 'react';
import type { Chat } from '@google/genai';
import { createChatSession, sendMessageToGemini } from './services/geminiService';
import type { Message } from './types';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import SettingsDrawer from './components/SettingsDrawer';

const App: React.FC = () => {
  const ACTIVE_PROMPT_STORAGE_KEY = 'gemini-chat-active-prompt';
  const FALLBACK_PROMPT = 'You are a friendly and helpful AI assistant. Your name is Gemini.';

  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState<string>('');
  const [defaultPrompt, setDefaultPrompt] = useState<string>(FALLBACK_PROMPT);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadPrompt = async () => {
      try {
        const response = await fetch('/informasi.txt');
        if (!response.ok) throw new Error('File not found or failed to load');
        const text = await response.text();
        const filePrompt = text.trim();
        setDefaultPrompt(filePrompt);
        const savedPrompt = localStorage.getItem(ACTIVE_PROMPT_STORAGE_KEY);
        setSystemPrompt(savedPrompt || filePrompt);
      } catch (error) {
        console.error("Failed to fetch 'informasi.txt', using fallback prompt.", error);
        const savedPrompt = localStorage.getItem(ACTIVE_PROMPT_STORAGE_KEY);
        setSystemPrompt(savedPrompt || FALLBACK_PROMPT);
      }
    };
    loadPrompt();
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (!systemPrompt) return;

    console.log("Initializing new chat session with prompt:", systemPrompt);
    chatSessionRef.current = createChatSession(systemPrompt);
    
    setMessages([{
        id: Date.now().toString(),
        role: 'model',
        text: "Hello! I'm Gemini. How can I assist you today? You can customize my behavior by clicking the settings icon."
    }]);
  }, [systemPrompt]);

  const handleSendMessage = async (userMessage: string) => {
    if (!chatSessionRef.current) return;
    setIsLoading(true);

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: userMessage };
    setMessages(prev => [...prev, userMsg]);
    
    const loadingMsgId = (Date.now() + 1).toString();
    const loadingMsg: Message = { id: loadingMsgId, role: 'model', text: '...' };
    setMessages(prev => [...prev, loadingMsg]);

    const botResponseText = await sendMessageToGemini(chatSessionRef.current, userMessage);
    
    const botMsg: Message = { id: loadingMsgId, role: 'model', text: botResponseText };

    setMessages(prev => prev.map(msg => msg.id === loadingMsgId ? botMsg : msg));
    setIsLoading(false);
  };
  
  const handleSystemPromptChange = (newPrompt: string) => {
    const finalPrompt = newPrompt.trim() || defaultPrompt;
    setSystemPrompt(finalPrompt);
    localStorage.setItem(ACTIVE_PROMPT_STORAGE_KEY, finalPrompt);
  };

  return (
    <div className="flex flex-col h-screen font-sans bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950">
      <header className="sticky top-0 z-10 flex items-center justify-between p-4 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/70 backdrop-blur-lg">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Gemini AI Agent</h1>
        </div>
        <button onClick={() => setIsDrawerOpen(true)} className="p-2 rounded-full hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors" aria-label="Open settings">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-600 dark:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        </button>
      </header>

      <main ref={chatContainerRef} className="flex-grow p-4 sm:p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
        </div>
      </main>

      <footer className="sticky bottom-0 z-10 w-full max-w-4xl mx-auto p-2 sm:p-4 bg-white/70 dark:bg-slate-900/70 backdrop-blur-lg">
        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </footer>

      <SettingsDrawer 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
        systemPrompt={systemPrompt}
        onSystemPromptChange={handleSystemPromptChange}
      />
    </div>
  );
};

export default App;
