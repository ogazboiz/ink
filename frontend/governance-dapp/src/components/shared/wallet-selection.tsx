'use client';

import { useState, useContext } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Link2, ExternalLink } from 'lucide-react';
import { WalletContext } from '@/contexts/types';
import type { Wallet } from '@talismn/connect-wallets';

interface WalletButtonProps {
  walletInfo: Wallet;
  afterSelectWallet?: () => void;
}

const WalletButton = ({ walletInfo, afterSelectWallet }: WalletButtonProps) => {
  const { title, logo, installed, installUrl } = walletInfo;
  const walletCtx = useContext(WalletContext);

  const doConnectWallet = async () => {
    try {
      await walletCtx?.connect(walletInfo);
      afterSelectWallet && afterSelectWallet();
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    }
  };

  const handleInstall = () => {
    if (installUrl) {
      window.open(installUrl, '_blank');
    }
  };

  return (
    <div
      className={`flex items-center justify-between p-4 border border-gray-200 dark:border-gray-800 rounded-lg transition-colors group ${
        installed 
          ? 'hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer' 
          : 'opacity-60 cursor-not-allowed'
      }`}
      onClick={installed ? doConnectWallet : undefined}>
      <div className='flex items-center gap-3'>
        {logo && (
          <img 
            className='rounded-sm' 
            src={typeof logo === 'string' ? logo : logo.src} 
            alt={typeof logo === 'string' ? title : logo.alt || title} 
            width={32} 
            height={32} 
          />
        )}
        <div className='flex flex-col'>
          <span className='font-medium text-sm'>{title}</span>
          {!installed && (
            <span className='text-xs text-muted-foreground'>Not installed</span>
          )}
        </div>
      </div>
      {installed ? (
        <Button
          size='sm'
          className='bg-green-50 dark:bg-green-900/20 text-green-600 hover:text-green-700 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-xl w-28'
          onClick={(e) => {
            e.stopPropagation();
            doConnectWallet();
          }}>
          Connect
          <Link2 className='w-3 h-3' />
        </Button>
      ) : (
        <Button
          size='sm'
          variant='outline'
          className='rounded-xl w-28'
          onClick={(e) => {
            e.stopPropagation();
            handleInstall();
          }}>
          Install
          <ExternalLink className='w-3 h-3' />
        </Button>
      )}
    </div>
  );
};

interface WalletSelectionProps {
  buttonLabel?: string;
  buttonClassName?: string;
}

export function WalletSelection({ buttonLabel = 'Connect Wallet', buttonClassName = '' }: WalletSelectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const walletCtx = useContext(WalletContext);
  const wallets = walletCtx?.wallets || [];

  // Separate installed and uninstalled wallets (only on client side)
  const installedWallets = typeof window !== 'undefined' ? wallets.filter(wallet => wallet.installed) : [];
  const uninstalledWallets = typeof window !== 'undefined' ? wallets.filter(wallet => !wallet.installed) : [];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size='default' variant='outline' className={`${buttonClassName}`}>
          {buttonLabel} <Link2 />
        </Button>
      </DialogTrigger>

      <DialogContent className='sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>Connect Wallet</DialogTitle>
          <DialogDescription>Select a wallet to connect or install</DialogDescription>
        </DialogHeader>
        
        {installedWallets.length > 0 && (
          <div className='space-y-3'>
            <h3 className='text-sm font-medium text-muted-foreground'>Installed Wallets</h3>
            {installedWallets.map((wallet) => (
              <WalletButton key={wallet.title} walletInfo={wallet} afterSelectWallet={() => setIsOpen(false)} />
            ))}
          </div>
        )}

        {uninstalledWallets.length > 0 && (
          <div className='space-y-3'>
            {installedWallets.length > 0 && <div className='border-t border-gray-200 dark:border-gray-800 pt-4' />}
            <h3 className='text-sm font-medium text-muted-foreground'>Available to Install</h3>
            {uninstalledWallets.map((wallet) => (
              <WalletButton key={wallet.title} walletInfo={wallet} afterSelectWallet={() => setIsOpen(false)} />
            ))}
          </div>
        )}

        {wallets.length === 0 && (
          <div className='text-center py-8'>
            <p className='text-muted-foreground mb-4'>No wallets found</p>
            <p className='text-sm text-muted-foreground'>
              Please install a compatible wallet extension like Talisman, Subwallet, or Polkadot.js
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
