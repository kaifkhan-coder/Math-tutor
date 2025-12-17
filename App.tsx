import React, { useState, useCallback, useEffect } from 'react';
import MessageList from './components/MessageList';
import InputControls from './components/InputControls';
import { Message } from './types';
import { geminiService } from './services/geminiService';
import { WELCOME_MESSAGE } from './constants';
import { Calculator } from 'lucide-react';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: WELCOME_MESSAGE,
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize chat service on mount
  useEffect(() => {
    geminiService.startChat();
  }, []);

  const handleSendMessage = useCallback(async (text: string, image?: string) => {
    // 1. Add user message to state
    const userMsgId = Date.now().toString();
    const newUserMsg: Message = {
      id: userMsgId,
      role: 'user',
      text: text,
      image: image,
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setIsLoading(true);

    try {
      // 2. Prepare placeholder for AI response
      const aiMsgId = (Date.now() + 1).toString();
      const newAiMsg: Message = {
        id: aiMsgId,
        role: 'model',
        text: '', // Starts empty
      };
      
      setMessages((prev) => [...prev, newAiMsg]);

      // 3. Stream response
      let accumulatedText = '';
      const stream = geminiService.sendMessageStream(text, image);

      for await (const chunk of stream) {
        accumulatedText += chunk;
        setMessages((prev) => 
          prev.map((msg) => 
            msg.id === aiMsgId ? { ...msg, text: accumulatedText } : msg
          )
        );
      }
    } catch (error) {
      console.error("Failed to send message", error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'model',
          text: "I'm sorry, I encountered an error while thinking about that. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Header */}
      <header className="flex-none bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-3 shadow-sm z-20">
        <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
          <Calculator size={24} />
        </div>
        <div>
          <h1 className="font-bold text-lg text-slate-800">Socratic Math Tutor</h1>
          <p className="text-xs text-slate-500">Step-by-step guidance • Gemini 3.0 Pro</p>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative max-w-3xl mx-auto w-full shadow-xl bg-white/50 backdrop-blur-sm h-full">
        <MessageList messages={messages} isLoading={isLoading} />
        
        {/* Spacer for fixed input */}
        <div className="h-24"></div>
      </main>

      {/* Input Controls */}
      <InputControls onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  );
};

export default App;
