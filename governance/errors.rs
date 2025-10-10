/// Custom error types for the governance contract
#[derive(Debug, PartialEq, Eq, scale_info::TypeInfo, scale::Encode, scale::Decode)]
#[cfg_attr(feature = "std", derive(ink::storage::traits::StorageLayout))]
pub enum GovernanceError {
    ProposalNotFound,
    ProposalNotActive,
    VotingPeriodEnded,
    AlreadyVoted,
    InvalidOptionIndex,
    ProposalNotPassed,
    ExecutionDelayNotMet,
    InvalidVotingOptions,
    Unauthorized,
    QuorumNotReached,
    TieDetected,
}

/// Result type for contract operations
pub type Result<T> = core::result::Result<T, GovernanceError>;