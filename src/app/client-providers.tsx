'use client';

// This client component wrapper allows using dynamic() with ssr: false.
// next/dynamic with ssr: false cannot be used in Server Components (like layout.tsx),
// but it can be used in Client Components.
// WalletConnect requires browser APIs (indexedDB) not available on the server.

import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';

const Providers = dynamic(() => import('./providers').then((m) => m.Providers), {
  ssr: false,
});

export function ClientProviders({ children }: { children: ReactNode }) {
  return <Providers>{children}</Providers>;
}
