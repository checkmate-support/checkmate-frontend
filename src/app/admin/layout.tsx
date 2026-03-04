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
  Settings,
  Menu,
  X,
  Bell
} from 'lucide-react';
import { ChessKing } from '@/components/icons';
import { cn } from '@/lib/utils';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<UserResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
    { href: '/admin/notifications', label: 'Notifications', icon: Bell },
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
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/80 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed top-0 h-full w-64 bg-zinc-900 border-r border-white-20 z-50 transition-transform duration-300",
        "lg:left-0 lg:translate-x-0",
        isMobileMenuOpen ? "left-0 translate-x-0" : "-translate-x-full"
      )}>
        {/* Logo */}
        <div className="p-6 border-b border-white-20 relative">
          {/* Mobile Close Button */}
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden absolute top-6 right-6 text-white-60 hover:text-white-primary transition-colors"
          >
            <X size={24} />
          </button>

          <Link href="/admin" className="flex items-center gap-3" onClick={() => setIsMobileMenuOpen(false)}>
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
                    onClick={() => setIsMobileMenuOpen(false)}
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
      <main className="lg:ml-64 min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-zinc-900/80 backdrop-blur-sm border-b border-white-20">
          <div className="px-4 md:px-8 py-4">
            <div className="flex items-center justify-between gap-4">
              {/* Hamburger Menu Button (Mobile Only) */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2 text-white-primary hover:bg-white-10 rounded-lg transition-colors"
                aria-label="Open menu"
              >
                <Menu size={24} />
              </button>

              <div className="flex-1 min-w-0">
                <h2 className="text-xl md:text-2xl font-bold text-white-primary">
                  {navItems.find(item => pathname === item.href ||
                    (item.href !== '/admin' && pathname?.startsWith(item.href)))?.label || 'Admin Panel'}
                </h2>
                <p className="text-sm text-white-60 mt-1 hidden sm:block">
                  Manage platform, users, and analytics
                </p>
              </div>
              <Link
                href="/dashboard"
                className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm text-white-60 hover:text-white-primary border border-white-20 hover:border-gold-accent/50 rounded-lg transition-all"
              >
                <span>Back to Dashboard</span>
              </Link>
              <Link
                href="/dashboard"
                className="sm:hidden p-2 text-white-60 hover:text-white-primary border border-white-20 hover:border-gold-accent/50 rounded-lg transition-all"
                aria-label="Back to Dashboard"
              >
                <ChevronRight size={20} className="rotate-180" />
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
