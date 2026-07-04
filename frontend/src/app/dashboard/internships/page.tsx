'use client';

import { useState, useEffect } from 'react';
import { 
  Briefcase, 
  MapPin, 
  DollarSign, 
  Clock, 
  Bookmark, 
  BookmarkCheck,
  Search,
  Filter,
  Sparkles,
  ChevronRight,
  ExternalLink,
  X,
  Target
} from 'lucide-react';
import { jobService, JobRecommendation, SavedJob } from '@/services/job.service';

export default function JobsPage() {
  const [activeTab, setActiveTab] = useState<'recommendations' | 'search' | 'saved'>('recommendations');
  const [jobs, setJobs] = useState<JobRecommendation[]>([]);
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState({ role: '', location: '', workMode: '' });
  const [selectedJob, setSelectedJob] = useState<JobRecommendation | null>(null);

  useEffect(() => {
    fetchSavedJobs();
    if (activeTab === 'recommendations') {
      fetchRecommendations();
    } else if (activeTab === 'search') {
      handleSearch();
    }
  }, [activeTab]);

  const fetchRecommendations = async () => {
    setIsLoading(true);
    try {
      const res = await jobService.getRecommendations();
      setJobs(res.data || []);
    } catch (error) {
      console.error('Failed to fetch recommendations', error);
    }
    setIsLoading(false);
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    try {
      const res = await jobService.searchJobs(searchQuery);
      setJobs(res.data || []);
    } catch (error) {
      console.error('Failed to search jobs', error);
    }
    setIsLoading(false);
  };

  const fetchSavedJobs = async () => {
    try {
      const res = await jobService.getSavedJobs();
      setSavedJobs(res.data || []);
    } catch (error) {
      console.error('Failed to fetch saved jobs', error);
    }
  };

  const toggleSaveJob = async (jobId: string, isSaved: boolean, savedJobId?: string) => {
    try {
      if (isSaved && savedJobId) {
        await jobService.removeSavedJob(savedJobId);
      } else {
        await jobService.saveJob(jobId);
      }
      fetchSavedJobs();
    } catch (error) {
      console.error('Failed to toggle save job', error);
    }
  };

  const isJobSaved = (jobId: string) => savedJobs.find(sj => sj.jobRecommendationId === jobId);

  const renderJobCard = (job: JobRecommendation) => {
    const savedInfo = isJobSaved(job.id);
    const isSaved = !!savedInfo;

    return (
      <div key={job.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all duration-200 animate-in fade-in slide-in-from-bottom-4">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{job.title}</h3>
            <p className="text-gray-500 dark:text-gray-400 font-medium">{job.company}</p>
          </div>
          <button 
            onClick={() => toggleSaveJob(job.id, isSaved, savedInfo?.id)}
            className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            {isSaved ? <BookmarkCheck className="w-6 h-6 text-indigo-600 dark:text-indigo-400" /> : <Bookmark className="w-6 h-6" />}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
            <MapPin className="w-4 h-4 mr-2 text-gray-400" />
            {job.location}
          </div>
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
            <Briefcase className="w-4 h-4 mr-2 text-gray-400" />
            {job.workMode}
          </div>
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
            <DollarSign className="w-4 h-4 mr-2 text-gray-400" />
            {job.salary}
          </div>
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
            <Clock className="w-4 h-4 mr-2 text-gray-400" />
            Just now
          </div>
        </div>

        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {job.requiredSkills.slice(0, 3).map(skill => (
              <span key={skill} className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-md">
                {skill}
              </span>
            ))}
            {job.requiredSkills.length > 3 && (
              <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-md">
                +{job.requiredSkills.length - 3} more
              </span>
            )}
          </div>
        </div>

        {job.matchPercentage && (
          <div className="mb-4 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg flex items-center justify-between">
            <div className="flex items-center">
              <Sparkles className="w-5 h-5 text-indigo-500 mr-2" />
              <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">AI Match Score</span>
            </div>
            <div className="flex items-center">
              <div className="w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded-full mr-3 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" 
                  style={{ width: `${job.matchPercentage}%` }}
                />
              </div>
              <span className="font-bold text-gray-900 dark:text-white">{job.matchPercentage}%</span>
            </div>
          </div>
        )}

        <button 
          onClick={() => setSelectedJob(job)}
          className="w-full flex items-center justify-center py-2 px-4 border border-indigo-200 dark:border-indigo-800 text-sm font-medium rounded-lg text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
        >
          View Details
          <ChevronRight className="w-4 h-4 ml-1" />
        </button>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          AI Job Recommendations
        </h1>
        <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
          Discover internships and jobs perfectly tailored to your skills and GitHub profile.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 border-b border-gray-200 dark:border-gray-800 mb-6">
        {[
          { id: 'recommendations', label: 'For You', icon: Sparkles },
          { id: 'search', label: 'Search', icon: Search },
          { id: 'saved', label: 'Saved', icon: Bookmark }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`
              flex items-center px-4 py-3 text-sm font-medium border-b-2 transition-colors
              ${activeTab === tab.id 
                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' 
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }
            `}
          >
            <tab.icon className="w-4 h-4 mr-2" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      {activeTab === 'search' && (
        <form onSubmit={handleSearch} className="mb-8 bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col md:flex-row gap-4 animate-in fade-in">
          <div className="flex-1">
            <label className="sr-only">Role</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Job title or keyword"
                value={searchQuery.role}
                onChange={e => setSearchQuery({...searchQuery, role: e.target.value})}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-gray-900 dark:text-white"
              />
            </div>
          </div>
          <div className="flex-1">
            <label className="sr-only">Location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="City or state"
                value={searchQuery.location}
                onChange={e => setSearchQuery({...searchQuery, location: e.target.value})}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-gray-900 dark:text-white"
              />
            </div>
          </div>
          <div className="w-full md:w-48">
            <select
              value={searchQuery.workMode}
              onChange={e => setSearchQuery({...searchQuery, workMode: e.target.value})}
              className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-gray-900 dark:text-white"
            >
              <option value="">Any Mode</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="on-site">On-site</option>
            </select>
          </div>
          <button type="submit" className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors shadow-sm">
            Find Jobs
          </button>
        </form>
      )}

      {/* Content Area */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 h-64 animate-pulse">
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-6"></div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
              </div>
              <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {activeTab === 'saved' ? (
            savedJobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedJobs.map(sj => renderJobCard(sj.job))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                <Bookmark className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No saved jobs yet</h3>
                <p className="text-gray-500 dark:text-gray-400">Keep track of opportunities you're interested in by clicking the bookmark icon.</p>
              </div>
            )
          ) : (
            jobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {jobs.map(job => renderJobCard(job))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                <Search className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No jobs found</h3>
                <p className="text-gray-500 dark:text-gray-400">Try adjusting your filters or search criteria.</p>
              </div>
            )
          )}
        </>
      )}

      {/* Job Details Modal/Drawer */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-900 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{selectedJob.title}</h2>
                <div className="text-lg text-indigo-600 dark:text-indigo-400 font-medium">{selectedJob.company}</div>
              </div>
              <button 
                onClick={() => setSelectedJob(null)}
                className="p-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <div className="flex flex-wrap gap-4 mb-8">
                <span className="flex items-center px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300">
                  <MapPin className="w-4 h-4 mr-2 text-gray-500" />
                  {selectedJob.location}
                </span>
                <span className="flex items-center px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300">
                  <Briefcase className="w-4 h-4 mr-2 text-gray-500" />
                  {selectedJob.workMode}
                </span>
                <span className="flex items-center px-3 py-1 bg-green-100 dark:bg-green-900/30 rounded-full text-sm font-medium text-green-700 dark:text-green-400">
                  <DollarSign className="w-4 h-4 mr-1 text-green-500" />
                  {selectedJob.salary}
                </span>
              </div>

              {selectedJob.explanation && (
                <div className="mb-8 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-100 dark:border-indigo-800/50 rounded-xl p-5">
                  <div className="flex items-center mb-3">
                    <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mr-2" />
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">AI Match Insights</h3>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                    {selectedJob.explanation}
                  </p>
                  
                  <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white/60 dark:bg-gray-900/60 rounded-lg p-4 backdrop-blur-sm border border-white/20 dark:border-gray-700/50">
                      <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Interview Difficulty</div>
                      <div className="text-lg font-bold text-gray-900 dark:text-white flex items-center">
                        <Target className="w-5 h-5 mr-2 text-orange-500" />
                        {selectedJob.interviewDifficulty}
                      </div>
                    </div>
                    
                    <div className="bg-white/60 dark:bg-gray-900/60 rounded-lg p-4 backdrop-blur-sm border border-white/20 dark:border-gray-700/50">
                      <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Prep Topics</div>
                      <ul className="list-disc pl-5 text-sm text-gray-800 dark:text-gray-200 space-y-1">
                        {selectedJob.prepTopics?.map((topic, i) => (
                          <li key={i}>{topic}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              <div className="mb-8">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedJob.requiredSkills.map(skill => (
                    <span key={skill} className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-800 dark:text-gray-200">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {selectedJob.missingSkills && selectedJob.missingSkills.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Skills to Improve</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.missingSkills.map(skill => (
                      <span key={skill} className="px-3 py-1.5 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800/50 rounded-lg text-sm font-medium text-orange-800 dark:text-orange-300">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 flex justify-end gap-4">
              <button 
                onClick={() => setSelectedJob(null)}
                className="px-6 py-2.5 font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
              <a 
                href={selectedJob.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2.5 font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center shadow-md shadow-indigo-500/20"
              >
                Apply Now
                <ExternalLink className="w-4 h-4 ml-2" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
