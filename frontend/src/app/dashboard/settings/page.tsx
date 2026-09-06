'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { settingsService } from '@/services/settings.service';
import { 
  User, Lock, Bell, Palette, Shield, Globe, 
  Trash2, AlertTriangle, Loader2, Save, Download,
  Briefcase, GraduationCap, Link2, CheckCircle2,
  Sparkles, X, Plus, Clock, Monitor, Moon, Sun, Smartphone,
  Check, Eye, ShieldCheck, Mail, Sliders
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { user: authUser, logout } = useAuthStore();
  const router = useRouter();

  // State sections
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    bio: '',
    phone: '',
    location: '',
    targetRole: '',
    profileImage: '',
    role: 'USER',
  });

  const [careerPref, setCareerPref] = useState({
    careerRole: '',
    experienceLevel: 'ENTRY',
    workMode: 'HYBRID',
    salaryRange: '50k-100k',
    preferredLocations: [] as string[],
    targetCompanies: [] as string[],
  });

  const [learningPref, setLearningPref] = useState({
    dailyStudyGoal: 2,
    preferredFormat: 'VIDEO',
    difficultyPreference: 'INTERMEDIATE',
    techStackInterests: [] as string[],
    studyReminderTime: '09:00',
  });

  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: true,
    marketingEmails: false,
    jobAlerts: true,
    weeklyDigest: true,
  });

  const [appearance, setAppearance] = useState({
    theme: 'system',
    fontSize: 'medium',
    compactMode: false,
    accentColor: 'indigo',
  });

  const [privacy, setPrivacy] = useState({
    profileVisibility: 'public',
    portfolioVisibility: 'public',
    showActivity: true,
    showGithubStats: true,
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Tag inputs state
  const [newLocation, setNewLocation] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newTech, setNewTech] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await settingsService.getSettings();
      if (res.success && res.data) {
        const { name, email, role, profileImage, targetRole, userSettings } = res.data;
        setProfile({
          name: name || '',
          email: email || '',
          bio: userSettings?.bio || '',
          phone: userSettings?.phone || '',
          location: userSettings?.location || '',
          targetRole: targetRole || userSettings?.careerRole || '',
          profileImage: profileImage || '',
          role: role || 'USER',
        });

        if (userSettings) {
          setCareerPref({
            careerRole: userSettings.careerRole || targetRole || '',
            experienceLevel: userSettings.experienceLevel || 'ENTRY',
            workMode: userSettings.workMode || 'HYBRID',
            salaryRange: userSettings.salaryRange || '50k-100k',
            preferredLocations: userSettings.preferredLocations || [],
            targetCompanies: userSettings.targetCompanies || [],
          });

          setLearningPref({
            dailyStudyGoal: userSettings.dailyStudyGoal || 2,
            preferredFormat: userSettings.preferredFormat || 'VIDEO',
            difficultyPreference: userSettings.difficultyPreference || 'INTERMEDIATE',
            techStackInterests: userSettings.techStackInterests || [],
            studyReminderTime: userSettings.studyReminderTime || '09:00',
          });

          setNotifications({
            emailNotifications: userSettings.emailNotifications ?? true,
            pushNotifications: userSettings.pushNotifications ?? true,
            marketingEmails: userSettings.marketingEmails ?? false,
            jobAlerts: true,
            weeklyDigest: true,
          });

          setAppearance({
            theme: userSettings.theme || 'system',
            fontSize: userSettings.fontSize || 'medium',
            compactMode: userSettings.compactMode ?? false,
            accentColor: userSettings.accentColor || 'indigo',
          });

          setPrivacy({
            profileVisibility: userSettings.profileVisibility || 'public',
            portfolioVisibility: userSettings.portfolioVisibility || 'public',
            showActivity: userSettings.showActivity ?? true,
            showGithubStats: userSettings.showGithubStats ?? true,
          });
        }
      }
    } catch (error: any) {
      showMessage('error', 'Failed to load user settings');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updateProfile({
        name: profile.name,
        email: profile.email,
        profileImage: profile.profileImage,
        targetRole: profile.targetRole,
      });
      await settingsService.updatePreferences({
        bio: profile.bio,
        phone: profile.phone,
        location: profile.location,
        careerRole: profile.targetRole,
      });
      if (useAuthStore.getState().fetchCurrentUser) {
        await useAuthStore.getState().fetchCurrentUser();
      }
      showMessage('success', 'Profile information saved to database successfully');
    } catch (error: any) {
      showMessage('error', error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCareer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updatePreferences(careerPref);
      showMessage('success', 'Career target preferences saved to database successfully');
    } catch (error: any) {
      showMessage('error', 'Failed to update career preferences');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveLearning = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updatePreferences(learningPref);
      showMessage('success', 'Learning & AI preferences saved to database successfully');
    } catch (error: any) {
      showMessage('error', 'Failed to update learning preferences');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotifications = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updatePreferences(notifications);
      showMessage('success', 'Notification preferences saved to database successfully');
    } catch (error: any) {
      showMessage('error', 'Failed to update notification preferences');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAppearance = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updatePreferences(appearance);
      // Apply theme dynamically to HTML element
      if (appearance.theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else if (appearance.theme === 'light') {
        document.documentElement.classList.remove('dark');
      }
      showMessage('success', 'Appearance & Theme settings saved to database');
    } catch (error: any) {
      showMessage('error', 'Failed to update appearance settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePrivacy = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updatePreferences(privacy);
      showMessage('success', 'Privacy & visibility settings saved to database');
    } catch (error: any) {
      showMessage('error', 'Failed to update privacy settings');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      showMessage('error', 'New passwords do not match');
      return;
    }
    setSaving(true);
    try {
      await settingsService.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      showMessage('success', 'Password updated successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      showMessage('error', error.response?.data?.message || 'Failed to update password');
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = async () => {
    setExporting(true);
    try {
      const res = await settingsService.exportUserData();
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(res.data || res, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `ai_road_user_data_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showMessage('success', 'Personal data exported successfully!');
    } catch (error: any) {
      showMessage('error', 'Failed to export data');
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await settingsService.deleteAccount();
      logout();
      router.push('/login');
    } catch (error: any) {
      showMessage('error', 'Failed to delete account');
      setShowDeleteConfirm(false);
    }
  };

  // Helper Tag Adding
  const addTag = (type: 'location' | 'company' | 'tech') => {
    if (type === 'location' && newLocation.trim()) {
      if (!careerPref.preferredLocations.includes(newLocation.trim())) {
        setCareerPref({
          ...careerPref,
          preferredLocations: [...careerPref.preferredLocations, newLocation.trim()]
        });
      }
      setNewLocation('');
    } else if (type === 'company' && newCompany.trim()) {
      if (!careerPref.targetCompanies.includes(newCompany.trim())) {
        setCareerPref({
          ...careerPref,
          targetCompanies: [...careerPref.targetCompanies, newCompany.trim()]
        });
      }
      setNewCompany('');
    } else if (type === 'tech' && newTech.trim()) {
      if (!learningPref.techStackInterests.includes(newTech.trim())) {
        setLearningPref({
          ...learningPref,
          techStackInterests: [...learningPref.techStackInterests, newTech.trim()]
        });
      }
      setNewTech('');
    }
  };

  const removeTag = (type: 'location' | 'company' | 'tech', value: string) => {
    if (type === 'location') {
      setCareerPref({
        ...careerPref,
        preferredLocations: careerPref.preferredLocations.filter(item => item !== value)
      });
    } else if (type === 'company') {
      setCareerPref({
        ...careerPref,
        targetCompanies: careerPref.targetCompanies.filter(item => item !== value)
      });
    } else if (type === 'tech') {
      setLearningPref({
        ...learningPref,
        techStackInterests: learningPref.techStackInterests.filter(item => item !== value)
      });
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile & Info', icon: User, desc: 'Personal details and avatar' },
    { id: 'career', label: 'Career Targets', icon: Briefcase, desc: 'Target role, level & companies' },
    { id: 'learning', label: 'AI & Learning', icon: GraduationCap, desc: 'Study goals & tech stack' },
    { id: 'notifications', label: 'Notifications', icon: Bell, desc: 'Email, push & alerts' },
    { id: 'appearance', label: 'Appearance', icon: Palette, desc: 'Theme & visual preferences' },
    { id: 'security', label: 'Privacy & Security', icon: Shield, desc: 'Password, visibility & export' },
    { id: 'integrations', label: 'Integrations', icon: Link2, desc: 'Connected accounts & APIs' },
  ];

  const presetAvatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  ];

  if (loading) {
    return (
      <div className="flex h-[75vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-600 dark:text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
            Settings & Preferences
            <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
              Pro Account
            </span>
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Configure your personal profile, career targets, AI preferences, theme, and security controls.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportData}
            disabled={exporting}
            className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
          >
            {exporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
            Export Data
          </button>
        </div>
      </div>

      {/* Global Alert Notification Banner */}
      {message.text && (
        <div className={`p-4 rounded-xl border flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-300 ${
          message.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800/50 dark:text-emerald-300' 
            : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/30 dark:border-rose-800/50 dark:text-rose-300'
        }`}>
          <div className="flex items-center gap-3">
            {message.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" /> : <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />}
            <span className="text-sm font-medium">{message.text}</span>
          </div>
          <button onClick={() => setMessage({ type: '', text: '' })} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Layout */}
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Navigation Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <nav className="space-y-1.5 bg-white dark:bg-gray-900 p-2 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-start gap-3.5 p-3 rounded-xl transition-all text-left ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                  }`}
                >
                  <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${isActive ? 'text-white' : 'text-gray-400 dark:text-gray-500'}`} />
                  <div>
                    <div className="text-sm font-semibold leading-tight">{tab.label}</div>
                    <div className={`text-xs mt-0.5 ${isActive ? 'text-indigo-100' : 'text-gray-500 dark:text-gray-400'}`}>
                      {tab.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Main Content Container */}
        <div className="flex-1 min-w-0">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-6 sm:p-8">
            
            {/* TAB 1: PROFILE & PERSONAL INFO */}
            {activeTab === 'profile' && (
              <form onSubmit={handleSaveProfile} className="space-y-8">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Profile Information</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Manage your identity details, bio, and avatar.
                  </p>
                </div>

                {/* Avatar Selection */}
                <div className="space-y-4 pt-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Profile Image</label>
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative">
                      {profile.profileImage ? (
                        <img src={profile.profileImage} alt="Avatar" className="w-20 h-20 rounded-full object-cover border-2 border-indigo-500 shadow-md" />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-extrabold text-2xl border-2 border-indigo-500/30">
                          {profile.name ? profile.name[0].toUpperCase() : 'U'}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3 flex-1 w-full">
                      <div className="flex items-center gap-3">
                        {presetAvatars.map((url, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setProfile({ ...profile, profileImage: url })}
                            className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all ${profile.profileImage === url ? 'border-indigo-600 scale-110 shadow' : 'border-transparent opacity-70 hover:opacity-100'}`}
                          >
                            <img src={url} alt={`Preset ${idx}`} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                      <input
                        type="url"
                        placeholder="Or enter custom image URL (https://...)"
                        value={profile.profileImage}
                        onChange={(e) => setProfile({ ...profile, profileImage: e.target.value })}
                        className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
                    <input
                      type="email"
                      required
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Target Career Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Senior Frontend Developer"
                      value={profile.targetRole}
                      onChange={(e) => setProfile({ ...profile, targetRole: e.target.value })}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Location</label>
                    <input
                      type="text"
                      placeholder="San Francisco, CA, USA"
                      value={profile.location}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Bio / Summary</label>
                    <textarea
                      rows={3}
                      placeholder="Share a brief overview of your background, experience, and career aspirations..."
                      value={profile.bio}
                      onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors shadow-sm disabled:opacity-70"
                  >
                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                    Save Profile Changes
                  </button>
                </div>
              </form>
            )}

            {/* TAB 2: CAREER TARGETS */}
            {activeTab === 'career' && (
              <form onSubmit={handleSaveCareer} className="space-y-8">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Career & Target Preferences</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Customizes your job match scores, skill gap recommendations, and AI mentor roadmaps.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Experience Level</label>
                    <select
                      value={careerPref.experienceLevel}
                      onChange={(e) => setCareerPref({ ...careerPref, experienceLevel: e.target.value })}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="ENTRY">Entry Level / Junior (0-2 years)</option>
                      <option value="MID">Mid-Level (2-5 years)</option>
                      <option value="SENIOR">Senior Level (5-8 years)</option>
                      <option value="LEAD">Lead / Architect (8+ years)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Preferred Work Mode</label>
                    <select
                      value={careerPref.workMode}
                      onChange={(e) => setCareerPref({ ...careerPref, workMode: e.target.value })}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="REMOTE">Remote Only</option>
                      <option value="HYBRID">Hybrid (Remote + Office)</option>
                      <option value="ONSITE">Onsite / In-Office</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Expected Salary Range (USD)</label>
                    <select
                      value={careerPref.salaryRange}
                      onChange={(e) => setCareerPref({ ...careerPref, salaryRange: e.target.value })}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="0-50k">$0 - $50,000 / yr</option>
                      <option value="50k-100k">$50,000 - $100,000 / yr</option>
                      <option value="100k-150k">$100,000 - $150,000 / yr</option>
                      <option value="150k+">$150,000+ / yr</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Target Role Title</label>
                    <input
                      type="text"
                      placeholder="e.g. AI Engineer"
                      value={careerPref.careerRole}
                      onChange={(e) => setCareerPref({ ...careerPref, careerRole: e.target.value })}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Locations Tag Manager */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Preferred Locations</label>
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      placeholder="Add city or region (e.g. New York, Remote, London)"
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag('location'); }}}
                      className="flex-1 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => addTag('location')}
                      className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl text-sm font-semibold transition-colors flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {careerPref.preferredLocations.map((loc) => (
                      <span key={loc} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                        {loc}
                        <button type="button" onClick={() => removeTag('location', loc)} className="hover:text-indigo-900 dark:hover:text-indigo-100">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                    {careerPref.preferredLocations.length === 0 && (
                      <span className="text-xs text-gray-400 italic">No preferred locations added yet.</span>
                    )}
                  </div>
                </div>

                {/* Target Companies Tag Manager */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Target Companies Wishlist</label>
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      placeholder="Add company name (e.g. Google, Stripe, OpenAI)"
                      value={newCompany}
                      onChange={(e) => setNewCompany(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag('company'); }}}
                      className="flex-1 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => addTag('company')}
                      className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl text-sm font-semibold transition-colors flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {careerPref.targetCompanies.map((comp) => (
                      <span key={comp} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        {comp}
                        <button type="button" onClick={() => removeTag('company', comp)} className="hover:text-emerald-900 dark:hover:text-emerald-100">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                    {careerPref.targetCompanies.length === 0 && (
                      <span className="text-xs text-gray-400 italic">No target companies added yet.</span>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors shadow-sm disabled:opacity-70"
                  >
                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                    Save Career Target Preferences
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: AI & LEARNING */}
            {activeTab === 'learning' && (
              <form onSubmit={handleSaveLearning} className="space-y-8">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">AI & Learning Preferences</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Control how the AI mentor schedules your daily tasks and recommends learning resources.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Daily Study Goal: <span className="font-bold text-indigo-600 dark:text-indigo-400">{learningPref.dailyStudyGoal} hours/day</span>
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={8}
                      step={1}
                      value={learningPref.dailyStudyGoal}
                      onChange={(e) => setLearningPref({ ...learningPref, dailyStudyGoal: parseInt(e.target.value) })}
                      className="w-full accent-indigo-600 cursor-pointer h-2 bg-gray-200 dark:bg-gray-700 rounded-lg"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>1 hr (Casual)</span>
                      <span>4 hrs (Dedicated)</span>
                      <span>8 hrs (Intensive)</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Preferred Resource Format</label>
                    <select
                      value={learningPref.preferredFormat}
                      onChange={(e) => setLearningPref({ ...learningPref, preferredFormat: e.target.value })}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="VIDEO">Video Courses & Tutorials</option>
                      <option value="ARTICLES">Articles & Documentation</option>
                      <option value="BOOKS">Technical Books & Guides</option>
                      <option value="INTERACTIVE">Interactive Practice & Coding Hubs</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Difficulty Starting Level</label>
                    <select
                      value={learningPref.difficultyPreference}
                      onChange={(e) => setLearningPref({ ...learningPref, difficultyPreference: e.target.value })}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="BEGINNER">Beginner Fundamentals</option>
                      <option value="INTERMEDIATE">Intermediate Applications</option>
                      <option value="ADVANCED">Advanced / Deep Architecture</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Daily Study Reminder Time</label>
                    <input
                      type="time"
                      value={learningPref.studyReminderTime}
                      onChange={(e) => setLearningPref({ ...learningPref, studyReminderTime: e.target.value })}
                      className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Tech Stack Interests Tag Manager */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Interested Tech Stack & Skills</label>
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      placeholder="Add tech stack (e.g. Next.js, Python, PostgreSQL, System Design)"
                      value={newTech}
                      onChange={(e) => setNewTech(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag('tech'); }}}
                      className="flex-1 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => addTag('tech')}
                      className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl text-sm font-semibold transition-colors flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {learningPref.techStackInterests.map((tech) => (
                      <span key={tech} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                        {tech}
                        <button type="button" onClick={() => removeTag('tech', tech)} className="hover:text-purple-900 dark:hover:text-purple-100">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                    {learningPref.techStackInterests.length === 0 && (
                      <span className="text-xs text-gray-400 italic">No tech stack interests added yet.</span>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors shadow-sm disabled:opacity-70"
                  >
                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                    Save Learning Preferences
                  </button>
                </div>
              </form>
            )}

            {/* TAB 4: NOTIFICATIONS */}
            {activeTab === 'notifications' && (
              <form onSubmit={handleSaveNotifications} className="space-y-8">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Notification Controls</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Choose how and when AI Road alerts you about your progress and opportunities.
                  </p>
                </div>

                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  <div className="py-4 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Email Notifications</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Receive roadmap updates and mentor recommendations via email.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifications.emailNotifications}
                        onChange={(e) => setNotifications({ ...notifications, emailNotifications: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div className="py-4 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Push Notifications</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Instant browser notifications for mock interview reminders and tasks.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifications.pushNotifications}
                        onChange={(e) => setNotifications({ ...notifications, pushNotifications: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div className="py-4 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Job & Internship Alerts</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Get notified when a new high-matching job position is discovered.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifications.jobAlerts}
                        onChange={(e) => setNotifications({ ...notifications, jobAlerts: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div className="py-4 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Weekly Performance Digest</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Summary of GitHub commits, resume score gains, and modules completed.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifications.weeklyDigest}
                        onChange={(e) => setNotifications({ ...notifications, weeklyDigest: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div className="py-4 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Marketing & Feature Updates</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Product announcements, new feature releases, and career tips.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifications.marketingEmails}
                        onChange={(e) => setNotifications({ ...notifications, marketingEmails: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors shadow-sm disabled:opacity-70"
                  >
                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                    Save Notification Settings
                  </button>
                </div>
              </form>
            )}

            {/* TAB 5: APPEARANCE */}
            {activeTab === 'appearance' && (
              <form onSubmit={handleSaveAppearance} className="space-y-8">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Appearance & Theme</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Customize the interface appearance, font sizing, and accent colors.
                  </p>
                </div>

                {/* Theme Mode Selector */}
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Theme Mode</label>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { id: 'light', label: 'Light', icon: Sun },
                      { id: 'dark', label: 'Dark', icon: Moon },
                      { id: 'system', label: 'System Sync', icon: Monitor },
                    ].map((item) => {
                      const Icon = item.icon;
                      const isSelected = appearance.theme === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setAppearance({ ...appearance, theme: item.id })}
                          className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                            isSelected
                              ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 shadow-sm'
                              : 'border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-700'
                          }`}
                        >
                          <Icon className="w-6 h-6" />
                          <span className="text-xs font-bold">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Font Size Selector */}
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Font Size Scale</label>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { id: 'small', label: 'Small (14px)' },
                      { id: 'medium', label: 'Medium (16px)' },
                      { id: 'large', label: 'Large (18px)' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setAppearance({ ...appearance, fontSize: item.id })}
                        className={`p-3 rounded-xl border-2 text-center text-xs font-semibold transition-all ${
                          appearance.fontSize === item.id
                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300'
                            : 'border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Compact Mode Switch */}
                <div className="py-4 border-t border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Compact Interface Mode</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Reduces component margins and padding for dense data density.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={appearance.compactMode}
                      onChange={(e) => setAppearance({ ...appearance, compactMode: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors shadow-sm disabled:opacity-70"
                  >
                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                    Apply Theme & Appearance Settings
                  </button>
                </div>
              </form>
            )}

            {/* TAB 6: PRIVACY & SECURITY */}
            {activeTab === 'security' && (
              <div className="space-y-10">
                {/* Password Form */}
                <form onSubmit={handlePasswordChange} className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Password & Security</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Update your account authentication password.
                    </p>
                  </div>

                  <div className="space-y-4 max-w-lg">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Current Password</label>
                      <input
                        type="password"
                        required
                        value={passwords.currentPassword}
                        onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                        className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">New Password</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={passwords.newPassword}
                        onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                        className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Confirm New Password</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={passwords.confirmPassword}
                        onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                        className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors shadow-sm disabled:opacity-70"
                    >
                      {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Lock className="w-4 h-4 mr-2" />}
                      Update Password
                    </button>
                  </div>
                </form>

                <hr className="border-gray-100 dark:border-gray-800" />

                {/* Privacy Visibility Controls */}
                <form onSubmit={handleSavePrivacy} className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Profile & Visibility Controls</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Control who can discover your portfolio and career progress.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Profile Visibility</label>
                      <select
                        value={privacy.profileVisibility}
                        onChange={(e) => setPrivacy({ ...privacy, profileVisibility: e.target.value })}
                        className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="public">Public (Visible to everyone)</option>
                        <option value="recruiters_only">Recruiters Only</option>
                        <option value="private">Private (Only me)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Portfolio Link Visibility</label>
                      <select
                        value={privacy.portfolioVisibility}
                        onChange={(e) => setPrivacy({ ...privacy, portfolioVisibility: e.target.value })}
                        className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="public">Public Indexing</option>
                        <option value="link_only">Link Only (Unlisted)</option>
                        <option value="private">Private Password Protected</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center px-4 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 dark:bg-gray-800 dark:hover:bg-gray-700 text-white font-medium text-sm transition-colors"
                    >
                      <Save className="w-4 h-4 mr-2" /> Save Privacy Controls
                    </button>
                  </div>
                </form>

                <hr className="border-gray-100 dark:border-gray-800" />

                {/* Danger Zone */}
                <div className="rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/20 p-6 space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-rose-900 dark:text-rose-300 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                      Danger Zone
                    </h3>
                    <p className="text-xs text-rose-700 dark:text-rose-400 mt-1">
                      Deleting your account will purge all your resumes, roadmaps, interview records, and activity stats. This action cannot be undone.
                    </p>
                  </div>

                  <div>
                    {!showDeleteConfirm ? (
                      <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(true)}
                        className="inline-flex items-center px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors shadow-sm"
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Delete Account
                      </button>
                    ) : (
                      <div className="flex items-center gap-3 animate-in fade-in zoom-in duration-200">
                        <span className="text-xs font-bold text-rose-900 dark:text-rose-300">Confirm permanent deletion?</span>
                        <button
                          type="button"
                          onClick={handleDeleteAccount}
                          className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold transition-colors"
                        >
                          Yes, Delete Immediately
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowDeleteConfirm(false)}
                          className="px-4 py-2 rounded-xl bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-semibold border border-gray-300 dark:border-gray-700 hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* TAB 7: INTEGRATIONS */}
            {activeTab === 'integrations' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Connected Services & APIs</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Manage third-party connections and authentication providers.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* GitHub Card */}
                  <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40 flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 dark:text-white text-base">GitHub Account</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          Connected
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Used for repository commits analysis and skill gap detection.
                      </p>
                    </div>
                  </div>

                  {/* Google OAuth Card */}
                  <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40 flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 dark:text-white text-base">Google OAuth</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          Connected
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Single Sign-On enabled for seamless access.
                      </p>
                    </div>
                  </div>

                  {/* Portfolio Sync Card */}
                  <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40 flex items-start justify-between sm:col-span-2">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 dark:text-white text-base">Portfolio Builder Publishing Sync</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                          Active
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Automatically syncs your latest resume skills, projects, and certifications to your hosted portfolio site.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}
