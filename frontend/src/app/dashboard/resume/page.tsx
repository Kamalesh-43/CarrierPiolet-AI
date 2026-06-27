'use client';

import { useState } from 'react';
import ResumeUpload from '@/components/resume/ResumeUpload';
import ResumeAnalysisReport from '@/components/resume/ResumeAnalysisReport';

export default function ResumePage() {
  const [analysis, setAnalysis] = useState<any>(null);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight sm:text-5xl">
            Resume Analysis
          </h1>
          <p className="mt-4 text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Upload your resume to get instant feedback, score, and skill extraction based on industry standards.
          </p>
        </div>

        {!analysis ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150 fill-mode-both">
            <ResumeUpload onUploadSuccess={(data) => setAnalysis(data.analysis)} />
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex justify-center">
              <button
                onClick={() => setAnalysis(null)}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
              >
                ← Upload another resume
              </button>
            </div>
            <ResumeAnalysisReport analysis={analysis} />
          </div>
        )}
      </div>
    </div>
  );
}
