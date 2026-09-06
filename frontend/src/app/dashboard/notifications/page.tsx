'use client';

import { useState, useEffect } from 'react';
import { notificationService, NotificationItem } from '@/services/notification.service';
import { useAuthStore } from '@/store/authStore';
import { 
  Bell, FileText, Code, Target, Map, Briefcase, 
  MessageSquare, Bot, CheckCheck, Trash2, CheckCircle, 
  Loader2, Filter, Sparkles, RefreshCw, X, AlertCircle 
} from 'lucide-react';
import Link from 'next/link';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const { user } = useAuthStore();

  useEffect(() => {
    fetchNotifications();
  }, [activeCategory]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationService.getNotifications(activeCategory);
      if (res.success && Array.isArray(res.data)) {
        setNotifications(res.data);
      } else {
        setNotifications([]);
      }
    } catch (error: any) {
      // Fallback empty list gracefully
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, status: 'READ' } : n));
      showToast('success', 'Marked as read');
    } catch (error) {
      showToast('error', 'Failed to update notification');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setActionLoading(true);
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, status: 'READ' })));
      showToast('success', 'All notifications marked as read');
    } catch (error) {
      showToast('error', 'Failed to mark all as read');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await notificationService.deleteNotification(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      showToast('success', 'Notification deleted');
    } catch (error) {
      showToast('error', 'Failed to delete notification');
    }
  };

  const handleCreateSampleNotifications = async () => {
    try {
      setActionLoading(true);
      const targetUserId = user?.id || '';
      const samples = [
        {
          userId: targetUserId,
          category: 'Resume',
          title: 'Resume Score Analysis Completed',
          message: 'Your updated resume score is 85/100. Check ATS optimization suggestions.'
        },
        {
          userId: targetUserId,
          category: 'Job Recommendation',
          title: 'New High Match Job Position Found',
          message: 'Senior Frontend Developer at Stripe (92% Match Score).'
        },
        {
          userId: targetUserId,
          category: 'Skill Gap',
          title: 'Skill Gap Report Ready',
          message: '3 missing skills identified for target role "Full Stack Developer".'
        },
        {
          userId: targetUserId,
          category: 'AI Mentor',
          title: 'Weekly AI Learning Tip',
          message: 'Complete System Design module today to maintain your 5-day streak.'
        }
      ];

      for (const item of samples) {
        await notificationService.sendNotification(item);
      }

      await fetchNotifications();
      showToast('success', 'Sample notifications generated!');
    } catch (error: any) {
      showToast('error', error.response?.data?.message || 'Failed to generate sample notifications');
    } finally {
      setActionLoading(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Resume': return FileText;
      case 'GitHub': return Code;
      case 'Skill Gap': return Target;
      case 'Learning Roadmap': return Map;
      case 'Mock Interview': return MessageSquare;
      case 'Job Recommendation': return Briefcase;
      case 'AI Mentor': return Bot;
      default: return Bell;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Resume': return 'text-blue-500 bg-blue-50 dark:bg-blue-900/20';
      case 'GitHub': return 'text-purple-500 bg-purple-50 dark:bg-purple-900/20';
      case 'Skill Gap': return 'text-orange-500 bg-orange-50 dark:bg-orange-900/20';
      case 'Learning Roadmap': return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20';
      case 'Mock Interview': return 'text-pink-500 bg-pink-50 dark:bg-pink-900/20';
      case 'Job Recommendation': return 'text-rose-500 bg-rose-50 dark:bg-rose-900/20';
      case 'AI Mentor': return 'text-indigo-500 bg-indigo-50 dark:bg-indigo-900/20';
      default: return 'text-gray-500 bg-gray-50 dark:bg-gray-800';
    }
  };

  const categories = [
    'ALL',
    'Resume',
    'GitHub',
    'Skill Gap',
    'Learning Roadmap',
    'Mock Interview',
    'Job Recommendation',
    'AI Mentor',
  ];

  const displayedNotifications = notifications.filter(n => {
    if (unreadOnly && n.status !== 'UNREAD') return false;
    return true;
  });

  const unreadCount = notifications.filter(n => n.status === 'UNREAD').length;

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Notifications Center
            </h1>
            {unreadCount > 0 && (
              <span className="px-3 py-1 text-xs font-bold rounded-full bg-indigo-600 text-white shadow-sm">
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Stay updated with your career progression, job matches, and AI mentor alerts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchNotifications}
            className="p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            title="Refresh notifications"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              disabled={actionLoading}
              className="inline-flex items-center px-4 py-2 text-sm font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors disabled:opacity-70"
            >
              <CheckCheck className="w-4 h-4 mr-2" />
              Mark All Read
            </button>
          )}

          <Link
            href="/dashboard/settings"
            className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Settings
          </Link>
        </div>
      </div>

      {/* Toast Alert */}
      {message.text && (
        <div className={`p-4 rounded-xl border flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-300 ${
          message.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800/50 dark:text-emerald-300' 
            : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/30 dark:border-rose-800/50 dark:text-rose-300'
        }`}>
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <span className="text-sm font-medium">{message.text}</span>
          </div>
          <button onClick={() => setMessage({ type: '', text: '' })} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-400 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => setUnreadOnly(e.target.checked)}
            className="rounded border-gray-300 dark:border-gray-700 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
          />
          Unread Only
        </label>
      </div>

      {/* Main List Container */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
            <p className="text-sm font-medium">Fetching notifications...</p>
          </div>
        ) : displayedNotifications.length > 0 ? (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {displayedNotifications.map((item) => {
              const Icon = getCategoryIcon(item.category);
              const iconColors = getCategoryColor(item.category);
              const isUnread = item.status === 'UNREAD';

              return (
                <div
                  key={item.id}
                  className={`p-5 flex items-start gap-4 transition-colors hover:bg-gray-50/50 dark:hover:bg-gray-800/40 ${
                    isUnread ? 'bg-indigo-50/20 dark:bg-indigo-950/10' : ''
                  }`}
                >
                  <div className={`p-3 rounded-xl ${iconColors} shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <h4 className={`text-sm font-bold text-gray-900 dark:text-white ${isUnread ? 'font-extrabold' : ''}`}>
                          {item.title}
                        </h4>
                        {isUnread && (
                          <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"></span>
                        )}
                      </div>
                      <span className="text-xs text-gray-400 shrink-0">
                        {new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-3">
                      {item.message}
                    </p>

                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                        {item.category}
                      </span>

                      {isUnread && (
                        <button
                          onClick={() => handleMarkAsRead(item.id)}
                          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 transition-colors"
                        >
                          Mark as read
                        </button>
                      )}

                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-xs font-medium text-gray-400 hover:text-rose-600 transition-colors ml-auto flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="p-4 rounded-full bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 mb-4">
              <Bell className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No Notifications Found</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-6">
              You are all caught up! When new alerts, resume scores, or job recommendations arrive, they will appear here.
            </p>
            <button
              onClick={handleCreateSampleNotifications}
              disabled={actionLoading}
              className="inline-flex items-center px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-sm disabled:opacity-70"
            >
              {actionLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
              Generate Test Notifications
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
