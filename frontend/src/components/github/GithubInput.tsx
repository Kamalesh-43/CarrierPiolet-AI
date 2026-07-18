'use client';

import { useState } from 'react';
import { GitBranch, Loader2, Search } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export default function GithubInput({ onAnalyzeSuccess }: { onAnalyzeSuccess: (data: any) => void }) {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { token } = useAuthStore();

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !token) return;

    setLoading(true);
    setError(null);

    // Extract username if user pastes a full URL (e.g., https://github.com/username)
    let cleanUsername = username.trim();
    if (cleanUsername.includes('github.com/')) {
      cleanUsername = cleanUsername.split('github.com/')[1].split('/')[0];
    }
    // Also remove any leading '@' if they typed it
    cleanUsername = cleanUsername.replace(/^@/, '');

    try {
      const response = await fetch('http://localhost:5000/api/github/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ username: cleanUsername }),
      });

      const data = await response.json();

      if (data.success) {
        onAnalyzeSuccess(data.data);
      } else {
        setError(data.message || 'Failed to analyze GitHub profile');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while connecting to the server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 transition-all duration-300">
      <div className="flex flex-col items-center text-center mb-8">
        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
          <GitBranch className="w-8 h-8 text-gray-900 dark:text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Connect GitHub</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          Enter your GitHub username to analyze your profile, repositories, and get a personalized developer score.
        </p>
      </div>

      <form onSubmit={handleAnalyze} className="space-y-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-500 dark:text-gray-400 font-medium">github.com/</span>
          </div>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="block w-full pl-[95px] pr-10 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white sm:text-sm transition-colors"
            placeholder="username"
            required
          />
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600 dark:text-red-400 text-center animate-in fade-in duration-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !username.trim()}
          className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />
              Analyzing Profile...
            </>
          ) : (
            'Analyze GitHub Profile'
          )}
        </button>
      </form>
    </div>
  );
}
