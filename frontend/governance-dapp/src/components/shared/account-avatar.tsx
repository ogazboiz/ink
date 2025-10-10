'use client';

import { Identicon } from '@dedot/react-identicon';
import { useContext } from 'react';
import { WalletContext } from '@/contexts/types';
import type { WalletAccount } from '@talismn/connect-wallets';

interface AccountAvatarProps {
  account: WalletAccount;
  size?: number;
  showWalletIndicator?: boolean;
  className?: string;
}

export function AccountAvatar({ account, size = 32, showWalletIndicator = true, className = '' }: AccountAvatarProps) {
  const walletCtx = useContext(WalletContext);
  const wallets = walletCtx?.wallets || [];

  // Helper function to get wallet by account source
  const getWalletBySource = (source: string) => wallets.find((wallet) => wallet.extensionName === source);

  const wallet = getWalletBySource(account.wallet?.extensionName || '');

  // Calculate wallet indicator size based on avatar size
  const indicatorSize = Math.max(8, Math.round(size * 0.3));
  const indicatorIconSize = Math.max(4, Math.round(indicatorSize * 0.75));

  return (
    <div className={`relative inline-block ${className}`}>
      <Identicon value={account.address} theme='polkadot' size={size} />

      {/* Wallet indicator */}
      {showWalletIndicator && wallet && (
        <div
          className='absolute bottom-[2px] right-[-1px] flex items-center justify-center bg-white border border-gray-300 rounded-full overflow-hidden'
          style={{
            width: `${indicatorSize}px`,
            height: `${indicatorSize}px`,
          }}>
          {wallet.logo && (
            <img
              src={typeof wallet.logo === 'string' ? wallet.logo : wallet.logo.src}
              alt={typeof wallet.logo === 'string' ? wallet.title : wallet.logo.alt || wallet.title}
              width={indicatorIconSize}
              height={indicatorIconSize}
              className='rounded-full'
            />
          )}
        </div>
      )}
    </div>
  );
}
