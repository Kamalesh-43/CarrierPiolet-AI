'use client';

import { useState } from 'react';
import GithubInput from '@/components/github/GithubInput';
import GithubReport from '@/components/github/GithubReport';
import { ArrowLeft } from 'lucide-react';

export default function GithubAnalyzerPage() {
  const [analysis, setAnalysis] = useState<any>(null);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="max-w-7xl mx-auto space-y-12">
        
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight sm:text-5xl">
            GitHub Profile Analyzer
          </h1>
          <p className="mt-4 text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Connect your GitHub account to receive a comprehensive analysis of your repositories, languages, and overall developer score.
          </p>
        </div>

        {!analysis ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150 fill-mode-both">
            <GithubInput onAnalyzeSuccess={(data) => setAnalysis(data)} />
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-center">
              <button
                onClick={() => setAnalysis(null)}
                className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Analyze another profile
              </button>
            </div>
            <GithubReport analysis={analysis} />
          </div>
        )}

      </div>
    </div>
  );
}
