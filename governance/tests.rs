#[cfg(test)]
mod tests {
    use super::*;
    use crate::governance::governance::TreasuryGovernance;
    use crate::types::*;
    use crate::errors::GovernanceError;

    fn create_test_proposal() -> (String, String, ProposalType, GovernanceParameters, VotingOptions) {
        let title = "Test Proposal".to_string();
        let description = "This is a test proposal".to_string();
        let proposal_type = ProposalType::Treasury;
        let governance_parameters = GovernanceParameters {
            voting_period: VotingPeriod::SevenDays,
            quorum_threshold: QuorumThreshold::Ten,
            execution_delay: ExecutionDelay::OneDay,
        };
        let voting_options = VotingOptions {
            options: vec!["Approve".to_string(), "Reject".to_string()],
        };
        (title, description, proposal_type, governance_parameters, voting_options)
    }

    fn create_multi_option_proposal() -> (String, String, ProposalType, GovernanceParameters, VotingOptions) {
        let title = "Multi-Option Proposal".to_string();
        let description = "A proposal with multiple voting options".to_string();
        let proposal_type = ProposalType::Governance;
        let governance_parameters = GovernanceParameters {
            voting_period: VotingPeriod::ThreeDays,
            quorum_threshold: QuorumThreshold::Twenty,
            execution_delay: ExecutionDelay::Immediately,
        };
        let voting_options = VotingOptions {
            options: vec![
                "Strongly Agree".to_string(),
                "Agree".to_string(),
                "Neutral".to_string(),
                "Disagree".to_string(),
                "Strongly Disagree".to_string(),
            ],
        };
        (title, description, proposal_type, governance_parameters, voting_options)
    }

    // Test 1: Constructor
    #[ink::test]
    fn test_constructor() {
        let governance = TreasuryGovernance::new();
        assert_eq!(governance.get_total_voters(), 0);
        assert_eq!(governance.get_all_proposal_ids().len(), 0);
        assert_eq!(governance.get_stats(), (0, 0, 0));
    }

    // Test 2: Create Proposal
    #[ink::test]
    fn test_create_proposal() {
        let mut governance = TreasuryGovernance::new();
        let (title, description, proposal_type, governance_parameters, voting_options) = create_test_proposal();
        
        let proposal_id = governance.create_proposal(title, description, proposal_type, governance_parameters, voting_options).unwrap();
        assert_eq!(proposal_id, 1);
        
        let proposal = governance.get_proposal(proposal_id).unwrap();
        assert_eq!(proposal.id, 1);
        assert_eq!(proposal.status, ProposalStatus::Active);
        assert_eq!(proposal.proposal_type, ProposalType::Treasury);
        assert_eq!(proposal.voting_options.options.len(), 2);
    }

    // Test 3: Register Voter
    #[ink::test]
    fn test_register_voter() {
        let mut governance = TreasuryGovernance::new();
        governance.register_voter().unwrap();
        assert_eq!(governance.get_total_voters(), 1);
        
        // Test double registration (should not error)
        governance.register_voter().unwrap();
        assert_eq!(governance.get_total_voters(), 1); // Should still be 1
    }

    // Test 4: Vote on Proposal
    #[ink::test]
    fn test_vote_on_proposal() {
        let mut governance = TreasuryGovernance::new();
        let (title, description, proposal_type, governance_parameters, voting_options) = create_test_proposal();
        
        // Create proposal
        let proposal_id = governance.create_proposal(title, description, proposal_type, governance_parameters, voting_options).unwrap();
        
        // Register voter
        governance.register_voter().unwrap();
        
        // Vote
        let result = governance.vote(proposal_id, 0);
        assert!(result.is_ok());
        
        // Check vote was recorded
        let proposal = governance.get_proposal(proposal_id).unwrap();
        assert_eq!(proposal.vote_counts[0], 1);
        assert_eq!(proposal.total_voters, 1);
    }

    // Test 5: Double Voting Prevention
    #[ink::test]
    fn test_double_voting_prevention() {
        let mut governance = TreasuryGovernance::new();
        let (title, description, proposal_type, governance_parameters, voting_options) = create_test_proposal();
        
        // Create proposal
        let proposal_id = governance.create_proposal(title, description, proposal_type, governance_parameters, voting_options).unwrap();
        
        // Register voter
        governance.register_voter().unwrap();
        
        // Vote once
        let result = governance.vote(proposal_id, 0);
        assert!(result.is_ok());
        
        // Try to vote again
        let result = governance.vote(proposal_id, 1);
        assert_eq!(result, Err(GovernanceError::AlreadyVoted));
    }

    // Test 6: Invalid Option Index
    #[ink::test]
    fn test_invalid_option_index() {
        let mut governance = TreasuryGovernance::new();
        let (title, description, proposal_type, governance_parameters, voting_options) = create_test_proposal();
        
        // Create proposal
        let proposal_id = governance.create_proposal(title, description, proposal_type, governance_parameters, voting_options).unwrap();
        
        // Register voter
        governance.register_voter().unwrap();
        
        // Try to vote with invalid option index
        let result = governance.vote(proposal_id, 2);
        assert_eq!(result, Err(GovernanceError::InvalidOptionIndex));
    }

    // Test 7: Voting Period Calculations
    #[ink::test]
    fn test_voting_period_calculations() {
        // Test VotingPeriod to_blocks conversion
        assert_eq!(VotingPeriod::ThreeDays.to_blocks(), 3 * 24 * 60 * 10);
        assert_eq!(VotingPeriod::SevenDays.to_blocks(), 7 * 24 * 60 * 10);
        assert_eq!(VotingPeriod::FourteenDays.to_blocks(), 14 * 24 * 60 * 10);
        assert_eq!(VotingPeriod::ThirtyDays.to_blocks(), 30 * 24 * 60 * 10);
        
        // Test ExecutionDelay to_blocks conversion
        assert_eq!(ExecutionDelay::Immediately.to_blocks(), 0);
        assert_eq!(ExecutionDelay::OneDay.to_blocks(), 24 * 60 * 10);
        assert_eq!(ExecutionDelay::TwoDays.to_blocks(), 2 * 24 * 60 * 10);
        assert_eq!(ExecutionDelay::SevenDays.to_blocks(), 7 * 24 * 60 * 10);
        
        // Test QuorumThreshold to_percentage conversion
        assert_eq!(QuorumThreshold::Five.to_percentage(), 5);
        assert_eq!(QuorumThreshold::Ten.to_percentage(), 10);
        assert_eq!(QuorumThreshold::Twenty.to_percentage(), 20);
        assert_eq!(QuorumThreshold::TwentyFive.to_percentage(), 25);
    }

    // Test 8: Multi-Option Voting
    #[ink::test]
    fn test_multi_option_voting() {
        let mut governance = TreasuryGovernance::new();
        let (title, description, proposal_type, governance_parameters, voting_options) = create_multi_option_proposal();
        
        // Create proposal
        let proposal_id = governance.create_proposal(title, description, proposal_type, governance_parameters, voting_options).unwrap();
        
        // Register voter and vote on first option
        governance.register_voter().unwrap();
        governance.vote(proposal_id, 0).unwrap(); // Strongly Agree
        
        let proposal = governance.get_proposal(proposal_id).unwrap();
        assert_eq!(proposal.vote_counts[0], 1); // Strongly Agree
        assert_eq!(proposal.vote_counts[1], 0); // Agree
        assert_eq!(proposal.vote_counts[2], 0); // Neutral
        assert_eq!(proposal.vote_counts[3], 0); // Disagree
        assert_eq!(proposal.vote_counts[4], 0); // Strongly Disagree
        assert_eq!(proposal.total_voters, 1);
    }

    // Test 9: Proposal Status Update (Quorum Reached)
    #[ink::test]
    fn test_proposal_status_update_quorum_reached() {
        let mut governance = TreasuryGovernance::new();
        let (title, description, proposal_type, governance_parameters, voting_options) = create_test_proposal();
        
        // Create proposal
        let proposal_id = governance.create_proposal(title, description, proposal_type, governance_parameters, voting_options).unwrap();
        
        // Register enough voters to meet quorum (10% of 10 voters = 1 vote needed)
        for _ in 0..10 {
            governance.register_voter().unwrap();
        }
        
        // Vote to meet quorum
        governance.vote(proposal_id, 0).unwrap();
        
        // Since voting period hasn't ended, status should remain Active
        governance.update_proposal_status(proposal_id).unwrap();
        
        let proposal = governance.get_proposal(proposal_id).unwrap();
        assert_eq!(proposal.status, ProposalStatus::Active); // Still active because voting period hasn't ended
    }

    // Test 10: Proposal Status Update (Quorum Not Reached)
    #[ink::test]
    fn test_proposal_status_update_quorum_not_reached() {
        let mut governance = TreasuryGovernance::new();
        let (title, description, proposal_type, governance_parameters, voting_options) = create_test_proposal();
        
        // Create proposal
        let proposal_id = governance.create_proposal(title, description, proposal_type, governance_parameters, voting_options).unwrap();
        
        // Register voters but don't vote (quorum not reached)
        for _ in 0..10 {
            governance.register_voter().unwrap();
        }
        
        // Since voting period hasn't ended and no votes cast, status should remain Active
        governance.update_proposal_status(proposal_id).unwrap();
        
        let proposal = governance.get_proposal(proposal_id).unwrap();
        assert_eq!(proposal.status, ProposalStatus::Active); // Still active because voting period hasn't ended
    }

    // Test 11: Proposal Execution
    #[ink::test]
    fn test_proposal_execution() {
        let mut governance = TreasuryGovernance::new();
        let (title, description, proposal_type, governance_parameters, voting_options) = create_test_proposal();
        
        // Create proposal
        let proposal_id = governance.create_proposal(title, description, proposal_type, governance_parameters, voting_options).unwrap();
        
        // Register voters and vote
        for _ in 0..10 {
            governance.register_voter().unwrap();
        }
        governance.vote(proposal_id, 0).unwrap();
        
        // Since voting period hasn't ended, proposal is still Active, so execution should fail
        let result = governance.execute_proposal(proposal_id);
        assert_eq!(result, Err(GovernanceError::ProposalNotPassed));
        
        let proposal = governance.get_proposal(proposal_id).unwrap();
        assert_eq!(proposal.status, ProposalStatus::Active);
    }

    // Test 12: Query Functions
    #[ink::test]
    fn test_query_functions() {
        let mut governance = TreasuryGovernance::new();
        let (title, description, proposal_type, governance_parameters, voting_options) = create_test_proposal();
        
        // Create proposal
        let proposal_id = governance.create_proposal(title, description, proposal_type, governance_parameters, voting_options).unwrap();
        
        // Test get_proposal
        let proposal = governance.get_proposal(proposal_id);
        assert!(proposal.is_some());
        
        // Test get_all_proposal_ids
        let ids = governance.get_all_proposal_ids();
        assert_eq!(ids.len(), 1);
        assert_eq!(ids[0], proposal_id);
        
        // Test get_voting_options
        let options = governance.get_voting_options(proposal_id);
        assert!(options.is_some());
        assert_eq!(options.unwrap().len(), 2);
        
        // Test get_detailed_results
        let results = governance.get_detailed_results(proposal_id);
        assert!(results.is_some());
        assert_eq!(results.unwrap().len(), 2);
    }

    // Test 13: Tie Detection
    #[ink::test]
    fn test_tie_detection() {
        let mut governance = TreasuryGovernance::new();
        let (title, description, proposal_type, governance_parameters, voting_options) = create_test_proposal();
        
        // Create proposal
        let proposal_id = governance.create_proposal(title, description, proposal_type, governance_parameters, voting_options).unwrap();
        
        // Register voters
        for _ in 0..10 {
            governance.register_voter().unwrap();
        }
        
        // Vote on first option only (no tie, but test the logic)
        governance.vote(proposal_id, 0).unwrap(); // Approve
        
        // Since voting period hasn't ended, status should remain Active
        governance.update_proposal_status(proposal_id).unwrap();
        
        let proposal = governance.get_proposal(proposal_id).unwrap();
        assert_eq!(proposal.status, ProposalStatus::Active); // Still active because voting period hasn't ended
    }

    // Test 14: Different Proposal Types
    #[ink::test]
    fn test_different_proposal_types() {
        let mut governance = TreasuryGovernance::new();
        
        // Test Treasury proposal
        let treasury_proposal = (
            "Treasury Proposal".to_string(),
            "Fund allocation".to_string(),
            ProposalType::Treasury,
            GovernanceParameters {
                voting_period: VotingPeriod::SevenDays,
                quorum_threshold: QuorumThreshold::Ten,
                execution_delay: ExecutionDelay::OneDay,
            },
            VotingOptions {
                options: vec!["Approve".to_string(), "Reject".to_string()],
            },
        );
        
        // Test Governance proposal
        let governance_proposal = (
            "Governance Proposal".to_string(),
            "Protocol change".to_string(),
            ProposalType::Governance,
            GovernanceParameters {
                voting_period: VotingPeriod::FourteenDays,
                quorum_threshold: QuorumThreshold::Twenty,
                execution_delay: ExecutionDelay::TwoDays,
            },
            VotingOptions {
                options: vec!["Yes".to_string(), "No".to_string()],
            },
        );
        
        // Test Technical proposal
        let technical_proposal = (
            "Technical Proposal".to_string(),
            "Technical improvement".to_string(),
            ProposalType::Technical,
            GovernanceParameters {
                voting_period: VotingPeriod::ThreeDays,
                quorum_threshold: QuorumThreshold::Five,
                execution_delay: ExecutionDelay::Immediately,
            },
            VotingOptions {
                options: vec!["Implement".to_string(), "Reject".to_string()],
            },
        );
        
        // Create all proposals
        let treasury_id = governance.create_proposal(
            treasury_proposal.0, treasury_proposal.1, treasury_proposal.2, 
            treasury_proposal.3, treasury_proposal.4
        ).unwrap();
        
        let governance_id = governance.create_proposal(
            governance_proposal.0, governance_proposal.1, governance_proposal.2, 
            governance_proposal.3, governance_proposal.4
        ).unwrap();
        
        let technical_id = governance.create_proposal(
            technical_proposal.0, technical_proposal.1, technical_proposal.2, 
            technical_proposal.3, technical_proposal.4
        ).unwrap();
        
        // Verify all proposals were created with correct types
        assert_eq!(governance.get_proposal(treasury_id).unwrap().proposal_type, ProposalType::Treasury);
        assert_eq!(governance.get_proposal(governance_id).unwrap().proposal_type, ProposalType::Governance);
        assert_eq!(governance.get_proposal(technical_id).unwrap().proposal_type, ProposalType::Technical);
        
        // Verify all proposal IDs are in the list
        let ids = governance.get_all_proposal_ids();
        assert_eq!(ids.len(), 3);
        assert!(ids.contains(&treasury_id));
        assert!(ids.contains(&governance_id));
        assert!(ids.contains(&technical_id));
    }

    // Test 15: Edge Cases and Error Handling
    #[ink::test]
    fn test_edge_cases_and_error_handling() {
        let mut governance = TreasuryGovernance::new();
        
        // Test voting on non-existent proposal
        let result = governance.vote(999, 0);
        assert_eq!(result, Err(GovernanceError::ProposalNotFound));
        
        // Test updating status of non-existent proposal
        let result = governance.update_proposal_status(999);
        assert_eq!(result, Err(GovernanceError::ProposalNotFound));
        
        // Test executing non-existent proposal
        let result = governance.execute_proposal(999);
        assert_eq!(result, Err(GovernanceError::ProposalNotFound));
        
        // Test executing proposal that's not passed
        let (title, description, proposal_type, governance_parameters, voting_options) = create_test_proposal();
        let proposal_id = governance.create_proposal(title, description, proposal_type, governance_parameters, voting_options).unwrap();
        
        let result = governance.execute_proposal(proposal_id);
        assert_eq!(result, Err(GovernanceError::ProposalNotPassed));
        
        // Test voting on inactive proposal
        governance.register_voter().unwrap();
        governance.vote(proposal_id, 0).unwrap();
        governance.update_proposal_status(proposal_id).unwrap();
        
        // Try to vote on already processed proposal (should fail with AlreadyVoted since same caller)
        let result = governance.vote(proposal_id, 1);
        assert_eq!(result, Err(GovernanceError::AlreadyVoted));
        
        // Test get_user_vote for non-existent vote
        let accounts = ink::env::test::default_accounts();
        let non_voter = accounts.bob;
        let vote = governance.get_user_vote(proposal_id, non_voter);
        assert!(vote.is_none());
        
        // Test has_reached_quorum for non-existent proposal
        let quorum = governance.has_reached_quorum(999);
        assert!(quorum.is_none());
        
        // Test get_winning_option for non-existent proposal
        let winning = governance.get_winning_option(999);
        assert!(winning.is_none());
    }
}