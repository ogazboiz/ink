import { createContext } from "react";
import type { Wallet, WalletAccount } from "@talismn/connect-wallets";
import type { PolkadotClient, Binary } from "polkadot-api";

export type WalletContextType = {
  wallets: Wallet[];
  selectedAccount?: WalletAccount;
  activeWallet: Wallet | null;
  accounts: WalletAccount[];
  isConnecting: string | false;
  connect: (wallet: Wallet) => Promise<void>;
  disconnect: () => void;
  switchAccount: (account: WalletAccount) => void;
};

export type InkClientContextType = {
  client: PolkadotClient | null;
  fetchTokenInfo: (account: WalletAccount) => Promise<{
    totalSupply: string;
    owner: string;
    isPaused: boolean;
  }>;
  fetchBalance: (owner: string) => Promise<string>;
  fetchAllowance: (owner: string, spender: string) => Promise<string>;
  isBlacklisted: (account: string) => Promise<boolean>;
  transfer: (to: Binary, value: bigint, account: WalletAccount) => Promise<void>;
  approve: (spender: Binary, value: bigint, account: WalletAccount) => Promise<void>;
  transferFrom: (from: Binary, to: Binary, value: bigint, account: WalletAccount) => Promise<void>;
  mint: (value: bigint, account: WalletAccount) => Promise<void>;
  burn: (value: bigint, account: WalletAccount) => Promise<void>;
  increaseAllowance: (spender: Binary, delta: bigint, account: WalletAccount) => Promise<void>;
  decreaseAllowance: (spender: Binary, delta: bigint, account: WalletAccount) => Promise<void>;
  pause: (account: WalletAccount) => Promise<void>;
  unpause: (account: WalletAccount) => Promise<void>;
  blacklistAddress: (address: Binary, account: WalletAccount) => Promise<void>;
  removeFromBlacklist: (address: Binary, account: WalletAccount) => Promise<void>;
  batchTransfer: (recipients: Array<{ to: Binary; value: bigint }>, account: WalletAccount) => Promise<void>;
};

export const WalletContext = createContext<WalletContextType | null>(null);
export const InkClientContext = createContext<InkClientContextType | null>(null);
