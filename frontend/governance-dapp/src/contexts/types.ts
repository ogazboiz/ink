import { createContext } from "react";
import type { Wallet, WalletAccount } from "@talismn/connect-wallets";
import type { PolkadotClient } from "polkadot-api";
import type { 
  Proposal, 
  Vote, 
  ContractStats, 
  CreateProposalForm
} from "@/lib/governance-types";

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

export type GovernanceClientContextType = {
  client: PolkadotClient | null;
  
  // Contract queries
  fetchContractStats: (account: WalletAccount) => Promise<ContractStats>;
  fetchProposal: (proposalId: number, account: WalletAccount) => Promise<Proposal | null>;
  fetchAllProposals: (account: WalletAccount) => Promise<Proposal[]>;
  fetchUserVotes: (account: WalletAccount) => Promise<Vote[]>;
  fetchVoterInfo: (voterAddress: string, account: WalletAccount) => Promise<{
    isRegistered: boolean;
    voteCount: number;
    participationRate: number;
  }>;
  
  // Contract transactions
  createProposal: (formData: CreateProposalForm, account: WalletAccount) => Promise<void>;
      vote: (proposalId: number, choice: string, account: WalletAccount) => Promise<void>;
  updateProposalStatus: (proposalId: number, status: string, account: WalletAccount) => Promise<void>;
  executeProposal: (proposalId: number, account: WalletAccount) => Promise<void>;
  registerVoter: (account: WalletAccount) => Promise<void>;
  
  // Utility functions
  isVoterRegistered: (voterAddress: string, account: WalletAccount) => Promise<boolean>;
  getUserVoteDetails: (proposalId: number, account: WalletAccount) => Promise<any>;
  hasUserVotedOnProposal: (proposalId: number, account: WalletAccount) => Promise<boolean>;
  canVote: (proposalId: number, account: WalletAccount) => Promise<boolean>;
  hasReachedQuorum: (proposalId: number, account: WalletAccount) => Promise<boolean>;
  getDetailedResults: (proposalId: number, account: WalletAccount) => Promise<Array<[string, number | bigint]>>;
  getWinningOption: (proposalId: number, account: WalletAccount) => Promise<string | null>;
  getTotalVoters: (account: WalletAccount) => Promise<number>;
  isVoter: (voterAddress: string, account: WalletAccount) => Promise<boolean>;
  getCurrentBlockNumber: (account: WalletAccount) => Promise<number>;
  getVoterParticipationStats: (account: WalletAccount) => Promise<{
    totalProposals: number;
    votedProposals: number;
    participationRate: number;
    missedProposals: number;
  }>;
  getProposalVotingStatus: (proposalId: number, account: WalletAccount) => Promise<{
    canVote: boolean;
    hasVoted: boolean;
    timeRemaining: number;
    isActive: boolean;
  }>;
};

export const WalletContext = createContext<WalletContextType | null>(null);
export const GovernanceClientContext = createContext<GovernanceClientContextType | null>(null);