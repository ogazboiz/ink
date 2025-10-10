"use client";

import { useContext, useEffect, useState } from "react";
import { WalletContext, GovernanceClientContext } from "@/contexts/types";
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Vote, Clock, CheckCircle, XCircle, Plus, FileText, Loader2, UserPlus, Users } from 'lucide-react';
import Link from 'next/link';
import { STATUS_COLORS, STATUS_LABELS, PROPOSAL_TYPE_COLORS, PROPOSAL_TYPE_LABELS } from '@/lib/governance-types';
import type { Proposal } from '@/lib/governance-types';

  // Utility function to convert block numbers to readable time
  const formatBlockTime = (blockNumber: number, currentBlock: number) => {
    try {
      // If currentBlock is 0 or invalid, just show block number
      if (!currentBlock || currentBlock <= 0) {
        return `Block ${blockNumber}`;
      }
      
      const blocksAgo = currentBlock - blockNumber;
      
      // If the block is in the future, show "in X time"
      if (blocksAgo < 0) {
        const blocksInFuture = Math.abs(blocksAgo);
        const secondsInFuture = blocksInFuture * 6;
        const minutesInFuture = Math.round(secondsInFuture / 60);
        const hoursInFuture = Math.round(secondsInFuture / 3600);
        const daysInFuture = Math.round(secondsInFuture / 86400);
        
        if (daysInFuture > 0) return `in ${daysInFuture}d`;
        if (hoursInFuture > 0) return `in ${hoursInFuture}h`;
        if (minutesInFuture > 0) return `in ${minutesInFuture}m`;
        return `in ${secondsInFuture}s`;
      }
      
      if (blocksAgo === 0) {
        return 'Just now';
      }
      
      const secondsAgo = blocksAgo * 6; // 6 seconds per block on Polkadot
      const minutesAgo = Math.round(secondsAgo / 60);
      const hoursAgo = Math.round(secondsAgo / 3600);
      const daysAgo = Math.round(secondsAgo / 86400);
      
      if (daysAgo > 0) return `${daysAgo}d ago`;
      if (hoursAgo > 0) return `${hoursAgo}h ago`;
      if (minutesAgo > 0) return `${minutesAgo}m ago`;
      return `${secondsAgo}s ago`;
    } catch {
      return `Block ${blockNumber}`;
    }
  };

export default function ProposalsPage() {
  // ✅ Using context directly - NO custom hooks!
  const walletCtx = useContext(WalletContext);
  const governanceCtx = useContext(GovernanceClientContext);

  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    total_proposals: 0,
    total_voters: 0,
    active_proposals: 0
  });
  const [isVoterRegistered, setIsVoterRegistered] = useState(false);
  const [votingProposalId, setVotingProposalId] = useState<number | null>(null);
  const [searchId, setSearchId] = useState('');
  const [searchedProposal, setSearchedProposal] = useState<Proposal | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [userVotes, setUserVotes] = useState<{[key: number]: boolean}>({});
  const [userVoteDetails, setUserVoteDetails] = useState<{[key: number]: any}>({});
  const [quorumStatus, setQuorumStatus] = useState<{[key: number]: boolean}>({});
  const [winningOptions, setWinningOptions] = useState<{[key: number]: string | null}>({});
  const [currentBlockNumber, setCurrentBlockNumber] = useState<number>(0);
  // Fetch real data from contract
  useEffect(() => {
    async function fetchData() {
      if (!walletCtx?.selectedAccount || !governanceCtx) return;

      setLoading(true);
      // Clear vote status to start fresh
      setUserVotes({});
      setUserVoteDetails({});
      
      try {
        const [proposalsData, statsData, voterStatus, currentBlock] = await Promise.all([
          governanceCtx.fetchAllProposals(walletCtx.selectedAccount),
          governanceCtx.fetchContractStats(walletCtx.selectedAccount),
          governanceCtx.isVoterRegistered(walletCtx.selectedAccount.address, walletCtx.selectedAccount),
          governanceCtx.getCurrentBlockNumber(walletCtx.selectedAccount)
        ]);
        
        
        setProposals(proposalsData);
        setStats(statsData);
        setIsVoterRegistered(voterStatus);
        setCurrentBlockNumber(currentBlock);
        

        // Check user votes for each proposal
            const voteChecks: {[key: number]: boolean} = {};
            const voteDetailsChecks: {[key: number]: any} = {};
            const quorumChecks: {[key: number]: boolean} = {};
            const winningOptionChecks: {[key: number]: string | null} = {};
            
            for (const proposal of proposalsData) {
              const hasVoted = await checkUserVote(proposal.id);
              voteChecks[proposal.id] = hasVoted;
              
              if (hasVoted) {
                const voteDetails = await governanceCtx.getUserVoteDetails(proposal.id, walletCtx.selectedAccount);
                voteDetailsChecks[proposal.id] = voteDetails;
              }
              
              // Check quorum status
              const hasQuorum = await governanceCtx.hasReachedQuorum(proposal.id, walletCtx.selectedAccount);
              quorumChecks[proposal.id] = hasQuorum;
              
              // Get winning option for closed proposals
              if ((typeof proposal.status === 'string' ? proposal.status : proposal.status?.type) !== 'Active') {
                const winningOption = await governanceCtx.getWinningOption(proposal.id, walletCtx.selectedAccount);
                winningOptionChecks[proposal.id] = winningOption;
              }
            }
            
            setUserVotes(voteChecks);
            setUserVoteDetails(voteDetailsChecks);
            setQuorumStatus(quorumChecks);
            setWinningOptions(winningOptionChecks);
      } catch (error) {
        console.error("Error fetching proposals:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [walletCtx?.selectedAccount, governanceCtx]);

  const handleRegisterVoter = async () => {
    if (!walletCtx?.selectedAccount || !governanceCtx) return;

    try {
      await governanceCtx.registerVoter(walletCtx.selectedAccount);
      setIsVoterRegistered(true);
      // Refresh stats
      const statsData = await governanceCtx.fetchContractStats(walletCtx.selectedAccount);
      setStats(statsData);
    } catch (error) {
      console.error("Error registering voter:", error);
    }
  };

  const handleVote = async (proposalId: number, choice: string, optionIndex: number) => {
    if (!walletCtx?.selectedAccount || !governanceCtx) return;

    if (!isVoterRegistered) {
      alert("Please register as a voter first before voting!");
      return;
    }

    try {
      setVotingProposalId(proposalId);
      
      // Use the option index directly instead of converting choice to index
      await governanceCtx.vote(proposalId, optionIndex.toString(), walletCtx.selectedAccount);
      
      // Wait a bit for the transaction to be processed
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Actually check the contract to see if the vote was recorded
      const hasVoted = await checkUserVote(proposalId);
      
      if (hasVoted) {
        alert(`Vote cast successfully for "${choice}"!`);
        // Only mark as voted if the contract confirms it
        setUserVotes(prev => ({ ...prev, [proposalId]: true }));
        
        // Get the vote details to show what was voted
        const voteDetails = await governanceCtx.getUserVoteDetails(proposalId, walletCtx.selectedAccount);
        setUserVoteDetails(prev => ({ ...prev, [proposalId]: voteDetails }));
      } else {
        alert("Vote may not have been recorded. Please check and try again.");
      }
      
      // Refresh proposals to show updated vote counts
      const proposalsData = await governanceCtx.fetchAllProposals(walletCtx.selectedAccount);
      setProposals(proposalsData);
    } catch (error) {
      console.error("Error voting:", error);
      alert("Failed to cast vote. Please try again.");
    } finally {
      setVotingProposalId(null);
    }
  };

  const handleSearchProposal = async () => {
    if (!walletCtx?.selectedAccount || !governanceCtx || !searchId.trim()) return;

    const proposalId = parseInt(searchId.trim());
    if (isNaN(proposalId) || proposalId <= 0) {
      alert('Please enter a valid proposal ID (positive number)');
      return;
    }

    setSearchLoading(true);
    try {
      // Clear previous search results
      setSearchedProposal(null);
      
      const proposal = await governanceCtx.fetchProposal(proposalId, walletCtx.selectedAccount);
      
      if (!proposal) {
        alert(`Proposal #${proposalId} not found`);
        setSearchedProposal(null);
      } else {
        setSearchedProposal(proposal);
        
        // Check if user has voted on this proposal
        const hasVoted = await checkUserVote(proposalId);
        setUserVotes(prev => ({ ...prev, [proposalId]: hasVoted }));
        
        // Get vote details if user has voted
        if (hasVoted) {
          const voteDetails = await governanceCtx.getUserVoteDetails(proposalId, walletCtx.selectedAccount);
          setUserVoteDetails(prev => ({ ...prev, [proposalId]: voteDetails }));
        }
        
        // Check quorum status
        const hasQuorum = await governanceCtx.hasReachedQuorum(proposalId, walletCtx.selectedAccount);
        setQuorumStatus(prev => ({ ...prev, [proposalId]: hasQuorum }));
      }
    } catch (error) {
      console.error("Error searching proposal:", error);
      alert("Failed to search for proposal. Please try again.");
    } finally {
      setSearchLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchId('');
    setSearchedProposal(null);
    // Clear the search-specific vote data
    setUserVotes(prev => {
      const newVotes = { ...prev };
      // Remove any search-specific vote data if needed
      return newVotes;
    });
  };

  const checkUserVote = async (proposalId: number) => {
    if (!walletCtx?.selectedAccount || !governanceCtx) return false;

    try {
      // Use the new function to check if user has voted on this specific proposal
      return await governanceCtx.hasUserVotedOnProposal(proposalId, walletCtx.selectedAccount);
    } catch (error) {
      console.error("Error checking user vote:", error);
      return false;
    }
  };

  const hasUserVoted = (proposalId: number) => {
    return userVotes[proposalId] || false;
  };


  const activeProposals = proposals.filter(p => (typeof p.status === 'string' ? p.status : p.status?.type) === 'Active');

  return (
    <div className='min-h-screen'>
      <div className='mx-auto px-4 pt-8 pb-16 max-w-6xl'>
        {/* Header */}
        <div className='mb-8'>
          <Link 
            href='/' 
            className='inline-flex items-center text-muted-foreground hover:text-foreground transition-colors mb-4'
          >
            <ArrowLeft className='w-4 h-4 mr-2' />
            Back to Home
          </Link>
          
          <div className='flex items-center justify-between'>
            <div>
              <h1 className='text-4xl font-bold text-foreground mb-4'>Proposals</h1>
              <p className='text-lg text-muted-foreground'>
                View and vote on governance proposals
              </p>
            </div>
            <Link href='/create'>
              <Button className='bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 dark:from-gray-700 dark:to-gray-800 dark:hover:from-gray-600 dark:hover:to-gray-700 text-white'>
                <Plus className='w-4 h-4 mr-2' />
                Create Proposal
              </Button>
            </Link>
          </div>
        </div>


        {/* Voter Registration Alert */}
        {!isVoterRegistered && walletCtx?.selectedAccount && (
          <div className='mb-8 p-6 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-xl'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center space-x-4'>
                <div className='w-12 h-12 bg-yellow-500/20 rounded-full flex items-center justify-center'>
                  <UserPlus className='w-6 h-6 text-yellow-600 dark:text-yellow-400' />
                </div>
                <div>
                  <h3 className='text-xl font-semibold text-yellow-600 dark:text-yellow-400 mb-1'>
                    Join the Governance Community
                  </h3>
                  <p className='text-yellow-700 dark:text-yellow-300'>
                    Register as a voter to participate in governance decisions and shape the future of the platform.
                  </p>
                </div>
              </div>
              <Button 
                onClick={handleRegisterVoter}
                className='bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white px-6 py-3 text-lg font-medium'
              >
                <UserPlus className='w-5 h-5 mr-2' />
                Register Now
              </Button>
            </div>
          </div>
        )}

        {/* Success Message for Registered Voters */}
        {isVoterRegistered && walletCtx?.selectedAccount && (
          <div className='mb-8 p-4 bg-green-500/10 border border-green-500/20 rounded-lg'>
            <div className='flex items-center space-x-3'>
              <div className='w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center'>
                <CheckCircle className='w-5 h-5 text-green-600 dark:text-green-400' />
              </div>
              <div>
                <h3 className='text-lg font-semibold text-green-600 dark:text-green-400'>
                  You're a Registered Voter!
                </h3>
                <p className='text-green-700 dark:text-green-300'>
                  You can now vote on active proposals and participate in governance decisions.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Search Section */}
        <div className='mb-8'>
          <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none'>
            <CardContent className='p-6'>
              <div className='flex items-center justify-between mb-4'>
                <h3 className='text-lg font-semibold text-foreground'>Search Proposals</h3>
                {searchedProposal && (
                  <Button 
                    onClick={clearSearch}
                    variant='outline'
                    size='sm'
                    className='text-muted-foreground hover:text-foreground'
                  >
                    Clear Search
                  </Button>
                )}
              </div>
              <div className='flex gap-3'>
                <div className='flex-1'>
                  <input
                    type='number'
                    value={searchId}
                    onChange={(e) => setSearchId(e.target.value)}
                    placeholder='Enter proposal ID (e.g., 1, 2, 3...)'
                    className='w-full px-4 py-3 rounded-lg border border-white/20 dark:border-white/10 bg-white/20 dark:bg-white/5 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20 focus:outline-none'
                    onKeyPress={(e) => e.key === 'Enter' && handleSearchProposal()}
                  />
                </div>
                <Button 
                  onClick={handleSearchProposal}
                  disabled={!searchId.trim() || searchLoading}
                  className='bg-primary hover:bg-primary/90 text-white px-6 py-3'
                >
                  {searchLoading ? (
                    <>
                      <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                      Searching...
                    </>
                  ) : (
                    <>
                      <FileText className='w-4 h-4 mr-2' />
                      Search
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-8'>
          <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none'>
            <CardContent className='p-6 text-center'>
              <div className='text-3xl font-bold text-foreground mb-2'>
                {loading ? <Loader2 className="animate-spin mx-auto" size={24} /> : stats.total_proposals}
              </div>
              <div className='text-sm text-muted-foreground'>Total Proposals</div>
            </CardContent>
          </Card>
          
          <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none'>
            <CardContent className='p-6 text-center'>
              <div className='text-3xl font-bold text-foreground mb-2'>
                {loading ? <Loader2 className="animate-spin mx-auto" size={24} /> : activeProposals.length}
              </div>
              <div className='text-sm text-muted-foreground'>Active Proposals</div>
            </CardContent>
          </Card>
          
          <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none'>
            <CardContent className='p-6 text-center'>
              <div className='text-3xl font-bold text-foreground mb-2'>
                {loading ? <Loader2 className="animate-spin mx-auto" size={24} /> : stats.total_voters}
              </div>
              <div className='text-sm text-muted-foreground'>Registered Voters</div>
            </CardContent>
          </Card>
        </div>

        {/* Proposals List */}
        <div className='space-y-6'>
          <h2 className='text-2xl font-semibold text-foreground'>
            {searchedProposal ? `Proposal #${searchedProposal.id}` : 'All Proposals'}
          </h2>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : searchedProposal ? (
            // Show searched proposal
            <Card key={searchedProposal.id} className='bg-white/50 dark:bg-white/10 border border-white/20 dark:border-white/10 shadow-lg hover:shadow-xl hover:bg-white/60 dark:hover:bg-white/15 transition-all duration-300'>
              <CardContent className='p-8'>
                {/* Header with ID and Status */}
                <div className='flex items-start justify-between mb-6'>
                  <div className='flex items-center space-x-3'>
                    <div className='w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center'>
                      <span className='text-lg font-bold text-primary'>#{searchedProposal.id}</span>
                    </div>
                    <div>
                      <h3 className='text-2xl font-bold text-foreground mb-1'>
                        {searchedProposal.title || 'Untitled Proposal'}
                      </h3>
                      <div className='flex items-center space-x-2'>
                        <Badge className={`${PROPOSAL_TYPE_COLORS[(typeof searchedProposal.proposal_type === 'string' ? searchedProposal.proposal_type : searchedProposal.proposal_type?.type) as keyof typeof PROPOSAL_TYPE_COLORS]} px-3 py-1`}>
                          {PROPOSAL_TYPE_LABELS[(typeof searchedProposal.proposal_type === 'string' ? searchedProposal.proposal_type : searchedProposal.proposal_type?.type) as keyof typeof PROPOSAL_TYPE_LABELS]}
                      </Badge>
                        <Badge className={`${STATUS_COLORS[(typeof searchedProposal.status === 'string' ? searchedProposal.status : searchedProposal.status?.type) as keyof typeof STATUS_COLORS]} px-3 py-1`}>
                          {(typeof searchedProposal.status === 'string' ? searchedProposal.status : searchedProposal.status?.type) === 'Active' && <Clock className='w-3 h-3 mr-1' />}
                          {(typeof searchedProposal.status === 'string' ? searchedProposal.status : searchedProposal.status?.type) === 'Passed' && <CheckCircle className='w-3 h-3 mr-1' />}
                          {(typeof searchedProposal.status === 'string' ? searchedProposal.status : searchedProposal.status?.type) === 'Rejected' && <XCircle className='w-3 h-3 mr-1' />}
                          {STATUS_LABELS[(typeof searchedProposal.status === 'string' ? searchedProposal.status : searchedProposal.status?.type) as keyof typeof STATUS_LABELS]}
                      </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className='mb-6'>
                  <p className='text-muted-foreground leading-relaxed text-lg'>
                    {searchedProposal.description || 'No description available'}
                  </p>
                </div>

                {/* Voting Options and Results */}
                <div className='mb-6'>
                  {(typeof searchedProposal.status === 'string' ? searchedProposal.status : searchedProposal.status?.type) === 'Active' ? (
                    <div>
                      <h4 className='text-lg font-semibold text-foreground mb-4'>Cast Your Vote</h4>
                      {hasUserVoted(searchedProposal.id) ? (
                        <div className='bg-green-500/10 border border-green-500/20 rounded-lg p-3 text-center'>
                          <div className='flex items-center justify-center space-x-2 text-green-400'>
                            <CheckCircle className='w-4 h-4' />
                            <span className='text-sm font-medium'>Vote Cast</span>
                            {userVoteDetails[searchedProposal.id] && (
                              <span className='text-xs text-green-500/70'>
                                ({userVoteDetails[searchedProposal.id].choice?.option_text || 'Unknown'})
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'>
                          {searchedProposal.voting_options && searchedProposal.voting_options.length > 0 ? (
                            searchedProposal.voting_options.map((option: string, index: number) => (
                              <Button 
                                key={index}
                                onClick={() => handleVote(searchedProposal.id, option, index)}
                                disabled={!isVoterRegistered || votingProposalId === searchedProposal.id}
                                className={`h-10 text-sm font-medium text-white border disabled:opacity-50 disabled:bg-white/5 ${
                                index === 0 
                                  ? 'bg-green-500/20 hover:bg-green-500/30 border-green-500/30' 
                                  : 'bg-red-500/20 hover:bg-red-500/30 border-red-500/30'
                              }`}
                              >
                                <Vote className='w-5 h-5 mr-2' />
                                {votingProposalId === searchedProposal.id ? 'Voting...' : option}
                              </Button>
                            ))
                          ) : (
                            <div className='col-span-full text-center text-muted-foreground py-4'>
                              No voting options available
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <h4 className='text-lg font-semibold text-foreground mb-4'>Voting Results</h4>
                      {winningOptions[searchedProposal.id] && (
                        <div className='mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg'>
                          <div className='flex items-center gap-2 text-green-400'>
                            <CheckCircle className='w-5 h-5' />
                            <span className='font-medium'>Winning Option: "{winningOptions[searchedProposal.id]}"</span>
                          </div>
                        </div>
                      )}
                      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                        {searchedProposal.voting_options && searchedProposal.vote_counts ? (
                          searchedProposal.voting_options.map((option: string, index: number) => {
                            const voteCount = searchedProposal.vote_counts[index] || 0;
                            const totalVotes = searchedProposal.vote_counts.reduce((sum: number, count: any) => sum + Number(count), 0);
                            const percentage = totalVotes > 0 ? Math.round((Number(voteCount) / totalVotes) * 100) : 0;
                            
                            return (
                              <div key={index} className='bg-white/60 dark:bg-gray-800/60 rounded-lg p-4'>
                                <div className='flex justify-between items-center mb-2'>
                                  <span className='font-medium text-foreground'>{option}</span>
                                  <span className='text-sm text-muted-foreground'>{percentage}%</span>
                                </div>
                                <div className='w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2'>
                                  <div 
                                    className={`h-2 rounded-full ${
                                      index === 0 ? 'bg-green-500' : 
                                      index === 1 ? 'bg-red-500' : 
                                      'bg-blue-500'
                                    }`}
                                    style={{ width: `${percentage}%` }}
                                  ></div>
                                </div>
                                <div className='text-sm text-muted-foreground mt-1'>
                                  {Number(voteCount)} votes
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className='col-span-full text-center text-muted-foreground py-4'>
                            No voting data available
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                    </div>
                    
                {/* Footer with metadata */}
                <div className='flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/20 dark:border-white/10'>
                  <div className='flex flex-wrap items-center gap-4 text-sm text-muted-foreground'>
                    <span className='flex items-center gap-1'>
                      <Users className='w-4 h-4' />
                      {searchedProposal.total_voters} voters
                    </span>
                    {quorumStatus[searchedProposal.id] && (
                      <span className='flex items-center gap-1 text-green-500 group relative'>
                        <CheckCircle className='w-4 h-4' />
                        Quorum Reached
                        <div className='absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10'>
                          Minimum votes required for proposal validity
                          <div className='absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900'></div>
                        </div>
                      </span>
                    )}
                    <span className='flex items-center gap-1'>
                      <Clock className='w-4 h-4' />
                      Created {(() => {
                        try {
                            const blockNumber = typeof searchedProposal.created_at === 'number' 
                              ? searchedProposal.created_at 
                              : parseInt(String(searchedProposal.created_at));
                          // Convert block number to readable time
                          return formatBlockTime(blockNumber, currentBlockNumber);
                        } catch {
                          return 'Unknown date';
                        }
                      })()}
                    </span>
                    {(typeof searchedProposal.status === 'string' ? searchedProposal.status : searchedProposal.status?.type) === 'Active' && (
                      <span className='flex items-center gap-1 text-primary font-medium'>
                        <Clock className='w-4 h-4' />
                        Ends {(() => {
                          try {
                            const blockNumber = typeof searchedProposal.voting_end === 'number' 
                              ? searchedProposal.voting_end 
                              : parseInt(String(searchedProposal.voting_end));
                            // Convert block number to readable time
                            return formatBlockTime(blockNumber, currentBlockNumber);
                          } catch {
                            return 'Unknown date';
                          }
                        })()}
                      </span>
                    )}
                  </div>
                  <div className='text-sm text-muted-foreground'>
                    By {(() => {
                      try {
                        if (typeof searchedProposal.proposer === 'string') {
                          return `${searchedProposal.proposer.slice(0, 8)}...${searchedProposal.proposer.slice(-8)}`;
                        } else if (searchedProposal.proposer && typeof searchedProposal.proposer.asHex === 'function') {
                          const hex = searchedProposal.proposer.asHex();
                          return `${hex.slice(0, 10)}...${hex.slice(-8)}`;
                        } else {
                          return 'Unknown';
                        }
                      } catch {
                        return 'Unknown';
                      }
                    })()}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : proposals.length === 0 ? (
            <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none'>
              <CardContent className='p-12 text-center'>
                <FileText className='w-12 h-12 text-muted-foreground mx-auto mb-4' />
                <h3 className='text-lg font-semibold text-foreground mb-2'>No Proposals Yet</h3>
                <p className='text-muted-foreground mb-4'>Be the first to create a governance proposal!</p>
                <Link href='/create'>
                  <Button className='bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 dark:from-gray-700 dark:to-gray-800 dark:hover:from-gray-600 dark:hover:to-gray-700 text-white'>
                    <Plus className='w-4 h-4 mr-2' />
                    Create Proposal
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            proposals.map((proposal) => {
              return (
              <Card key={proposal.id} className='bg-white/50 dark:bg-white/10 border border-white/20 dark:border-white/10 shadow-lg hover:shadow-xl hover:bg-white/60 dark:hover:bg-white/15 transition-all duration-300'>
                <CardContent className='p-8'>
                  {/* Header with ID and Status */}
                  <div className='flex items-start justify-between mb-6'>
                    <div className='flex items-center space-x-3'>
                      <div className='w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center'>
                        <span className='text-lg font-bold text-primary'>#{proposal.id}</span>
                      </div>
                      <div>
                        <h3 className='text-2xl font-bold text-foreground mb-1'>
                          {proposal.title || 'Untitled Proposal'}
                    </h3>
                        <div className='flex items-center space-x-2'>
                        <Badge className={`${PROPOSAL_TYPE_COLORS[(typeof proposal.proposal_type === 'string' ? proposal.proposal_type : proposal.proposal_type?.type) as keyof typeof PROPOSAL_TYPE_COLORS]} px-3 py-1`}>
                          {PROPOSAL_TYPE_LABELS[(typeof proposal.proposal_type === 'string' ? proposal.proposal_type : proposal.proposal_type?.type) as keyof typeof PROPOSAL_TYPE_LABELS]}
                        </Badge>
                        <Badge className={`${STATUS_COLORS[(typeof proposal.status === 'string' ? proposal.status : proposal.status?.type) as keyof typeof STATUS_COLORS]} px-3 py-1`}>
                          {(typeof proposal.status === 'string' ? proposal.status : proposal.status?.type) === 'Active' && <Clock className='w-3 h-3 mr-1' />}
                          {(typeof proposal.status === 'string' ? proposal.status : proposal.status?.type) === 'Passed' && <CheckCircle className='w-3 h-3 mr-1' />}
                          {(typeof proposal.status === 'string' ? proposal.status : proposal.status?.type) === 'Rejected' && <XCircle className='w-3 h-3 mr-1' />}
                          {STATUS_LABELS[(typeof proposal.status === 'string' ? proposal.status : proposal.status?.type) as keyof typeof STATUS_LABELS]}
                        </Badge>
                        </div>
                      </div>
                    </div>
                    </div>
                    
                  {/* Description */}
                  <div className='mb-6'>
                    <p className='text-muted-foreground leading-relaxed text-lg'>
                      {proposal.description || 'No description available'}
                    </p>
                  </div>
                  
                  {/* Voting Options and Results */}
                  <div className='mb-6'>
                  {(typeof proposal.status === 'string' ? proposal.status : proposal.status?.type) === 'Active' ? (
                    <div>
                      <h4 className='text-lg font-semibold text-foreground mb-4'>Cast Your Vote</h4>
                      {hasUserVoted(proposal.id) ? (
                        <div className='bg-green-500/10 border border-green-500/20 rounded-lg p-3 text-center'>
                          <div className='flex items-center justify-center space-x-2 text-green-400'>
                            <CheckCircle className='w-4 h-4' />
                            <span className='text-sm font-medium'>Vote Cast</span>
                            {userVoteDetails[proposal.id] && (
                              <span className='text-xs text-green-500/70'>
                                ({userVoteDetails[proposal.id].choice?.option_text || 'Unknown'})
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'>
                          {proposal.voting_options && proposal.voting_options.length > 0 ? (
                            proposal.voting_options.map((option: string, index: number) => (
                              <Button 
                                key={index}
                                onClick={() => handleVote(proposal.id, option, index)}
                                disabled={!isVoterRegistered || votingProposalId === proposal.id}
                                className={`h-10 text-sm font-medium text-white border disabled:opacity-50 disabled:bg-white/5 ${
                                index === 0 
                                  ? 'bg-green-500/20 hover:bg-green-500/30 border-green-500/30' 
                                  : 'bg-red-500/20 hover:bg-red-500/30 border-red-500/30'
                              }`}
                              >
                                <Vote className='w-5 h-5 mr-2' />
                                {votingProposalId === proposal.id ? 'Voting...' : option}
                              </Button>
                            ))
                          ) : (
                            <div className='col-span-full text-center text-muted-foreground py-4'>
                              No voting options available
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    ) : (
                      <div>
                        <h4 className='text-lg font-semibold text-foreground mb-4'>Voting Results</h4>
                        {winningOptions[proposal.id] && (
                          <div className='mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg'>
                            <div className='flex items-center gap-2 text-green-400'>
                              <CheckCircle className='w-5 h-5' />
                              <span className='font-medium'>Winning Option: "{winningOptions[proposal.id]}"</span>
                            </div>
                          </div>
                        )}
                        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                          {proposal.voting_options && proposal.vote_counts ? (
                            proposal.voting_options.map((option: string, index: number) => {
                              const voteCount = proposal.vote_counts[index] || 0;
                              const totalVotes = proposal.vote_counts.reduce((sum: number, count: any) => sum + Number(count), 0);
                              const percentage = totalVotes > 0 ? Math.round((Number(voteCount) / totalVotes) * 100) : 0;
                              
                              return (
                                <div key={index} className='bg-white/60 dark:bg-gray-800/60 rounded-lg p-4'>
                                  <div className='flex justify-between items-center mb-2'>
                                    <span className='font-medium text-foreground'>{option}</span>
                                    <span className='text-sm text-muted-foreground'>{percentage}%</span>
                                  </div>
                                  <div className='w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2'>
                                    <div 
                                      className={`h-2 rounded-full ${
                                        index === 0 ? 'bg-green-500' : 
                                        index === 1 ? 'bg-red-500' : 
                                        'bg-blue-500'
                                      }`}
                                      style={{ width: `${percentage}%` }}
                                    ></div>
                                  </div>
                                  <div className='text-sm text-muted-foreground mt-1'>
                                    {Number(voteCount)} votes
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <div className='col-span-full text-center text-muted-foreground py-4'>
                              No voting data available
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer with metadata */}
                  <div className='flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/20 dark:border-white/10'>
                    <div className='flex flex-wrap items-center gap-4 text-sm text-muted-foreground'>
                      <span className='flex items-center gap-1'>
                        <Users className='w-4 h-4' />
                        {proposal.total_voters} voters
                      </span>
                      {quorumStatus[proposal.id] && (
                        <span className='flex items-center gap-1 text-green-500 group relative'>
                          <CheckCircle className='w-4 h-4' />
                          Quorum Reached
                          <div className='absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10'>
                            Minimum votes required for proposal validity
                            <div className='absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900'></div>
                          </div>
                        </span>
                      )}
                      <span className='flex items-center gap-1'>
                        <Clock className='w-4 h-4' />
                        Created {(() => {
                          try {
                            const blockNumber = typeof proposal.created_at === 'number' 
                              ? proposal.created_at 
                              : parseInt(String(proposal.created_at));
                            // Convert block number to readable time
                            return formatBlockTime(blockNumber, currentBlockNumber);
                          } catch {
                            return 'Unknown date';
                          }
                        })()}
                      </span>
                      {(typeof proposal.status === 'string' ? proposal.status : proposal.status?.type) === 'Active' && (
                        <span className='flex items-center gap-1 text-primary font-medium'>
                          <Clock className='w-4 h-4' />
                          Ends {(() => {
                            try {
                            const blockNumber = typeof proposal.voting_end === 'number' 
                              ? proposal.voting_end 
                              : parseInt(String(proposal.voting_end));
                            // Convert block number to readable time
                            return formatBlockTime(blockNumber, currentBlockNumber);
                            } catch {
                              return 'Unknown date';
                            }
                          })()}
                        </span>
                      )}
                    </div>
                    <div className='text-sm text-muted-foreground'>
                      By {(() => {
                        try {
                          if (typeof proposal.proposer === 'string') {
                            return `${proposal.proposer.slice(0, 8)}...${proposal.proposer.slice(-8)}`;
                          } else if (proposal.proposer && typeof proposal.proposer.asHex === 'function') {
                            const hex = proposal.proposer.asHex();
                            return `${hex.slice(0, 10)}...${hex.slice(-8)}`;
                          } else {
                            return 'Unknown';
                          }
                        } catch {
                          return 'Unknown';
                        }
                      })()}
                  </div>
                </div>
              </CardContent>
            </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
