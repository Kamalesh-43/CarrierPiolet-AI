'use client';

import { useEffect, useState } from 'react';
import { adminService } from '@/services/admin.service';
import { Loader2, Edit3, MessageSquare } from 'lucide-react';

export default function AdminPrompts() {
  const [prompts, setPrompts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPrompt, setEditingPrompt] = useState<any>(null);
  const [promptText, setPromptText] = useState('');

  useEffect(() => {
    fetchPrompts();
  }, []);

  const fetchPrompts = async () => {
    try {
      const data = await adminService.getPrompts();
      setPrompts(data.data);
    } catch (error) {
      console.error('Failed to fetch prompts', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (prompt: any) => {
    setEditingPrompt(prompt);
    setPromptText(prompt.promptText);
  };

  const handleSave = async () => {
    if (!editingPrompt) return;
    try {
      const data = await adminService.updatePrompt(editingPrompt.id, { 
        promptText, 
        version: editingPrompt.version 
      });
      setPrompts(prompts.map(p => p.id === editingPrompt.id ? data.data : p));
      setEditingPrompt(null);
    } catch (error) {
      console.error('Failed to save prompt', error);
      alert('Failed to save prompt');
    }
  };

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex justify-between items-center shrink-0">
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">AI Prompts Management</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        {/* Prompts List */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col h-full lg:col-span-1">
          <div className="p-4 border-b border-gray-100 dark:border-gray-700 shrink-0">
            <h3 className="font-semibold text-gray-900 dark:text-white">Available Templates</h3>
          </div>
          <div className="overflow-y-auto p-2">
            {loading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
              </div>
            ) : prompts.length === 0 ? (
              <div className="text-center py-10 text-gray-500">
                No templates found.
              </div>
            ) : (
              <ul className="space-y-2">
                {prompts.map((prompt) => (
                  <li key={prompt.id}>
                    <button
                      onClick={() => handleEdit(prompt)}
                      className={`w-full text-left px-4 py-3 rounded-lg flex items-start gap-3 transition-colors ${
                        editingPrompt?.id === prompt.id 
                          ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-800 border' 
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 border border-transparent'
                      }`}
                    >
                      <MessageSquare className={`h-5 w-5 shrink-0 ${editingPrompt?.id === prompt.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'}`} />
                      <div>
                        <div className={`font-medium ${editingPrompt?.id === prompt.id ? 'text-indigo-900 dark:text-indigo-200' : 'text-gray-900 dark:text-white'}`}>
                          {prompt.name}
                        </div>
                        <div className="text-xs text-gray-500 mt-1 line-clamp-1">
                          {prompt.description || 'System prompt template'}
                        </div>
                        <div className="text-xs font-mono text-gray-400 mt-2">v{prompt.version}</div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Editor */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col h-full lg:col-span-2">
          {editingPrompt ? (
            <>
              <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <Edit3 className="h-4 w-4" />
                    Editing: {editingPrompt.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">{editingPrompt.description}</p>
                </div>
                <button
                  onClick={handleSave}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Save Changes
                </button>
              </div>
              <div className="flex-1 p-0 flex flex-col min-h-0 bg-gray-50 dark:bg-gray-900">
                <textarea
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  className="flex-1 w-full resize-none p-4 bg-transparent border-0 focus:ring-0 text-gray-900 dark:text-gray-100 font-mono text-sm leading-relaxed"
                  placeholder="Enter system prompt here..."
                />
              </div>
              <div className="p-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 shrink-0 text-xs text-gray-500 flex justify-between">
                <span>Variables can usually be injected via code (e.g., {'{resume_text}'})</span>
                <span>Version: {editingPrompt.version}</span>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
              <MessageSquare className="h-12 w-12 mb-4 opacity-20" />
              <p>Select a prompt template from the list to edit</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
