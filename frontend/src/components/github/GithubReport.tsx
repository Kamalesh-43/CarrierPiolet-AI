'use client';

import { Users, BookOpen, Star, GitFork, ExternalLink, Lightbulb } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface GithubReportProps {
  analysis: any;
}

const COLORS = ['#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#8b5cf6'];

export default function GithubReport({ analysis }: GithubReportProps) {
  if (!analysis) return null;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Profile Header & Score Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Card */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row items-center gap-8">
          <img 
            src={analysis.avatar} 
            alt={analysis.githubUsername} 
            className="w-32 h-32 rounded-full border-4 border-indigo-50 dark:border-indigo-900/30"
          />
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {analysis.githubUsername}
            </h2>
            <a 
              href={analysis.profileUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 font-medium mb-6 transition-colors"
            >
              View on GitHub <ExternalLink className="w-4 h-4 ml-1" />
            </a>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center md:text-left">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center md:justify-start">
                  <Users className="w-4 h-4 mr-1" /> Followers
                </p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{analysis.followers}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center md:justify-start">
                  <BookOpen className="w-4 h-4 mr-1" /> Repos
                </p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{analysis.publicRepos}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center md:justify-start">
                  <Star className="w-4 h-4 mr-1" /> Stars
                </p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{analysis.stars}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center md:justify-start">
                  <GitFork className="w-4 h-4 mr-1" /> Forks
                </p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{analysis.forks}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Score Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">GitHub Score</h3>
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-gray-100 dark:text-gray-700"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={`${analysis.githubScore >= 75 ? 'text-indigo-500' : analysis.githubScore >= 50 ? 'text-amber-500' : 'text-rose-500'}`}
                strokeDasharray={`${analysis.githubScore}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-extrabold text-gray-900 dark:text-white">{analysis.githubScore}</span>
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-1">/ 100</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Language Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Top Languages</h3>
          {analysis.languages && analysis.languages.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analysis.languages}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {analysis.languages.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500 dark:text-gray-400">
              No language data available.
            </div>
          )}
        </div>

        {/* AI Feedback */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
            <Lightbulb className="w-5 h-5 mr-2 text-amber-500" />
            AI Suggestions
          </h3>
          <div className="space-y-4">
            {analysis.feedback && analysis.feedback.length > 0 ? (
              analysis.feedback.map((item: string, index: number) => (
                <div key={index} className="flex items-start">
                  <div className="flex-shrink-0 h-5 w-5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mt-0.5">
                    <span className="text-indigo-600 dark:text-indigo-400 text-xs font-bold">{index + 1}</span>
                  </div>
                  <p className="ml-3 text-sm text-gray-700 dark:text-gray-300">
                    {item}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">Your profile looks great! No specific suggestions right now.</p>
            )}
          </div>
        </div>
        
      </div>
    </div>
  );
}
