'use client';

import { useContext } from 'react';
import { WalletContext } from '@/contexts/types';

export function NonMappedAccountAlert() {
  const walletCtx = useContext(WalletContext);
  const selectedAccount = walletCtx?.selectedAccount;

  // For now, we'll hide this alert since we don't have account mapping implemented yet
  // TODO: Implement account mapping checking in the governance context
  if (!selectedAccount) return null;

  // Temporarily return null to avoid the useTypink dependency
  // This can be re-enabled once we implement account mapping
  return null;

  // Future implementation:
  // const isMapped = await governanceCtx.isAccountMapped(selectedAccount.address);
  // if (isMapped) return null;

  // return (
  //   <Alert variant='warning' className='mb-4'>
  //     <AlertTriangle className='h-4 w-4' />
  //     <AlertTitle>Account Not Mapped</AlertTitle>
  //     <AlertDescription>
  //       <p className='mb-2'>
  //         Your account needs to be mapped before interacting with ink! v6 contracts on this network.
  //       </p>
  //       <div className='mt-2 flex items-center'>
  //         <MapAccountButton variant='default' onSuccess={() => {}} />
  //       </div>
  //     </AlertDescription>
  //   </Alert>
  // );
}
