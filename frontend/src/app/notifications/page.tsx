'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Bell, CheckCircle, Trash2, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    // In a real app, fetch from /api/notifications
    setNotifications([
      { id: '1', category: 'Resume', title: 'Resume Analysis Complete', message: 'Your resume score increased to 85!', status: 'UNREAD', createdAt: new Date().toISOString() },
      { id: '2', category: 'Job Recommendation', title: 'New Job Match', message: 'Google is hiring Frontend Engineers.', status: 'READ', createdAt: new Date(Date.now() - 86400000).toISOString() },
    ]);
  }, []);

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Bell className="w-8 h-8 text-primary" /> Notifications
        </h1>
        <Button variant="outline" onClick={() => {}}>
          <CheckCircle className="w-4 h-4 mr-2" /> Mark all as read
        </Button>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search notifications..." 
            className="w-full pl-10 pr-4 py-2 border rounded-md bg-background"
          />
        </div>
        <Button variant="secondary">
          <Filter className="w-4 h-4 mr-2" /> Filter
        </Button>
      </div>

      <div className="space-y-4">
        {notifications.map((notif) => (
          <motion.div 
            key={notif.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-lg border flex gap-4 ${notif.status === 'UNREAD' ? 'bg-primary/5 border-primary/20' : 'bg-card'}`}
          >
            <div className="mt-1">
              {notif.status === 'UNREAD' ? (
                <div className="w-2 h-2 rounded-full bg-primary" />
              ) : (
                <div className="w-2 h-2" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-semibold text-primary uppercase tracking-wider">{notif.category}</span>
                  <h3 className="text-lg font-semibold mt-1">{notif.title}</h3>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(notif.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-muted-foreground mt-2">{notif.message}</p>
            </div>
            <div className="flex flex-col gap-2">
              {notif.status === 'UNREAD' && (
                <Button variant="ghost" size="icon" title="Mark as read">
                  <CheckCircle className="w-4 h-4" />
                </Button>
              )}
              <Button variant="ghost" size="icon" className="text-destructive" title="Delete">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
