
import React, { useState, useRef, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { ChatMessage } from '../types';
import Spinner from './Spinner';
import { Icon } from './Icons';

type ModelType = 'gemini-2.5-flash' | 'gemini-2.5-flash-lite';

const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState<ModelType>('gemini-2.5-flash');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: input }] };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const responseText = await geminiService.chat(messages, input, model);
      const modelMessage: ChatMessage = { role: 'model', parts: [{ text: responseText }] };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error('Chatbot error:', error);
      const errorMessage: ChatMessage = { role: 'model', parts: [{ text: "I'm having trouble connecting. Please try again." }] };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-red-900/50 p-4 sm:p-6 rounded-lg shadow-2xl flex flex-col h-[80vh] max-h-[800px] animate-fade-in">
      <div className="flex justify-between items-center mb-4 border-b-2 border-yellow-500/50 pb-2">
        <h2 className="text-3xl font-bold text-yellow-400">AI Fan Chat</h2>
        <div className="flex items-center space-x-2 bg-red-800 p-1 rounded-full text-sm">
          <button onClick={() => setModel('gemini-2.5-flash')} className={`px-3 py-1 rounded-full transition-colors ${model === 'gemini-2.5-flash' ? 'bg-yellow-400 text-red-900 font-semibold' : 'text-yellow-200'}`}>
            Standard
          </button>
          <button onClick={() => setModel('gemini-2.5-flash-lite')} className={`px-3 py-1 rounded-full transition-colors ${model === 'gemini-2.5-flash-lite' ? 'bg-yellow-400 text-red-900 font-semibold' : 'text-yellow-200'}`}>
            Fast
          </button>
        </div>
      </div>
      <div className="flex-grow overflow-y-auto pr-2 space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl ${msg.role === 'user' ? 'bg-yellow-400 text-red-900' : 'bg-red-800 text-yellow-100'}`}>
              <p className="whitespace-pre-wrap">{msg.parts[0].text}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl bg-red-800 text-yellow-100">
              <Spinner size="sm" />
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>
      <form onSubmit={handleSendMessage} className="mt-4 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about East Bengal..."
          className="flex-grow bg-red-800 border border-yellow-500/50 rounded-full py-3 px-5 text-white placeholder-yellow-200/50 focus:outline-none focus:ring-2 focus:ring-yellow-400"
        />
        <button type="submit" disabled={loading} className="bg-yellow-400 text-red-900 rounded-full p-3 hover:bg-yellow-300 disabled:bg-yellow-600 disabled:cursor-not-allowed transition-colors">
          <Icon name="send" className="w-6 h-6" />
        </button>
      </form>
    </div>
  );
};

export default Chatbot;
