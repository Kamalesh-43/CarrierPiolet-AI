import { CheckCircle, Briefcase, GraduationCap, Award, Star } from 'lucide-react';

interface ResumeAnalysisReportProps {
  analysis: any;
}

export default function ResumeAnalysisReport({ analysis }: ResumeAnalysisReportProps) {
  if (!analysis) return null;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Score Card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row items-center justify-between">
        <div className="mb-6 md:mb-0">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Resume Score</h2>
          <p className="text-gray-500 dark:text-gray-400">Based on industry standards and best practices.</p>
        </div>
        
        <div className="relative w-32 h-32 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              className="text-gray-200 dark:text-gray-700"
              strokeWidth="3"
              stroke="currentColor"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className={`${analysis.resumeScore >= 70 ? 'text-green-500' : analysis.resumeScore >= 40 ? 'text-yellow-500' : 'text-red-500'}`}
              strokeDasharray={`${analysis.resumeScore}, 100`}
              strokeWidth="3"
              strokeLinecap="round"
              stroke="currentColor"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">{analysis.resumeScore}</span>
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">/ 100</span>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Info */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center mb-4">
            <CheckCircle className="w-5 h-5 mr-2 text-indigo-500" />
            Contact Information
          </h3>
          <div className="space-y-3 text-sm">
            <p><span className="text-gray-500 dark:text-gray-400">Name:</span> <span className="font-medium text-gray-900 dark:text-white">{analysis.name || 'Not found'}</span></p>
            <p><span className="text-gray-500 dark:text-gray-400">Email:</span> <span className="font-medium text-gray-900 dark:text-white">{analysis.email || 'Not found'}</span></p>
            <p><span className="text-gray-500 dark:text-gray-400">Phone:</span> <span className="font-medium text-gray-900 dark:text-white">{analysis.phone || 'Not found'}</span></p>
          </div>
        </div>

        {/* Skills */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center mb-4">
            <Star className="w-5 h-5 mr-2 text-indigo-500" />
            Skills Detected
          </h3>
          <div className="flex flex-wrap gap-2">
            {analysis.skills && analysis.skills.length > 0 ? (
              analysis.skills.map((skill: string, index: number) => (
                <span key={index} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-medium border border-indigo-100 dark:border-indigo-800">
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">No specific skills detected.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
