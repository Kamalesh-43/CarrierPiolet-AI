'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { Search, BookMarked, PlayCircle, Loader2, BookOpen } from 'lucide-react';

const CATEGORIES = ['All', 'Frontend', 'Backend', 'AI', 'Data Science', 'Cloud', 'Cybersecurity', 'DevOps', 'Mobile Development'];

export default function LearningCenter() {
  const [courses, setCourses] = useState<any[]>([]);
  const [myProgress, setMyProgress] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const { token } = useAuthStore();

  useEffect(() => {
    fetchCourses();
    if (token) {
      fetchMyProgress();
    }
  }, [selectedCategory, token]);

  const fetchCourses = async (search = '') => {
    setLoading(true);
    try {
      const url = new URL('http://localhost:5000/api/learning/courses');
      if (search) url.searchParams.append('search', search);
      if (selectedCategory !== 'All') url.searchParams.append('category', selectedCategory);
      
      const res = await fetch(url.toString());
      const data = await res.json();
      if (data.success) {
        setCourses(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyProgress = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/learning/progress', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setMyProgress(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch progress', error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCourses(searchQuery);
  };

  const toggleBookmark = async (courseId: string) => {
    if (!token) return;
    try {
      await fetch('http://localhost:5000/api/learning/bookmark', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ courseId })
      });
      fetchMyProgress();
    } catch (error) {
      console.error(error);
    }
  };

  const updateStatus = async (courseId: string, status: string, progressPercent: number) => {
    if (!token) return;
    try {
      await fetch('http://localhost:5000/api/learning/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ courseId, status, progressPercent })
      });
      fetchMyProgress();
    } catch (error) {
      console.error(error);
    }
  };

  // Helper to check if bookmarked
  const isBookmarked = (courseId: string) => {
    const progress = myProgress.find((p) => p.courseId === courseId);
    return progress?.isBookmarked || false;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header section */}
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight sm:text-5xl">
            Learning Center
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-500 dark:text-gray-400">
            Discover tailored courses, track your progress, and master new skills.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <form onSubmit={handleSearch} className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 text-gray-900 dark:text-white transition-colors"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </form>

          <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto hide-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Course Grid */}
        <div className="mt-12">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
          ) : courses.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
              <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">No courses found</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Try adjusting your search or filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <div key={course.id} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all duration-300 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-4">
                    <span className="inline-flex items-center rounded-full bg-indigo-50 dark:bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:text-indigo-400 ring-1 ring-inset ring-indigo-700/10 dark:ring-indigo-400/20">
                      {course.category}
                    </span>
                    <button 
                      onClick={() => toggleBookmark(course.id)}
                      className="text-gray-400 hover:text-indigo-500 transition-colors"
                    >
                      <BookMarked className={`h-5 w-5 ${isBookmarked(course.id) ? 'fill-indigo-500 text-indigo-500' : ''}`} />
                    </button>
                  </div>
                  
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">{course.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-3 flex-grow">{course.description}</p>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-6">
                    <span className="font-medium text-gray-900 dark:text-gray-200">{course.provider}</span>
                    <span>{course.difficulty} • {course.durationHours ? `${course.durationHours}h` : 'Self-paced'}</span>
                  </div>

                  <div className="flex gap-3 mt-auto">
                    <a
                      href={course.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex justify-center items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors"
                    >
                      <PlayCircle className="w-4 h-4" /> Start
                    </a>
                    {token && (
                      <button
                        onClick={() => updateStatus(course.id, 'COMPLETED', 100)}
                        className="px-4 py-2 bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-500/20 text-sm font-semibold rounded-xl transition-colors"
                      >
                        Mark Done
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
