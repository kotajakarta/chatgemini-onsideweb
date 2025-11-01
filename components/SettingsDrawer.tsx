import React, { useState, useEffect } from 'react';
import type { CustomPrompt } from '../types';
import { getPrompts, savePrompts } from '../services/promptService';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  systemPrompt: string;
  onSystemPromptChange: (newPrompt: string) => void;
}

const SettingsDrawer: React.FC<SettingsDrawerProps> = ({ isOpen, onClose, systemPrompt, onSystemPromptChange }) => {
  const [activePromptText, setActivePromptText] = useState(systemPrompt);
  const [customPrompts, setCustomPrompts] = useState<CustomPrompt[]>([]);
  const [editingPrompt, setEditingPrompt] = useState<CustomPrompt | null>(null);

  useEffect(() => {
    setActivePromptText(systemPrompt);
  }, [systemPrompt]);
  
  useEffect(() => {
    if (isOpen) {
        setCustomPrompts(getPrompts());
        setEditingPrompt(null); // Reset editing state when drawer opens
    }
  }, [isOpen]);

  const handleSaveAndClose = () => {
    onSystemPromptChange(activePromptText);
    onClose();
  };

  const handleSelectPrompt = (prompt: CustomPrompt) => {
    setActivePromptText(prompt.text);
  };
  
  const handleStartEditing = (prompt: CustomPrompt) => {
    setEditingPrompt(JSON.parse(JSON.stringify(prompt))); // Deep copy to avoid mutating state directly
  };

  const handleCancelEditing = () => {
    setEditingPrompt(null);
  };
  
  const handleUpdatePrompt = () => {
    if (!editingPrompt || !editingPrompt.name.trim() || !editingPrompt.text.trim()) return;

    const updatedPrompts = customPrompts.map(p => p.id === editingPrompt.id ? editingPrompt : p);
    setCustomPrompts(updatedPrompts);
    savePrompts(updatedPrompts);
    setEditingPrompt(null);
  };

  const handleAddNewPrompt = () => {
    const newPrompt: CustomPrompt = {
        id: Date.now().toString(),
        name: 'New Custom Prompt',
        text: 'You are a helpful assistant.'
    };
    const updatedPrompts = [...customPrompts, newPrompt];
    setCustomPrompts(updatedPrompts);
    savePrompts(updatedPrompts);
    handleStartEditing(newPrompt);
  };
  
  const handleDeletePrompt = (promptId: string) => {
    if (window.confirm("Are you sure you want to delete this prompt?")) {
        const updatedPrompts = customPrompts.filter(p => p.id !== promptId);
        setCustomPrompts(updatedPrompts);
        savePrompts(updatedPrompts);
        if (editingPrompt?.id === promptId) {
            setEditingPrompt(null);
        }
    }
  };

  return (
    <>
      <div className={`fixed inset-0 bg-black bg-opacity-60 z-40 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose}></div>
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-slate-800 shadow-xl z-50 transform transition-transform ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
            <div className="flex justify-between items-center p-4 border-b dark:border-slate-700 flex-shrink-0">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Agent Settings</h2>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-600 dark:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
            
            <div className="flex-grow overflow-y-auto">
                {/* Current Prompt Editor */}
                <div className="p-6 border-b dark:border-slate-700">
                    <label htmlFor="system-prompt" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Active System Prompt
                    </label>
                    <textarea id="system-prompt" rows={8} value={activePromptText} onChange={(e) => setActivePromptText(e.target.value)} className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 dark:bg-slate-700 dark:text-white resize-none" placeholder="e.g., You are a helpful assistant..." />
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">This message defines the agent's current personality. Changes will start a new chat upon saving.</p>
                </div>

                {/* Saved Prompts Manager */}
                <div className="p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Saved Prompts</h3>
                        <button onClick={handleAddNewPrompt} className="text-sm bg-indigo-500 text-white py-1.5 px-3 rounded-lg hover:bg-indigo-600 transition-colors font-semibold">+ Add New</button>
                    </div>
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                        {customPrompts.map(prompt => (
                            editingPrompt?.id === prompt.id ? (
                                // Editing View
                                <div key={prompt.id} className="p-4 border rounded-lg dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50">
                                    <input type="text" value={editingPrompt.name} onChange={(e) => setEditingPrompt({...editingPrompt, name: e.target.value})} className="w-full p-2 mb-2 border rounded dark:bg-slate-800 dark:border-slate-500" placeholder="Prompt Name"/>
                                    <textarea value={editingPrompt.text} onChange={(e) => setEditingPrompt({...editingPrompt, text: e.target.value})} rows={4} className="w-full p-2 mb-2 border rounded dark:bg-slate-800 dark:border-slate-500 resize-none" placeholder="Prompt Text"/>
                                    <div className="flex gap-2 justify-end">
                                        <button onClick={handleCancelEditing} className="text-sm py-1 px-3 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600">Cancel</button>
                                        <button onClick={handleUpdatePrompt} className="text-sm bg-green-500 text-white py-1 px-3 rounded-lg hover:bg-green-600">Save</button>
                                    </div>
                                </div>
                            ) : (
                                // Normal View
                                <div key={prompt.id} className="flex items-center justify-between p-3 bg-white dark:bg-slate-700/50 rounded-lg shadow-sm border dark:border-slate-700">
                                    <p className="font-medium truncate pr-2">{prompt.name}</p>
                                    <div className="flex items-center gap-1 flex-shrink-0">
                                        <button onClick={() => handleSelectPrompt(prompt)} className="p-2 text-xs bg-indigo-100 dark:bg-indigo-500/30 text-indigo-700 dark:text-indigo-200 rounded-md hover:bg-indigo-200 dark:hover:bg-indigo-500/50 font-semibold">Select</button>
                                        <button onClick={() => handleStartEditing(prompt)} className="p-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600" aria-label="Edit prompt">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-500 dark:text-slate-300" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                                        </button>
                                        <button onClick={() => handleDeletePrompt(prompt.id)} className="p-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600" aria-label="Delete prompt">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                                        </button>
                                    </div>
                                </div>
                            )
                        ))}
                    </div>
                </div>
            </div>

            <div className="p-4 border-t dark:border-slate-700 flex-shrink-0">
                <button onClick={handleSaveAndClose} className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 transition-colors">
                    Save and Restart Chat
                </button>
            </div>
        </div>
      </div>
    </>
  );
};

export default SettingsDrawer;