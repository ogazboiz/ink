use ink::prelude::vec::Vec;
use ink::prelude::string::String;
use ink::primitives::H160;

/// Proposal types for different categories of governance decisions
#[derive(Debug, PartialEq, Eq, Clone, scale_info::TypeInfo, scale::Encode, scale::Decode)]
#[cfg_attr(feature = "std", derive(ink::storage::traits::StorageLayout))]
pub enum ProposalType {
    Treasury,
    Governance,
    Technical,
    Other,
}

/// Voting periods in days
#[derive(Debug, PartialEq, Eq, Clone, scale_info::TypeInfo, scale::Encode, scale::Decode)]
#[cfg_attr(feature = "std", derive(ink::storage::traits::StorageLayout))]
pub enum VotingPeriod {
    ThreeDays,
    SevenDays,
    FourteenDays,
    ThirtyDays,
}

impl VotingPeriod {
    /// Convert voting period to block numbers (assuming 6-second block time)
    pub fn to_blocks(&self) -> u32 {
        const BLOCKS_PER_DAY: u32 = 24 * 60 * 10; // 24 hours * 60 minutes * 10 blocks per minute
        
        match self {
            VotingPeriod::ThreeDays => 3 * BLOCKS_PER_DAY,
            VotingPeriod::SevenDays => 7 * BLOCKS_PER_DAY,
            VotingPeriod::FourteenDays => 14 * BLOCKS_PER_DAY,
            VotingPeriod::ThirtyDays => 30 * BLOCKS_PER_DAY,
        }
    }
}

/// Quorum thresholds as percentages
#[derive(Debug, PartialEq, Eq, Clone, scale_info::TypeInfo, scale::Encode, scale::Decode)]
#[cfg_attr(feature = "std", derive(ink::storage::traits::StorageLayout))]
pub enum QuorumThreshold {
    Five,
    Ten,
    Twenty,
    TwentyFive,
}

impl QuorumThreshold {
    /// Convert quorum threshold to percentage
    pub fn to_percentage(&self) -> u8 {
        match self {
            QuorumThreshold::Five => 5,
            QuorumThreshold::Ten => 10,
            QuorumThreshold::Twenty => 20,
            QuorumThreshold::TwentyFive => 25,
        }
    }
}

/// Execution delays in days
#[derive(Debug, PartialEq, Eq, Clone, scale_info::TypeInfo, scale::Encode, scale::Decode)]
#[cfg_attr(feature = "std", derive(ink::storage::traits::StorageLayout))]
pub enum ExecutionDelay {
    Immediately,
    OneDay,
    TwoDays,
    SevenDays,
}

impl ExecutionDelay {
    /// Convert execution delay to block numbers
    pub fn to_blocks(&self) -> u32 {
        const BLOCKS_PER_DAY: u32 = 24 * 60 * 10;
        
        match self {
            ExecutionDelay::Immediately => 0,
            ExecutionDelay::OneDay => BLOCKS_PER_DAY,
            ExecutionDelay::TwoDays => 2 * BLOCKS_PER_DAY,
            ExecutionDelay::SevenDays => 7 * BLOCKS_PER_DAY,
        }
    }
}

/// Governance parameters for a proposal
#[derive(Debug, PartialEq, Eq, Clone, scale_info::TypeInfo, scale::Encode, scale::Decode)]
#[cfg_attr(feature = "std", derive(ink::storage::traits::StorageLayout))]
pub struct GovernanceParameters {
    pub voting_period: VotingPeriod,
    pub quorum_threshold: QuorumThreshold,
    pub execution_delay: ExecutionDelay,
}

/// Voting options for a proposal
#[derive(Debug, PartialEq, Eq, Clone, scale_info::TypeInfo, scale::Encode, scale::Decode)]
#[cfg_attr(feature = "std", derive(ink::storage::traits::StorageLayout))]
pub struct VotingOptions {
    pub options: Vec<String>,
}

/// Vote choice for a user
#[derive(Debug, PartialEq, Eq, Clone, scale_info::TypeInfo, scale::Encode, scale::Decode)]
#[cfg_attr(feature = "std", derive(ink::storage::traits::StorageLayout))]
pub struct VoteChoice {
    pub option_index: u32,
    pub option_text: String,
}

/// Proposal status
#[derive(Debug, PartialEq, Eq, Clone, scale_info::TypeInfo, scale::Encode, scale::Decode)]
#[cfg_attr(feature = "std", derive(ink::storage::traits::StorageLayout))]
pub enum ProposalStatus {
    Active,
    Passed,
    Rejected,
    Executed,
    Expired,
}

/// Main proposal structure
#[derive(Debug, PartialEq, Eq, Clone, scale_info::TypeInfo, scale::Encode, scale::Decode)]
#[cfg_attr(feature = "std", derive(ink::storage::traits::StorageLayout))]
pub struct Proposal {
    pub id: u32,
    pub title: String,
    pub description: String,
    pub proposal_type: ProposalType,
    pub governance_params: GovernanceParameters,
    pub voting_options: VotingOptions,
    pub proposer: H160,
    pub created_at: u32,
    pub voting_end: u32,
    pub execution_time: u32,
    pub status: ProposalStatus,
    pub vote_counts: Vec<u128>,
    pub total_voters: u32,
}

/// Vote record for tracking user votes
#[derive(Debug, PartialEq, Eq, Clone, scale_info::TypeInfo, scale::Encode, scale::Decode)]
#[cfg_attr(feature = "std", derive(ink::storage::traits::StorageLayout))]
pub struct Vote {
    pub voter: H160,
    pub choice: VoteChoice,
    pub timestamp: u32,
    pub weight: u128,
}

/// Vote record for tracking user votes (keeping for compatibility)
#[derive(Debug, PartialEq, Eq, Clone, scale_info::TypeInfo, scale::Encode, scale::Decode)]
#[cfg_attr(feature = "std", derive(ink::storage::traits::StorageLayout))]
pub struct VoteRecord {
    pub proposal_id: u32,
    pub voter: H160,
    pub vote_choice: VoteChoice,
    pub voted_at: u32,
}