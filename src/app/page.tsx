'use client';

import { Suspense, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/landing/Navbar';
import { Hero } from '@/components/landing/Hero-waitlist';
import { WinnerMarquee } from '@/components/landing/WinnerMarquee';
import { ArenaMechanics } from '@/components/landing/ArenaMechanics';
import { HowToJoin } from '@/components/landing/HowToJoin';
import { Rules } from '@/components/landing/Rules';
import { Footer } from '@/components/landing/Footer';
import { useAuth } from '@/contexts/AuthContext';

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black-primary flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-black-primary">
      <Navbar />
      <Suspense fallback={<div className="min-h-screen" />}>
        <Hero />
      </Suspense>
      <WinnerMarquee />
      <ArenaMechanics />
      <HowToJoin />
      <Rules />
      <Footer />
    </div>
  );
}
