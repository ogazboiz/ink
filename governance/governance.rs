use crate::errors::{GovernanceError, Result};
use crate::types::*;
use crate::events::*;

use ink::storage::Mapping;
use ink::prelude::string::String;
use ink::prelude::vec::Vec;
use ink::prelude::format;
use ink::primitives::H160;

#[ink::contract]
pub mod governance {
    use super::*;
    use scale_info::prelude::vec;

    /// Main contract storage
    #[ink(storage)]
    pub struct TreasuryGovernance {
        /// Contract owner
        owner: H160,
        /// Next proposal ID
        next_proposal_id: u32,
        /// All proposals mapped by ID
        proposals: Mapping<u32, Proposal>,
        /// All proposal IDs
        proposal_ids: Vec<u32>,
        /// User votes mapped by (proposal_id, user)
        votes: Mapping<(u32, H160), Vote>,
        /// Registered voters
        voters: Mapping<H160, bool>,
        /// Total number of registered voters
        total_voters: u32,
    }

    impl TreasuryGovernance {
        /// Constructor that initializes the contract with the caller as owner
        #[ink(constructor)]
        pub fn new() -> Self {
            let caller = Self::env().caller();
            Self {
                owner: caller,
                next_proposal_id: 1,
                proposals: Mapping::default(),
                proposal_ids: Vec::new(),
                votes: Mapping::default(),
                voters: Mapping::default(),
                total_voters: 0,
            }
        }

        /// Create a new proposal
        #[ink(message)]
        pub fn create_proposal(
            &mut self,
            title: String,
            description: String,
            proposal_type: ProposalType,
            governance_parameters: GovernanceParameters,
            voting_options: VotingOptions,
        ) -> Result<u32> {
            // Validate voting options
            if voting_options.options.is_empty() {
                return Err(GovernanceError::InvalidVotingOptions);
            }

            let proposal_id = self.next_proposal_id;
            let current_block = self.env().block_number();
            let voting_end_time = current_block + governance_parameters.voting_period.to_blocks();
            let execution_time = voting_end_time + governance_parameters.execution_delay.to_blocks();

            let proposal = Proposal {
                id: proposal_id,
                title: title.clone(),
                description,
                proposal_type: proposal_type.clone(),
                governance_params: governance_parameters,
                voting_options: voting_options.clone(),
                proposer: self.env().caller(),
                created_at: current_block,
                voting_end: voting_end_time,
                execution_time,
                status: ProposalStatus::Active,
                vote_counts: vec![0; voting_options.options.len()],
                total_voters: 0,
            };

            self.proposals.insert(proposal_id, &proposal);
            self.proposal_ids.push(proposal_id);
            self.next_proposal_id += 1;

            // Emit event
            self.env().emit_event(ProposalCreated {
                proposal_id,
                proposer: self.env().caller(),
                title,
                proposal_type,
            });

            Ok(proposal_id)
        }

        /// Vote on a proposal
        #[ink(message)]
        pub fn vote(&mut self, proposal_id: u32, option_index: u32) -> Result<()> {
            let mut proposal = self.proposals.get(proposal_id)
                .ok_or(GovernanceError::ProposalNotFound)?;

            if proposal.status != ProposalStatus::Active {
                return Err(GovernanceError::ProposalNotActive);
            }

            let current_block = self.env().block_number();
            if current_block > proposal.voting_end {
                return Err(GovernanceError::VotingPeriodEnded);
            }

            let caller = self.env().caller();
            if self.votes.contains((proposal_id, caller)) {
                return Err(GovernanceError::AlreadyVoted);
            }

            if option_index as usize >= proposal.voting_options.options.len() {
                return Err(GovernanceError::InvalidOptionIndex);
            }

            // Create vote record
            let vote_record = Vote {
                voter: caller,
                choice: VoteChoice {
                    option_index,
                    option_text: proposal.voting_options.options[option_index as usize].clone(),
                },
                timestamp: current_block,
                weight: 1, // Default weight of 1 for now
            };

            self.votes.insert((proposal_id, caller), &vote_record);

            // Update vote counts
            proposal.vote_counts[option_index as usize] += 1;
            proposal.total_voters += 1;
            self.proposals.insert(proposal_id, &proposal);

            // Emit event
            self.env().emit_event(VoteCast {
                proposal_id,
                voter: caller,
                option_index,
                option_text: proposal.voting_options.options[option_index as usize].clone(),
                weight: 1,
            });

            Ok(())
        }

        /// Update proposal status when voting period ends
        #[ink(message)]
        pub fn update_proposal_status(&mut self, proposal_id: u32) -> Result<()> {
            let mut proposal = self.proposals.get(proposal_id)
                .ok_or(GovernanceError::ProposalNotFound)?;

            if proposal.status != ProposalStatus::Active {
                return Ok(()); // Already processed
            }

            let current_block = self.env().block_number();
            if current_block <= proposal.voting_end {
                return Ok(()); // Voting period not ended yet
            }

            let old_status = proposal.status.clone();
            
            // Check if quorum is reached
            let required_votes = (self.total_voters * proposal.governance_params.quorum_threshold.to_percentage() as u32) / 100;
            
            if proposal.total_voters < required_votes {
                proposal.status = ProposalStatus::Rejected;
            } else {
                // Find winning option
                let mut max_votes = 0;
                let mut _winning_index = 0;
                let mut tie = false;

                for (index, &votes) in proposal.vote_counts.iter().enumerate() {
                    if votes > max_votes {
                        max_votes = votes;
                        _winning_index = index;
                        tie = false;
                    } else if votes == max_votes && votes > 0 {
                        tie = true;
                    }
                }

                if tie {
                    proposal.status = ProposalStatus::Rejected;
                } else {
                    proposal.status = ProposalStatus::Passed;
                }
            }

            self.proposals.insert(proposal_id, &proposal);

            // Emit event
            self.env().emit_event(ProposalStatusUpdated {
                proposal_id,
                old_status: format!("{:?}", old_status),
                new_status: format!("{:?}", proposal.status),
            });

            Ok(())
        }

        /// Execute a passed proposal
        #[ink(message)]
        pub fn execute_proposal(&mut self, proposal_id: u32) -> Result<()> {
            let mut proposal = self.proposals.get(proposal_id)
                .ok_or(GovernanceError::ProposalNotFound)?;

            if proposal.status != ProposalStatus::Passed {
                return Err(GovernanceError::ProposalNotPassed);
            }

            let current_block = self.env().block_number();
            if current_block < proposal.execution_time {
                return Err(GovernanceError::ExecutionDelayNotMet);
            }

            proposal.status = ProposalStatus::Executed;
            self.proposals.insert(proposal_id, &proposal);

            // Emit event
            self.env().emit_event(ProposalExecuted {
                proposal_id,
                status: proposal.status.clone(),
            });

            Ok(())
        }

        /// Register as a voter
        #[ink(message)]
        pub fn register_voter(&mut self) -> Result<()> {
            let caller = self.env().caller();
            if self.voters.contains(caller) {
                return Ok(()); // Already registered
            }

            self.voters.insert(caller, &true);
            self.total_voters += 1;

            // Emit event
            self.env().emit_event(VoterRegistered {
                voter: caller,
            });

            Ok(())
        }

        /// Get a specific proposal by ID
        #[ink(message)]
        pub fn get_proposal(&self, proposal_id: u32) -> Option<Proposal> {
            self.proposals.get(proposal_id)
        }

        /// Get all proposal IDs
        #[ink(message)]
        pub fn get_all_proposal_ids(&self) -> Vec<u32> {
            self.proposal_ids.clone()
        }

        /// Get user's vote on a specific proposal
        #[ink(message)]
        pub fn get_user_vote(&self, proposal_id: u32, user: H160) -> Option<Vote> {
            self.votes.get((proposal_id, user))
        }

        /// Get contract statistics
        #[ink(message)]
        pub fn get_stats(&self) -> (u32, u32, u32) {
            (self.next_proposal_id - 1, self.total_voters, self.proposal_ids.len() as u32)
        }

        /// Get total number of registered voters
        #[ink(message)]
        pub fn get_total_voters(&self) -> u32 {
            self.total_voters
        }

        /// Check if a proposal has reached quorum
        #[ink(message)]
        pub fn has_reached_quorum(&self, proposal_id: u32) -> Option<bool> {
            let proposal = self.proposals.get(proposal_id)?;
            let required_votes = (self.total_voters * proposal.governance_params.quorum_threshold.to_percentage() as u32) / 100;
            Some(proposal.total_voters >= required_votes)
        }

        /// Get detailed voting results for a proposal
        #[ink(message)]
        pub fn get_detailed_results(&self, proposal_id: u32) -> Option<Vec<(String, u128)>> {
            let proposal = self.proposals.get(proposal_id)?;
            let mut results = Vec::new();
            
            for (i, &votes) in proposal.vote_counts.iter().enumerate() {
                if i < proposal.voting_options.options.len() {
                    results.push((proposal.voting_options.options[i].clone(), votes));
                }
            }
            
            Some(results)
        }

        /// Get voting options for a proposal
        #[ink(message)]
        pub fn get_voting_options(&self, proposal_id: u32) -> Option<Vec<String>> {
            let proposal = self.proposals.get(proposal_id)?;
            Some(proposal.voting_options.options.clone())
        }

        /// Get the winning option for a proposal
        #[ink(message)]
        pub fn get_winning_option(&self, proposal_id: u32) -> Option<String> {
            let proposal = self.proposals.get(proposal_id)?;
            let mut max_votes = 0;
            let mut winning_index = 0;
            let mut tie = false;

            for (index, &votes) in proposal.vote_counts.iter().enumerate() {
                if votes > max_votes {
                    max_votes = votes;
                    winning_index = index;
                    tie = false;
                } else if votes == max_votes && votes > 0 {
                    tie = true;
                }
            }

            if tie || max_votes == 0 {
                None
            } else if winning_index < proposal.voting_options.options.len() {
                Some(proposal.voting_options.options[winning_index].clone())
            } else {
                None
            }
        }

        /// Get contract owner
        #[ink(message)]
        pub fn get_owner(&self) -> H160 {
            self.owner
        }

        /// Check if an account is a registered voter
        #[ink(message)]
        pub fn is_voter(&self, account: H160) -> bool {
            self.voters.contains(account)
        }
    }
}
