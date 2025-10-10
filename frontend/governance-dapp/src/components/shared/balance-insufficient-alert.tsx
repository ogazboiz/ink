'use client';

import { useContext } from 'react';
import { WalletContext } from '@/contexts/types';


export function BalanceInsufficientAlert() {
  const walletCtx = useContext(WalletContext);
  const selectedAccount = walletCtx?.selectedAccount;

  // For now, we'll hide this alert since we don't have balance checking implemented yet
  // TODO: Implement balance checking in the governance context
  if (!selectedAccount) return null;

  // Temporarily return null to avoid the network error
  // This can be re-enabled once we implement balance checking
  return null;

  // Future implementation:
  // const balance = await governanceCtx.getBalance(selectedAccount.address);
  // if (balance === undefined || balance > 0) return null;

  // return (
  //   <Alert variant='warning' className='mb-4'>
  //     <AlertTriangle className='h-4 w-4' />
  //     <AlertTitle>Balance insufficient to make transactions</AlertTitle>
  //     <AlertDescription>
  //       <a
  //         href={DEFAULT_FAUCET_URL}
  //         target='_blank'
  //         rel='noopener noreferrer'
  //         className='inline-flex items-center gap-1 text-primary hover:underline'>
  //         Claim some testnet token from faucet now!
  //         <ExternalLink className='h-3 w-3' />
  //       </a>
  //     </AlertDescription>
  //   </Alert>
  // );
}
