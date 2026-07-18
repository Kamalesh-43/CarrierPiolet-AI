'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { useAdminStore } from '@/store/adminStore';
import { Loader2 } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, token } = useAdminStore();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Allow login page access
    if (pathname === '/admin/login') return;

    if (!isAuthenticated || !token) {
      router.push('/admin/login');
    }
  }, [isAuthenticated, token, router, pathname]);

  if (!mounted) return null;

  // Render just the page if it's login
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-900">
      <AdminSidebar />
      <div className="flex w-full flex-1 flex-col overflow-hidden">
        {/* Simple top bar for admin */}
        <header className="h-14 border-b bg-white dark:bg-gray-950 flex items-center px-6">
          <h1 className="text-lg font-semibold">Admin Panel</h1>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
