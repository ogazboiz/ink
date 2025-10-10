"use client";

import { createClient, type PolkadotClient, Binary } from "polkadot-api";
import { getWsProvider } from "polkadot-api/ws-provider";
import { useCallback, useMemo, useState } from "react";
import { GovernanceClientContext } from "./types";
import type { WalletAccount } from "@talismn/connect-wallets";
import { getPolkadotSigner, convertSS58toHex } from "../lib/utils";
import { createInkSdk } from "@polkadot-api/sdk-ink";
import { contracts } from "@polkadot-api/descriptors";
import type { 
  Proposal, 
  Vote, 
  CreateProposalForm
} from "@/lib/governance-types";

type Props = {
  children: React.ReactNode;
};

// Your deployed governance contract address
const GOVERNANCE_CONTRACT_ADDRESS = "0x55a8AB59b75650a9Ed194357F660C0c8Da663441";

export default function GovernanceClientProvider({ children }: Props) {
  const [client, setClient] = useState<PolkadotClient | null>(null);

  const initializeClient = useCallback(async () => {
    const client = createClient(
      getWsProvider("wss://testnet-passet-hub.polkadot.io")
    );

    setClient(client);
    return client;
  }, []);

  // Fetch contract statistics
  const fetchContractStats = useCallback(
    async (account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const governanceContract = inkSdk.getContract(contracts.governance, GOVERNANCE_CONTRACT_ADDRESS);

      const [statsResult, totalVotersResult] = await Promise.all([
        governanceContract.query("get_stats", { origin: account.address }),
        governanceContract.query("get_total_voters", { origin: account.address }),
      ]);

      const stats = statsResult.success ? statsResult.value.response as [number, number, number] : [0, 0, 0];
      const totalVoters = totalVotersResult.success ? (totalVotersResult.value.response as number) : 0;

      return {
        total_proposals: stats[0],
        total_voters: totalVoters,
        active_proposals: stats[2], // This is the count of proposals from get_stats
      };
    },
    [client, initializeClient]
  );

  // Fetch a specific proposal
  const fetchProposal = useCallback(
    async (proposalId: number, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const governanceContract = inkSdk.getContract(contracts.governance, GOVERNANCE_CONTRACT_ADDRESS);

      const result = await governanceContract.query("get_proposal", {
        origin: account.address,
        data: { proposal_id: proposalId },
      });

      if (result.success) {
        return result.value.response as unknown as Proposal;
      }
      return null;
    },
    [client, initializeClient]
  );

  // Fetch all proposals
  const fetchAllProposals = useCallback(
    async (account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const governanceContract = inkSdk.getContract(contracts.governance, GOVERNANCE_CONTRACT_ADDRESS);

      try {
        const result = await governanceContract.query("get_all_proposal_ids", {
          origin: account.address,
        });

        if (result.success) {
          const proposalIds = result.value.response as number[];
          console.log("📋 Proposal IDs from contract:", proposalIds);
          
          const proposals = await Promise.all(
            proposalIds.map(async (id: number) => {
              const proposalResult = await governanceContract.query("get_proposal", {
                origin: account.address,
                data: { proposal_id: id },
              });
              
              if (proposalResult.success) {
                const proposalData = proposalResult.value.response;
                return proposalData as unknown as Proposal;
              }
              return null;
            })
          );
          return proposals.filter(Boolean) as Proposal[];
        }
        return [];
      } catch (error) {
        console.error("Error fetching proposals:", error);
        return [];
      }
    },
    [client, initializeClient]
  );

  // Fetch user's votes
  const fetchUserVotes = useCallback(
    async (account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const governanceContract = inkSdk.getContract(contracts.governance, GOVERNANCE_CONTRACT_ADDRESS);

      try {
        // Get all proposal IDs first
        const proposalIdsResult = await governanceContract.query("get_all_proposal_ids", {
          origin: account.address,
        });

        if (proposalIdsResult.success) {
          const proposalIds = proposalIdsResult.value.response as number[];
          const votes: Vote[] = [];

          // Check each proposal for user's vote
          for (const proposalId of proposalIds) {
            const voteResult = await governanceContract.query("get_user_vote", {
              origin: account.address,
              data: {
                proposal_id: proposalId,
                user: Binary.fromHex(convertSS58toHex(account.address)),
              },
            });

            if (voteResult.success && voteResult.value.response) {
              const voteData = voteResult.value.response;
              votes.push({
                proposalId,
                voter: account.address,
                choice: {
                  option_index: voteData.choice.option_index,
                  option_text: voteData.choice.option_text,
                },
                timestamp: voteData.timestamp,
                weight: Number(voteData.weight),
              });
            }
          }

          return votes;
        }
        return [];
      } catch (error) {
        console.error("Error fetching user votes:", error);
        return [];
      }
    },
    [client, initializeClient]
  );

  // Fetch voter information
  const fetchVoterInfo = useCallback(
    async () => {
      // Mock implementation - replace with actual contract call
      await initializeClient();
      
      return {
        isRegistered: true,
        voteCount: 5,
        participationRate: 75,
      };
    },
    [initializeClient]
  );

  // Create a new proposal
  const createProposal = useCallback(
    async (formData: CreateProposalForm, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const governanceContract = inkSdk.getContract(contracts.governance, GOVERNANCE_CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        const result = await governanceContract
          .send("create_proposal", {
            origin: account.address,
            data: {
              title: formData.title,
              description: formData.description,
              proposal_type: { type: formData.proposal_type, value: undefined },
              governance_parameters: {
                voting_period: { type: formData.voting_period, value: undefined },
                quorum_threshold: { type: formData.quorum_threshold, value: undefined },
                execution_delay: { type: formData.execution_delay, value: undefined },
              },
              voting_options: formData.voting_options,
            },
          })
          .signAndSubmit(signer);

        if (result.ok) {
          console.log("Proposal created successfully:", result);
        } else {
          console.error("Proposal creation failed:", result);
          throw new Error("Proposal creation failed");
        }
      }
    },
    [client, initializeClient]
  );

  // Vote on a proposal
  const vote = useCallback(
    async (proposalId: number, optionIndex: string, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const governanceContract = inkSdk.getContract(contracts.governance, GOVERNANCE_CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        // Use the option index directly from the UI
        const optionIndexNum = parseInt(optionIndex);
        
        const result = await governanceContract
          .send("vote", {
            origin: account.address,
            data: {
              proposal_id: proposalId,
              option_index: optionIndexNum,
            },
          })
          .signAndSubmit(signer);

        if (result.ok) {
          // Wait a moment for the transaction to be processed
          await new Promise(resolve => setTimeout(resolve, 2000));
        } else {
          console.error("Vote failed:", result);
          throw new Error("Vote failed");
        }
      }
    },
    [client, initializeClient]
  );

  // Update proposal status (admin only)
  const updateProposalStatus = useCallback(
    async (proposalId: number, status: string) => {
      // Mock implementation - replace with actual contract call
      await initializeClient();
      
      console.log("Updating proposal status:", proposalId, status);
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1000));
    },
    [initializeClient]
  );

  // Execute a proposal
  const executeProposal = useCallback(
    async (proposalId: number) => {
      // Mock implementation - replace with actual contract call
      await initializeClient();
      
      console.log("Executing proposal:", proposalId);
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1000));
    },
    [initializeClient]
  );

  // Register as a voter
  const registerVoter = useCallback(
    async (account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const governanceContract = inkSdk.getContract(contracts.governance, GOVERNANCE_CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        const result = await governanceContract
          .send("register_voter", {
            origin: account.address,
          })
          .signAndSubmit(signer);

        if (result.ok) {
          console.log("Voter registered successfully:", result);
        } else {
          console.error("Voter registration failed:", result);
          throw new Error("Voter registration failed");
        }
      }
    },
    [client, initializeClient]
  );

  // Check if voter is registered
  const isVoterRegistered = useCallback(
    async (voterAddress: string, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const governanceContract = inkSdk.getContract(contracts.governance, GOVERNANCE_CONTRACT_ADDRESS);

      try {
        const voterHex = voterAddress.startsWith("0x") 
          ? voterAddress 
          : convertSS58toHex(voterAddress);

        const result = await governanceContract.query("is_voter", {
          origin: account.address,
          data: { account: Binary.fromHex(voterHex) },
        });

        if (result.success) {
          return result.value.response as boolean;
        }
        return false;
      } catch (error) {
        console.error("Error checking voter registration:", error);
        return false;
      }
    },
    [client, initializeClient]
  );

  // Get user's vote details for a specific proposal
  const getUserVoteDetails = useCallback(
    async (proposalId: number, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const governanceContract = inkSdk.getContract(contracts.governance, GOVERNANCE_CONTRACT_ADDRESS);

      try {
        const voteResult = await governanceContract.query("get_user_vote", {
          origin: account.address,
          data: {
            proposal_id: proposalId,
            user: Binary.fromHex(convertSS58toHex(account.address)),
          },
        });

        // Check if the result is successful and has a value
        if (voteResult.success) {
          // The contract returns Option<Vote>, which might be serialized differently
          // Check if we have a valid vote object with actual vote data
          if (voteResult.value && 
              typeof voteResult.value === 'object' && 
              voteResult.value !== null &&
              voteResult.value !== undefined &&
              // Make sure it's not an empty object
              Object.keys(voteResult.value).length > 0 &&
              // Check for specific vote properties in the response
              (voteResult.value.response?.voter || voteResult.value.response?.choice || voteResult.value.response?.timestamp)) {
            // Return the actual vote data from the response
            return voteResult.value.response || voteResult.value;
          } else {
            return null;
          }
        } else {
          return null;
        }
      } catch (error) {
        console.error("Error getting user vote details:", error);
        return null;
      }
    },
    [client, initializeClient]
  );

  // Check if user has voted on a specific proposal
  const hasUserVotedOnProposal = useCallback(
    async (proposalId: number, account: WalletAccount) => {
      const voteDetails = await getUserVoteDetails(proposalId, account);
      return voteDetails !== null;
    },
    [getUserVoteDetails]
  );

  // Check if user can vote on a proposal
  const canVote = useCallback(
    async () => {
      // Mock implementation - replace with actual contract call
      await initializeClient();
      
      return true; // Mock: always return true for now
    },
    [initializeClient]
  );

  // Check if a proposal has reached quorum
  const hasReachedQuorum = useCallback(
    async (proposalId: number, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const governanceContract = inkSdk.getContract(contracts.governance, GOVERNANCE_CONTRACT_ADDRESS);

      try {
        const result = await governanceContract.query("has_reached_quorum", {
          origin: account.address,
          data: { proposal_id: proposalId },
        });

        return result.success ? (result.value.response ?? false) : false;
      } catch (error) {
        console.error("Error checking quorum:", error);
        return false;
      }
    },
    [client, initializeClient]
  );

  // Get detailed voting results for a proposal
  const getDetailedResults = useCallback(
    async (proposalId: number, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const governanceContract = inkSdk.getContract(contracts.governance, GOVERNANCE_CONTRACT_ADDRESS);

      try {
        const result = await governanceContract.query("get_detailed_results", {
          origin: account.address,
          data: { proposal_id: proposalId },
        });

        return result.success ? (result.value.response ?? []) : [];
      } catch (error) {
        console.error("Error getting detailed results:", error);
        return [];
      }
    },
    [client, initializeClient]
  );

  // Get the winning option for a proposal
  const getWinningOption = useCallback(
    async (proposalId: number, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const governanceContract = inkSdk.getContract(contracts.governance, GOVERNANCE_CONTRACT_ADDRESS);

      try {
        const result = await governanceContract.query("get_winning_option", {
          origin: account.address,
          data: { proposal_id: proposalId },
        });

        return result.success ? (result.value.response ?? null) : null;
      } catch (error) {
        console.error("Error getting winning option:", error);
        return null;
      }
    },
    [client, initializeClient]
  );

  // Get total voters count
  const getTotalVoters = useCallback(
    async (account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const governanceContract = inkSdk.getContract(contracts.governance, GOVERNANCE_CONTRACT_ADDRESS);

      try {
        const result = await governanceContract.query("get_total_voters", {
          origin: account.address,
          data: {},
        });

        return result.success ? (result.value.response ?? 0) : 0;
      } catch (error) {
        console.error("Error getting total voters:", error);
        return 0;
      }
    },
    [client, initializeClient]
  );

  // Check if a specific account is a voter
  const isVoter = useCallback(
    async (voterAddress: string, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const governanceContract = inkSdk.getContract(contracts.governance, GOVERNANCE_CONTRACT_ADDRESS);

      try {
        const result = await governanceContract.query("is_voter", {
          origin: account.address,
          data: { account: Binary.fromHex(convertSS58toHex(voterAddress)) },
        });

        return result.success ? (result.value.response ?? false) : false;
      } catch (error) {
        console.error("Error checking if account is voter:", error);
        return false;
      }
    },
    [client, initializeClient]
  );

  // Get current block number from the chain
  const getCurrentBlockNumber = useCallback(
    async () => {
      const cl = client ?? (await initializeClient());
      try {
        // Get the latest finalized block header using PAPI
        // Using "finalized" as the default parameter
        const blockHeader = await cl.getBlockHeader("finalized");
        console.log("🔢 Latest finalized block header:", blockHeader);
        console.log("🔢 Block number:", blockHeader.number);
        return blockHeader.number;
      } catch (error) {
        console.error("Error getting current block number:", error);
        // Return 0 to indicate we couldn't get the current block
        // This will make the UI show block numbers instead of time
        return 0;
      }
    },
    [client, initializeClient]
  );

  // Get voter participation stats
  const getVoterParticipationStats = useCallback(
    async (account: WalletAccount) => {
      try {
        // Get all proposals
        const allProposals = await fetchAllProposals(account);
        const totalProposals = allProposals.length;
        
        // Count how many proposals the user has voted on
        let votedProposals = 0;
        for (const proposal of allProposals) {
          const hasVoted = await hasUserVotedOnProposal(proposal.id, account);
          if (hasVoted) {
            votedProposals++;
          }
        }

        const participationRate = totalProposals > 0 ? Math.round((votedProposals / totalProposals) * 100) : 0;

        return {
          totalProposals,
          votedProposals,
          participationRate,
          missedProposals: totalProposals - votedProposals
        };
      } catch (error) {
        console.error("Error getting voter participation stats:", error);
        return {
          totalProposals: 0,
          votedProposals: 0,
          participationRate: 0,
          missedProposals: 0
        };
      }
    },
    [client, initializeClient, fetchAllProposals, hasUserVotedOnProposal]
  );

  // Get proposal voting status
  const getProposalVotingStatus = useCallback(
    async () => {
      // Mock implementation - replace with actual contract call
      await initializeClient();
      
      return {
        canVote: true,
        hasVoted: false,
        timeRemaining: 5 * 24 * 60 * 60 * 1000, // 5 days in milliseconds
        isActive: true,
      };
    },
    [initializeClient]
  );

  const ctxValue = useMemo(() => {
    return {
      client,
      fetchContractStats,
      fetchProposal,
      fetchAllProposals,
      fetchUserVotes,
      fetchVoterInfo,
      createProposal,
      vote,
      updateProposalStatus,
      executeProposal,
      registerVoter,
      isVoterRegistered,
      getUserVoteDetails,
      hasUserVotedOnProposal,
      canVote,
      hasReachedQuorum,
      getDetailedResults,
      getWinningOption,
      getTotalVoters,
      isVoter,
      getCurrentBlockNumber,
      getVoterParticipationStats,
      getProposalVotingStatus,
    };
  }, [
    client,
    fetchContractStats,
    fetchProposal,
    fetchAllProposals,
    fetchUserVotes,
    fetchVoterInfo,
    createProposal,
    vote,
    updateProposalStatus,
    executeProposal,
    registerVoter,
    isVoterRegistered,
    getUserVoteDetails,
    hasUserVotedOnProposal,
    canVote,
    hasReachedQuorum,
    getDetailedResults,
    getWinningOption,
    getTotalVoters,
    isVoter,
    getCurrentBlockNumber,
    getVoterParticipationStats,
    getProposalVotingStatus,
  ]);

  return (
    <GovernanceClientContext.Provider value={ctxValue}>
      {children}
    </GovernanceClientContext.Provider>
  );
}