import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 text-center px-4">
      <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full mb-6">
        <AlertCircle className="w-16 h-16 text-red-500 dark:text-red-400" />
      </div>
      <h1 className="text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-4">
        404
      </h1>
      <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">Page Not Found</h2>
      <p className="text-lg text-gray-500 dark:text-gray-400 max-w-md mb-8">
        Oops! The page you are looking for doesn't exist or has been moved.
      </p>
      <Link 
        href="/dashboard"
        className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
