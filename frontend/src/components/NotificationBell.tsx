'use client';

import { useState } from 'react';
import { Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  
  // Dummy state, should be fetched from API
  const unreadCount = 3;

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-secondary transition-colors"
      >
        <Bell className="w-6 h-6 text-foreground" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-background" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-2 w-80 bg-card border rounded-xl shadow-lg overflow-hidden z-50"
          >
            <div className="p-4 border-b flex justify-between items-center bg-muted/30">
              <h3 className="font-semibold">Notifications</h3>
              <Link href="/notifications" className="text-xs text-primary hover:underline">
                View all
              </Link>
            </div>
            <div className="max-h-[300px] overflow-y-auto">
              {/* Dummy notification items */}
              <div className="p-4 border-b hover:bg-muted/50 cursor-pointer">
                <div className="flex justify-between items-start mb-1">
                  <span className="text-xs font-bold text-primary">RESUME</span>
                  <span className="text-xs text-muted-foreground">2m ago</span>
                </div>
                <p className="text-sm font-medium">Your resume analysis is complete!</p>
              </div>
              <div className="p-4 border-b hover:bg-muted/50 cursor-pointer">
                <div className="flex justify-between items-start mb-1">
                  <span className="text-xs font-bold text-primary">ROADMAP</span>
                  <span className="text-xs text-muted-foreground">1h ago</span>
                </div>
                <p className="text-sm font-medium">You have pending tasks for today.</p>
              </div>
            </div>
            <div className="p-3 text-center bg-muted/30">
              <Link href="/notifications/settings" className="text-xs text-muted-foreground hover:text-foreground">
                Notification Settings
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
