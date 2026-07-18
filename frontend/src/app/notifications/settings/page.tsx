'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Settings, Save } from 'lucide-react';

export default function NotificationSettingsPage() {
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    pushNotifications: true,
    jobAlerts: true,
    internshipAlerts: true,
    mentorMessages: true,
    weeklyReports: true,
    marketingEmails: false,
  });

  const handleToggle = (key: keyof typeof preferences) => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    // Save to API
    console.log('Saved preferences', preferences);
  };

  return (
    <div className="container mx-auto p-6 max-w-3xl">
      <div className="flex items-center gap-3 mb-8">
        <Settings className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-bold">Notification Preferences</h1>
      </div>

      <div className="space-y-8 bg-card p-6 rounded-xl border">
        
        <div>
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">Global Settings</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Email Notifications</p>
                <p className="text-sm text-muted-foreground">Receive updates directly to your inbox</p>
              </div>
              <Switch checked={preferences.emailNotifications} onCheckedChange={() => handleToggle('emailNotifications')} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Push Notifications</p>
                <p className="text-sm text-muted-foreground">Receive browser push notifications when active</p>
              </div>
              <Switch checked={preferences.pushNotifications} onCheckedChange={() => handleToggle('pushNotifications')} />
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">Category Preferences</h2>
          <div className="space-y-4">
            {[
              { key: 'jobAlerts', label: 'Job Alerts', desc: 'Get notified about new job matches' },
              { key: 'internshipAlerts', label: 'Internship Alerts', desc: 'Get notified about new internships' },
              { key: 'mentorMessages', label: 'AI Mentor Messages', desc: 'Updates and nudges from your AI Mentor' },
              { key: 'weeklyReports', label: 'Weekly Progress Reports', desc: 'Receive your personalized weekly AI report' },
              { key: 'marketingEmails', label: 'Marketing & Offers', desc: 'Updates about CareerPilot AI features and offers' }
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{label}</p>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
                <Switch 
                  checked={preferences[key as keyof typeof preferences]} 
                  onCheckedChange={() => handleToggle(key as keyof typeof preferences)} 
                />
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <Button onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" /> Save Preferences
          </Button>
        </div>

      </div>
    </div>
  );
}
