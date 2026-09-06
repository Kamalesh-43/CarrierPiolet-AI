'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  MessageSquare,
  Bell,
  Shield,
  Settings,
  LogOut,
  LineChart
} from 'lucide-react';
import { useAdminStore } from '@/store/adminStore';

const navItems = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Analytics', href: '/admin/analytics', icon: LineChart },
  { name: 'Users', href: '/admin/users', icon: Users },
  { name: 'Resources', href: '/admin/resources', icon: BookOpen },
  { name: 'Prompts', href: '/admin/prompts', icon: MessageSquare },
  { name: 'Notifications', href: '/admin/notifications', icon: Bell },
  { name: 'Audit Logs', href: '/admin/audit-logs', icon: Shield },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { logout } = useAdminStore();

  return (
    <div className="flex h-screen w-64 flex-col border-r bg-gray-900 text-white px-3 py-4">
      <div className="mb-8 flex items-center px-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500 text-white font-bold text-xl">
          CP
        </div>
        <span className="ml-3 text-lg font-bold tracking-tight">Admin Portal</span>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-indigo-600 text-white" 
                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
      
      <div className="mt-auto pt-4 border-t border-gray-800">
        <nav className="flex flex-col gap-1">
          <button
            onClick={() => {
              logout();
              window.location.href = '/admin/login';
            }}
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-gray-800 hover:text-white text-left"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </nav>
      </div>
    </div>
  );
}
