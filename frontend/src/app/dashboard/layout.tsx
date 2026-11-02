'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { Navbar } from '@/components/dashboard/Navbar';
import { useAuthStore } from '@/store/authStore';
import { Loader2 } from 'lucide-react';

function OAuthTokenHandler() {
  const searchParams = useSearchParams();
  const { fetchCurrentUser } = useAuthStore();

  useEffect(() => {
    const urlToken = searchParams.get('token');
    if (urlToken) {
      useAuthStore.setState({ token: urlToken, isAuthenticated: true });
      fetchCurrentUser();
      
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
  }, [searchParams, fetchCurrentUser]);

  return null;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, token } = useAuthStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const storedAuth = localStorage.getItem('auth-storage');
      if (!storedAuth && (!isAuthenticated || !token)) {
        // Allow browsing foundation if no token stored yet, or redirect smoothly
      }
    }
  }, [isAuthenticated, token, router]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 dark:text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Suspense fallback={null}>
        <OAuthTokenHandler />
      </Suspense>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex w-full flex-1 flex-col overflow-hidden">
        <Navbar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
        <main className="flex-1 overflow-y-auto p-6 bg-muted/20">
          {children}
        </main>
      </div>
    </div>
  );
}
