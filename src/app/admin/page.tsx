'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Users,
  Ticket,
  GamepadIcon,
  TrendingUp,
  DollarSign,
  Shield,
  Activity,
  Trophy
} from 'lucide-react';
import { adminApi, OverviewStats, Activity as ActivityType } from '@/lib/api/admin';
import { useAuth } from '@/contexts/AuthContext';

interface StatCard {
  title: string;
  value: string;
  change: string;
  icon: any;
  trend: 'up' | 'down' | 'neutral';
}

export default function AdminOverviewPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const [stats, setStats] = useState<StatCard[]>([
    {
      title: 'Total Users',
      value: '0',
      change: '+0%',
      icon: Users,
      trend: 'up',
    },
    {
      title: 'Active Invite Codes',
      value: '0',
      change: '0 total',
      icon: Ticket,
      trend: 'neutral',
    },
    {
      title: 'Total Games',
      value: '0',
      change: '+0 today',
      icon: GamepadIcon,
      trend: 'up',
    },
    {
      title: 'Platform Revenue',
      value: '$0',
      change: '+$0 this week',
      icon: DollarSign,
      trend: 'up',
    },
  ]);

  const [recentActivity, setRecentActivity] = useState<Array<{
    type: string;
    message: string;
    time: string;
    icon: any;
  }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Wait for auth to complete before fetching stats
    if (authLoading) {
      return;
    }

    // Redirect if not authenticated or user not loaded
    if (!isAuthenticated || !user) {
      router.push('/?login=true');
      return;
    }

    // Additional safety check: ensure user object is fully populated and is admin
    // This prevents API calls with incomplete auth state
    if (user.role !== 'ADMIN') {
      console.warn('Admin page accessed by non-admin user, redirecting...');
      router.push('/dashboard');
      return;
    }

    let isMounted = true; // Prevent state updates after unmount

    const fetchStats = async () => {
      try {
        setLoading(true);
        const [overviewStats, activityData] = await Promise.all([
          adminApi.getOverviewStats(),
          adminApi.getRecentActivity(10),
        ]);

        if (!isMounted) return; // Component unmounted, don't update state

        const newStats: StatCard[] = [
          {
            title: 'Total Users',
            value: overviewStats.users.totalUsers.toString(),
            change: `${overviewStats.users.activeUsers} active`,
            icon: Users,
            trend: 'up',
          },
          {
            title: 'Active Invite Codes',
            value: overviewStats.inviteCodes.activeCodes.toString(),
            change: `${overviewStats.inviteCodes.totalCodes} total`,
            icon: Ticket,
            trend: 'neutral',
          },
          {
            title: 'Total Games',
            value: overviewStats.games.totalGames.toString(),
            change: `${overviewStats.games.completedGames} completed`,
            icon: GamepadIcon,
            trend: 'up',
          },
          {
            title: 'Platform Revenue',
            value: `$${overviewStats.games.totalRevenue}`,
            change: `${overviewStats.games.paidGames} paid games`,
            icon: DollarSign,
            trend: 'up',
          },
        ];

        setStats(newStats);

        const mappedActivity = activityData.map((activity) => ({
          type: activity.type,
          message: activity.message,
          time: formatTimeAgo(new Date(activity.time)),
          icon: activity.type === 'user' ? Users : activity.type === 'game' ? Trophy : Ticket,
        }));

        setRecentActivity(mappedActivity);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchStats();

    return () => {
      isMounted = false; // Cleanup on unmount
    };
  }, [authLoading, isAuthenticated, user, router]);

  const formatTimeAgo = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds} seconds ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  // Show loading state while auth is loading
  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-accent mx-auto mb-4"></div>
          <p className="text-white-60">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-zinc-900 border border-white-20 rounded-xl p-6 hover:border-gold-accent/50 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-lg ${
                  stat.trend === 'up' ? 'bg-green-500/10' :
                  stat.trend === 'down' ? 'bg-red-500/10' :
                  'bg-blue-500/10'
                }`}>
                  <Icon className={`w-6 h-6 ${
                    stat.trend === 'up' ? 'text-green-500' :
                    stat.trend === 'down' ? 'text-red-500' :
                    'text-blue-500'
                  }`} />
                </div>
                <span className={`text-xs font-semibold ${
                  stat.trend === 'up' ? 'text-green-500' :
                  stat.trend === 'down' ? 'text-red-500' :
                  'text-white-60'
                }`}>
                  {stat.change}
                </span>
              </div>
              <h3 className="text-sm text-white-60 mb-1">{stat.title}</h3>
              <p className="text-3xl font-bold text-white-primary">{stat.value}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-zinc-900 border border-white-20 rounded-xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Activity className="w-5 h-5 text-gold-accent" />
            <h3 className="text-lg font-bold text-white-primary">Recent Activity</h3>
          </div>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => {
              const Icon = activity.icon;
              return (
                <div
                  key={index}
                  className="flex items-center gap-3 md:gap-4 p-3 rounded-lg bg-white-5 hover:bg-white-10 transition-all"
                >
                  <div className="p-2 rounded-lg bg-gold-accent/10">
                    <Icon className="w-4 h-4 text-gold-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white-primary">{activity.message}</p>
                    <p className="text-xs text-white-60 mt-0.5">{activity.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-zinc-900 border border-white-20 rounded-xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-5 h-5 text-gold-accent" />
            <h3 className="text-lg font-bold text-white-primary">Quick Actions</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button onClick={() => router.push('/admin/users')} className="p-5 sm:p-4 rounded-lg bg-white-5 hover:bg-white-10 border border-white-20 hover:border-gold-accent/50 transition-all text-left">
              <Users className="w-5 h-5 text-gold-accent mb-2" />
              <p className="text-sm font-semibold text-white-primary">Manage Users</p>
              <p className="text-xs text-white-60 mt-1">View all users</p>
            </button>
            <button onClick={() => router.push('/admin/invite-codes')} className="p-5 sm:p-4 rounded-lg bg-white-5 hover:bg-white-10 border border-white-20 hover:border-gold-accent/50 transition-all text-left">
              <Ticket className="w-5 h-5 text-gold-accent mb-2" />
              <p className="text-sm font-semibold text-white-primary">Create Code</p>
              <p className="text-xs text-white-60 mt-1">Generate invite</p>
            </button>
            <button onClick={() => router.push('/admin/games')} className="p-5 sm:p-4 rounded-lg bg-white-5 hover:bg-white-10 border border-white-20 hover:border-gold-accent/50 transition-all text-left">
              <GamepadIcon className="w-5 h-5 text-gold-accent mb-2" />
              <p className="text-sm font-semibold text-white-primary">View Games</p>
              <p className="text-xs text-white-60 mt-1">Game history</p>
            </button>
            <button onClick={() => router.push('/admin/settings')} className="p-5 sm:p-4 rounded-lg bg-white-5 hover:bg-white-10 border border-white-20 hover:border-gold-accent/50 transition-all text-left">
              <Shield className="w-5 h-5 text-gold-accent mb-2" />
              <p className="text-sm font-semibold text-white-primary">Security</p>
              <p className="text-xs text-white-60 mt-1">Manage access</p>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Platform Health */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-zinc-900 border border-white-20 rounded-xl p-6"
      >
        <div className="flex items-center gap-3 mb-6">
          <Activity className="w-5 h-5 text-gold-accent" />
          <h3 className="text-lg font-bold text-white-primary">Platform Health</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-white-60">API Status</span>
              <span className="text-xs font-semibold text-green-500">Operational</span>
            </div>
            <div className="h-2 bg-white-10 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 w-full"></div>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-white-60">Database</span>
              <span className="text-xs font-semibold text-green-500">Healthy</span>
            </div>
            <div className="h-2 bg-white-10 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 w-full"></div>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-white-60">Blockchain</span>
              <span className="text-xs font-semibold text-green-500">Connected</span>
            </div>
            <div className="h-2 bg-white-10 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 w-full"></div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
