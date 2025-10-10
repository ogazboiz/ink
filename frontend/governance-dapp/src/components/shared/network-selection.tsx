'use client';

import { useContext } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2Icon } from 'lucide-react';
import { WalletContext } from '@/contexts/types';

function NetworkStatusIndicator() {
  const walletCtx = useContext(WalletContext);
  const isConnected = !!walletCtx?.selectedAccount;

  if (isConnected) {
    return <div className='w-3 h-3 bg-green-500 rounded-full' />;
  } else {
    return <Loader2Icon className='w-3 h-3 animate-spin' />;
  }
}

export function NetworkSelection() {
  
  // For now, we'll show a simple network indicator since we're using a fixed network
  // TODO: Implement network selection in the governance context
  const currentNetwork = {
    id: 'testnet-passet-hub',
    name: 'Testnet Asset Hub',
    logo: '/polkadot-logo.png' // You can add a proper logo
  };

  return (
    <Select value={currentNetwork.id} onValueChange={() => {}}>
      <SelectTrigger className='w-fit min-w-[120px] bg-white'>
        <SelectValue>
          <div className='flex items-center gap-2'>
            <div className='w-5 h-5 bg-primary/10 rounded flex items-center justify-center'>
              <span className='text-xs font-bold text-primary'>P</span>
            </div>
            <span className='hidden sm:inline'>{currentNetwork.name}</span>
            <div className='ml-2'>
              <NetworkStatusIndicator />
            </div>
          </div>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem key={currentNetwork.id} value={currentNetwork.id}>
          <div className='flex items-center gap-2'>
            <div className='w-4 h-4 bg-primary/10 rounded flex items-center justify-center'>
              <span className='text-xs font-bold text-primary'>P</span>
            </div>
            <span>{currentNetwork.name}</span>
          </div>
        </SelectItem>
      </SelectContent>
    </Select>
  );
}
