'use client';

import { useContext } from 'react';
import { AccountSelection } from '@/components/shared/account-selection';
import { WalletSelection } from '@/components/shared/wallet-selection';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { WalletContext } from '@/contexts/types';
import Link from 'next/link';
import { Vote, FileText, Users, TrendingUp } from 'lucide-react';

export function MainHeader() {
  const walletCtx = useContext(WalletContext);
  const accounts = walletCtx?.accounts || [];

  return (
    <div className='border-b border-gray-200 dark:border-gray-800'>
      <div className='max-w-6xl px-4 mx-auto flex justify-between items-center gap-4 h-16'>
        <Link href='/' className='flex items-center space-x-3'>
          <div className='flex items-center justify-center w-8 h-8 bg-primary/10 rounded-lg'>
            <Vote className='w-5 h-5 text-primary' />
          </div>
          <span className='text-xl font-bold text-foreground'>DAO Governance</span>
        </Link>
        
        <nav className='hidden md:flex items-center space-x-6'>
          <Link 
            href='/dashboard' 
            className='text-muted-foreground hover:text-foreground transition-colors flex items-center space-x-1'
          >
            <TrendingUp className='w-4 h-4' />
            <span>Dashboard</span>
          </Link>
          <Link 
            href='/proposals' 
            className='text-muted-foreground hover:text-foreground transition-colors flex items-center space-x-1'
          >
            <Vote className='w-4 h-4' />
            <span>Proposals</span>
          </Link>
          <Link 
            href='/create' 
            className='text-muted-foreground hover:text-foreground transition-colors flex items-center space-x-1'
          >
            <FileText className='w-4 h-4' />
            <span>Create</span>
          </Link>
          <Link 
            href='/voters' 
            className='text-muted-foreground hover:text-foreground transition-colors flex items-center space-x-1'
          >
            <Users className='w-4 h-4' />
            <span>Voters</span>
          </Link>
        </nav>
        
        <div className='flex items-center gap-3'>
          {accounts.length > 0 ? <AccountSelection /> : <WalletSelection />}
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
