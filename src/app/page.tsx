import { Suspense } from 'react';
import { Navbar } from '@/components/landing/Navbar';
import { Hero } from '@/components/landing/Hero-waitlist';
import { WinnerMarquee } from '@/components/landing/WinnerMarquee';
import { ArenaMechanics } from '@/components/landing/ArenaMechanics';
import { HowToJoin } from '@/components/landing/HowToJoin';
import { WaitlistSection } from '@/components/landing/WaitlistSection';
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
      <WaitlistSection />
      <Footer />
    </div>
  );
}
