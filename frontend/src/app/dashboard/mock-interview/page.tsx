'use client';

import { Construction } from 'lucide-react';

export default function MockInterviewPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 animate-in fade-in zoom-in duration-500">
      <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-full mb-6">
        <Construction className="w-16 h-16 text-indigo-500 dark:text-indigo-400" />
      </div>
      <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-4">
        Mock Interview
      </h1>
      <p className="text-lg text-gray-500 dark:text-gray-400 max-w-xl mb-8">
        We're working hard to bring this feature to life. The Mock Interview module will be available soon as part of the CareerPilot AI experience.
      </p>
      <div className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-full shadow-sm text-indigo-700 bg-indigo-100 dark:bg-indigo-900/50 dark:text-indigo-300">
        Coming Soon
      </div>
    </div>
  );
}
