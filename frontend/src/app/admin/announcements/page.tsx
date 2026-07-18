'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Send, Calendar } from 'lucide-react';

export default function AdminAnnouncementsPage() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState('ALL');

  const handleSend = () => {
    // Call POST /api/admin/announcements
    console.log({ title, message, audience });
    alert('Announcement Sent!');
    setTitle('');
    setMessage('');
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Platform Announcements</h1>
      
      <div className="bg-card p-6 rounded-xl border space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Announcement Title</label>
          <input 
            type="text" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-2 border rounded-md bg-background"
            placeholder="e.g. Scheduled Maintenance Notice"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2">Message</label>
          <textarea 
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full p-2 border rounded-md bg-background"
            placeholder="Detailed message for users..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Target Audience</label>
          <select 
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            className="w-full p-2 border rounded-md bg-background"
          >
            <option value="ALL">All Users</option>
            <option value="PREMIUM">Premium Users</option>
            <option value="NEW">New Users (Last 7 Days)</option>
          </select>
        </div>

        <div className="flex gap-4 pt-4">
          <Button onClick={handleSend} className="flex-1">
            <Send className="w-4 h-4 mr-2" /> Send Now
          </Button>
          <Button variant="outline" className="flex-1">
            <Calendar className="w-4 h-4 mr-2" /> Schedule
          </Button>
        </div>
      </div>
    </div>
  );
}
