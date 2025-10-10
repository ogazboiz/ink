// Governance contract types matching the ink! contract

export type ProposalType = 'Treasury' | 'Governance' | 'Technical' | 'Other';

export type VotingPeriod = 'ThreeDays' | 'SevenDays' | 'FourteenDays' | 'ThirtyDays';

export type QuorumThreshold = 'Five' | 'Ten' | 'Twenty' | 'TwentyFive';

export type ExecutionDelay = 'Immediately' | 'OneDay' | 'TwoDays' | 'SevenDays';

export type ProposalStatus = 'Active' | 'Passed' | 'Rejected' | 'Executed' | 'Expired';

export interface GovernanceParameters {
  voting_period: VotingPeriod;
  quorum_threshold: QuorumThreshold;
  execution_delay: ExecutionDelay;
}

export type VotingOptions = string[];

export interface VoteChoice {
  option_index: number;
  option_text: string;
}

export interface Vote {
  proposalId: number;
  voter: string;
  choice: VoteChoice;
  timestamp: number;
  weight: number;
}

export interface Proposal {
  id: number;
  title: string;
  description: string;
  proposal_type: ProposalType | { type: ProposalType; value?: any };
  governance_params: GovernanceParameters;
  voting_options: VotingOptions;
  proposer: string | any; // Can be FixedSizeBinary<20> from contract
  created_at: number;
  voting_end: number;
  execution_time: number;
  status: ProposalStatus | { type: ProposalStatus; value?: any };
  vote_counts: number[] | bigint[]; // Can be bigint[] from contract
  total_voters: number;
}

export interface ContractStats {
  total_proposals: number;
  total_voters: number;
  active_proposals: number;
}

export interface VotingResult {
  option: string;
  votes: number;
  percentage: number;
}

// UI-specific types
export interface CreateProposalForm {
  title: string;
  description: string;
  proposal_type: ProposalType;
  voting_period: VotingPeriod;
  quorum_threshold: QuorumThreshold;
  execution_delay: ExecutionDelay;
  voting_options: string[];
}

export interface ProposalFilters {
  status?: ProposalStatus;
  type?: ProposalType;
  search?: string;
}

// Constants for UI
export const PROPOSAL_TYPE_LABELS: Record<ProposalType, string> = {
  Treasury: 'Treasury',
  Governance: 'Governance',
  Technical: 'Technical',
  Other: 'Other',
};

export const PROPOSAL_TYPE_COLORS: Record<ProposalType, string> = {
  Treasury: 'bg-muted text-muted-foreground',
  Governance: 'bg-primary/10 text-primary',
  Technical: 'bg-secondary text-secondary-foreground',
  Other: 'bg-muted text-muted-foreground',
};

export const STATUS_LABELS: Record<ProposalStatus, string> = {
  Active: 'Active',
  Passed: 'Passed',
  Rejected: 'Rejected',
  Executed: 'Executed',
  Expired: 'Expired',
};

export const STATUS_COLORS: Record<ProposalStatus, string> = {
  Active: 'bg-primary/10 text-primary',
  Passed: 'bg-secondary text-secondary-foreground',
  Rejected: 'bg-destructive/10 text-destructive',
  Executed: 'bg-muted text-muted-foreground',
  Expired: 'bg-muted text-muted-foreground',
};

export const VOTING_PERIOD_LABELS: Record<VotingPeriod, string> = {
  ThreeDays: '3 Days',
  SevenDays: '7 Days',
  FourteenDays: '14 Days',
  ThirtyDays: '30 Days',
};

export const QUORUM_LABELS: Record<QuorumThreshold, string> = {
  Five: '5%',
  Ten: '10%',
  Twenty: '20%',
  TwentyFive: '25%',
};

export const EXECUTION_DELAY_LABELS: Record<ExecutionDelay, string> = {
  Immediately: 'Immediately',
  OneDay: '1 Day',
  TwoDays: '2 Days',
  SevenDays: '7 Days',
};
