import React, { useState, useRef, ChangeEvent, KeyboardEvent } from 'react';
import { Send, ImagePlus, X } from 'lucide-react';

interface InputControlsProps {
  onSendMessage: (text: string, image?: string) => void;
  isLoading: boolean;
}

const InputControls: React.FC<InputControlsProps> = ({ onSendMessage, isLoading }) => {
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = () => {
    if ((!inputText.trim() && !selectedImage) || isLoading) return;
    
    onSendMessage(inputText, selectedImage || undefined);
    
    // Reset state
    setInputText('');
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    
    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    // Auto-resize
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
  };

  const clearImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-slate-200 p-4 pb-6 z-10">
      <div className="max-w-3xl mx-auto flex flex-col gap-2">
        
        {/* Image Preview */}
        {selectedImage && (
          <div className="relative inline-block self-start mb-2 group">
            <img 
              src={selectedImage} 
              alt="Preview" 
              className="h-20 w-auto rounded-lg border border-slate-200 shadow-sm"
            />
            <button
              onClick={clearImage}
              className="absolute -top-2 -right-2 bg-slate-800 text-white rounded-full p-1 shadow-md hover:bg-red-500 transition-colors"
            >
              <X size={12} />
            </button>
          </div>
        )}

        <div className="flex items-end gap-2 bg-white border border-slate-300 rounded-2xl px-2 py-2 shadow-sm focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all">
          {/* File Upload Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="p-2 text-slate-400 hover:text-blue-600 transition-colors rounded-full hover:bg-slate-50 disabled:opacity-50"
            title="Upload an image"
          >
            <ImagePlus size={24} />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept="image/*"
            className="hidden"
          />

          {/* Text Input */}
          <textarea
            ref={textareaRef}
            value={inputText}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Type a math problem or ask 'Why?'..."
            rows={1}
            disabled={isLoading}
            className="flex-1 max-h-[120px] bg-transparent border-none focus:ring-0 resize-none py-3 text-slate-700 placeholder:text-slate-400"
          />

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={(!inputText.trim() && !selectedImage) || isLoading}
            className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors shadow-sm mb-1"
          >
            <Send size={20} />
          </button>
        </div>
        
        <div className="text-center">
             <p className="text-xs text-slate-400">
               Using Gemini 3 Pro with Thinking Mode for deep reasoning.
             </p>
        </div>
      </div>
    </div>
  );
};

export default InputControls;
