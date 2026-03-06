import { Suspense } from 'react';
import { Navbar } from '@/components/landing/Navbar';
import { Hero } from '@/components/landing/Hero-waitlist';
import { WinnerMarquee } from '@/components/landing/WinnerMarquee';
import { ArenaMechanics } from '@/components/landing/ArenaMechanics';
import { HowToJoin } from '@/components/landing/HowToJoin';
import { Rules } from '@/components/landing/Rules';
import { Footer } from '@/components/landing/Footer';

export default function Home() {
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
