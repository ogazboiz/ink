use ink::prelude::string::String;
use ink::primitives::H160;
use crate::types::ProposalType;

/// Event emitted when a new proposal is created
#[ink::event]
pub struct ProposalCreated {
    #[ink(topic)]
    pub proposal_id: u32,
    #[ink(topic)]
    pub proposer: H160,
    pub title: String,
    pub proposal_type: ProposalType,
}

/// Event emitted when a user casts a vote
#[ink::event]
pub struct VoteCast {
    #[ink(topic)]
    pub proposal_id: u32,
    #[ink(topic)]
    pub voter: H160,
    pub option_index: u32,
    pub option_text: String,
    pub weight: u128,
}

/// Event emitted when a proposal status is updated
#[ink::event]
pub struct ProposalStatusUpdated {
    #[ink(topic)]
    pub proposal_id: u32,
    pub old_status: String,
    pub new_status: String,
}

/// Event emitted when a proposal is executed
#[ink::event]
pub struct ProposalExecuted {
    #[ink(topic)]
    pub proposal_id: u32,
    pub status: crate::types::ProposalStatus,
}

/// Event emitted when a voter is registered
#[ink::event]
pub struct VoterRegistered {
    #[ink(topic)]
    pub voter: H160,
}