'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  FileText,
  Code,
  Target,
  Map,
  Briefcase,
  Search,
  MessageSquare,
  Bot,
  User,
  LogOut,
  MonitorSmartphone,
  Newspaper,
  Bell,
  GraduationCap,
  Settings,
  X
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Resume Analysis', href: '/dashboard/resume', icon: FileText },
  { name: 'GitHub Analysis', href: '/dashboard/github', icon: Code },
  { name: 'Skill Gap', href: '/dashboard/skill-gap', icon: Target },
  { name: 'Roadmap', href: '/dashboard/roadmap', icon: Map },
  { name: 'Projects', href: '/dashboard/projects', icon: Briefcase },
  { name: 'Internships', href: '/dashboard/internships', icon: Search },
  { name: 'Mock Interview', href: '/dashboard/mock-interview', icon: MessageSquare },
  { name: 'AI Mentor', href: '/dashboard/career-mentor', icon: Bot },
  { name: 'Portfolio Builder', href: '/dashboard/portfolio', icon: MonitorSmartphone },
  { name: 'Resume Builder', href: '/dashboard/resume-builder', icon: Newspaper },
  { name: 'Learning Center', href: '/dashboard/learning', icon: GraduationCap },
  { name: 'Notifications', href: '/dashboard/notifications', icon: Bell },
];

const bottomNavItems = [
  { name: 'Profile', href: '/dashboard/profile', icon: User },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { logout } = useAuthStore();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden" 
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar container */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-full w-64 flex-col border-r bg-background px-3 py-4 transition-transform duration-200 ease-in-out md:static md:translate-x-0 md:z-auto",
          isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="mb-8 flex items-center justify-between px-3">
          <div className="flex items-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-xl">
              AI
            </div>
            <span className="ml-3 text-lg font-bold tracking-tight">AI Road</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  onClick={() => onClose?.()}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
        
        <div className="mt-auto pt-4 border-t">
          <nav className="flex flex-col gap-1">
            {bottomNavItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  onClick={() => onClose?.()}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
            <button
              onClick={() => {
                onClose?.();
                logout();
              }}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground text-left"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </nav>
        </div>
      </aside>
    </>
  );
}
