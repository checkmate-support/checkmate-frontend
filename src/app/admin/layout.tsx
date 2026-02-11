'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { authApi, UserResponse } from '@/lib/api/auth';
import {
  Users,
  Ticket,
  GamepadIcon,
  BarChart3,
  ChevronRight,
  LogOut,
  Shield,
  Settings
} from 'lucide-react';
import { ChessKing } from '@/components/icons';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<UserResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true; // Prevent state updates after unmount

    const checkAdmin = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          router.push('/?login=true');
          return;
        }

        const userData = await authApi.getCurrentUser();

        if (!isMounted) return; // Component unmounted, don't update state

        if (userData.role !== 'ADMIN') {
          router.push('/dashboard');
          return;
        }

        setUser(userData);
      } catch (error) {
        console.error('Failed to verify admin:', error);
        router.push('/?login=true');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    checkAdmin();

    return () => {
      isMounted = false; // Cleanup on unmount
    };
  }, [router]);

  const handleLogout = () => {
    authApi.logout();
  };

  const navItems = [
    { href: '/admin', label: 'Overview', icon: BarChart3 },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/admin/invite-codes', label: 'Invite Codes', icon: Ticket },
    { href: '/admin/games', label: 'Game History', icon: GamepadIcon },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-black-primary flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <ChessKing className="w-12 h-12 text-gold-accent animate-pulse" size={48} />
          <p className="text-white-60">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-black-primary">
      {/* Sidebar */}
      <aside className="fixed top-0 left-0 h-full w-64 bg-zinc-900 border-r border-white-20 z-40">
        {/* Logo */}
        <div className="p-6 border-b border-white-20">
          <Link href="/admin" className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-gold-accent" />
            <div>
              <h1 className="text-xl font-bold text-white-primary">Admin Panel</h1>
              <p className="text-xs text-white-60">Checkmate Arena</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="p-4">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href ||
                (item.href !== '/admin' && pathname?.startsWith(item.href));

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      isActive
                        ? 'bg-gold-accent text-black-primary font-semibold'
                        : 'text-white-60 hover:bg-white-10 hover:text-white-primary'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                    {isActive && <ChevronRight size={16} className="ml-auto" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Info & Logout */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white-20">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gold-accent/20 flex items-center justify-center">
              <Shield className="w-5 h-5 text-gold-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white-primary truncate">
                {user.username}
              </p>
              <p className="text-xs text-white-60">Administrator</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-white-60 hover:text-white-primary hover:bg-white-10 rounded-lg transition-all"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-zinc-900/80 backdrop-blur-sm border-b border-white-20">
          <div className="px-8 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white-primary">
                  {navItems.find(item => pathname === item.href ||
                    (item.href !== '/admin' && pathname?.startsWith(item.href)))?.label || 'Admin Panel'}
                </h2>
                <p className="text-sm text-white-60 mt-1">
                  Manage platform, users, and analytics
                </p>
              </div>
              <Link
                href="/dashboard"
                className="px-4 py-2 text-sm text-white-60 hover:text-white-primary border border-white-20 hover:border-gold-accent/50 rounded-lg transition-all"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
