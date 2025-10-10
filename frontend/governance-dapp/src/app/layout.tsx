import './globals.css';
import { Toaster } from '@/components/ui/sonner';
import type { Metadata } from 'next';
import { MainHeader } from '@/components/layout/main-header';
import { MainFooter } from '@/components/layout/main-footer';
import { ThemeProvider } from 'next-themes';
import { Figtree } from 'next/font/google';
import WalletProvider from '../contexts/wallet-provider';
import GovernanceClientProvider from '../contexts/governance-client';

export const metadata: Metadata = {
  title: 'DAO Governance Platform',
  description: 'Decentralized governance platform for proposal management and voting',
};

const figtree = Figtree({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-figtree',
});

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang='en' suppressHydrationWarning className={figtree.variable}>
      <body>
        <ThemeProvider attribute='class'>
          <WalletProvider>
            <GovernanceClientProvider>
              <div className='min-h-screen flex flex-col'>
                <MainHeader />
                <main className='max-w-5xl mx-auto w-full'>{children}</main>
                <MainFooter />
              </div>
              <Toaster />
            </GovernanceClientProvider>
          </WalletProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
