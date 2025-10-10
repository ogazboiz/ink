'use client';

import { useContext, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from '@/components/ui/select';
import { shortenAddress } from '@/lib/utils';
import { WalletContext } from '@/contexts/types';
import { AccountAvatar } from '@/components/shared/account-avatar';
import { LogOutIcon } from 'lucide-react';

function ConnectedWallet() {
  const walletCtx = useContext(WalletContext);
  const connectedWallet = walletCtx?.activeWallet;
  
  if (!connectedWallet) return null;

  return (
    <div className='flex items-center gap-2 justify-center pb-1'>
      {connectedWallet.logo && (
        <img 
          className='rounded-md' 
          src={typeof connectedWallet.logo === 'string' ? connectedWallet.logo : connectedWallet.logo.src} 
          alt={typeof connectedWallet.logo === 'string' ? connectedWallet.title : connectedWallet.logo.alt || connectedWallet.title} 
          width={20} 
          height={20} 
        />
      )}
      <span className='font-semibold text-sm'>{connectedWallet.title}</span>
    </div>
  );
}

export function AccountSelection() {
  const walletCtx = useContext(WalletContext);
  const accounts = walletCtx?.accounts || [];
  const selectedAccount = walletCtx?.selectedAccount;

  useEffect(() => {
    if (selectedAccount && accounts.map((one) => one.address).includes(selectedAccount.address)) {
      return;
    }

    if (accounts.length > 0 && !selectedAccount) {
      walletCtx?.switchAccount(accounts[0]);
    }
  }, [accounts, selectedAccount, walletCtx]);

  if (!selectedAccount) {
    return null;
  }

  const { name, address } = selectedAccount;

  return (
    <div className='flex items-center gap-2'>
      <Select
        value={address}
        onValueChange={(selectedAddress) => {
          if (selectedAddress === 'logout') {
            walletCtx?.disconnect();
            return;
          }

          const account = accounts.find((acc) => acc.address === selectedAddress);
          if (account) {
            walletCtx?.switchAccount(account);
          }
        }}>
        <SelectTrigger className='bg-white'>
          <SelectValue>
            <div className='flex items-center gap-2'>
              <AccountAvatar account={selectedAccount} className='mt-1' />
              <span className='font-semibold text-sm'>{name}</span>
              <span className='text-sm font-normal text-muted-foreground hidden sm:inline'>
                ({shortenAddress(address)})
              </span>
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent className='w-80'>
          <div className='p-2'>
            <ConnectedWallet />
          </div>
          <SelectSeparator />
          {accounts.map((one) => (
            <SelectItem
              key={one.address}
              value={one.address}
              className='*:[span]:first:hidden *:[span]:last:block *:[span]:last:w-full data-[state=checked]:bg-green-200/30 pr-2'>
              <div className='flex items-start w-full gap-3 py-1'>
                <AccountAvatar account={one} size={32} className='mt-1' />
                <div className='w-full flex flex-col gap-1'>
                  <div className='flex justify-between items-center gap-2 w-full'>
                    <span className='font-medium'>{one.name}</span>
                    <span className='text-xs text-muted-foreground'>{shortenAddress(one.address)}</span>
                  </div>
                  <span className='text-xs text-muted-foreground'>
                    Connected
                  </span>
                </div>
              </div>
            </SelectItem>
          ))}
          <SelectSeparator />
          <SelectItem key='logout' value='logout' className='py-2'>
            <div className='flex items-center gap-2'>
              <LogOutIcon className='w-4 h-4' />
              <span>Logout</span>
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
