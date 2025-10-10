'use client';

import { PendingText } from '@/components/shared/pending-text';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Vote, 
  Users, 
  FileText, 
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { CreateProposal } from './create-proposal';
import { useState, useContext, useEffect } from 'react';
import { toast } from 'sonner';
import { WalletContext, GovernanceClientContext } from '@/contexts/types';
import { 
  Proposal, 
  ContractStats, 
  STATUS_COLORS, 
  STATUS_LABELS, 
  PROPOSAL_TYPE_COLORS, 
  PROPOSAL_TYPE_LABELS 
} from '@/lib/governance-types';

// Mock data for demonstration - in real app, this would come from contract
const mockProposals: Proposal[] = [
  {
    id: 1,
    title: "Increase Treasury Allocation for Development",
    description: "Proposal to increase the treasury allocation for development team from 20% to 30% to accelerate product development and feature implementation.",
    proposal_type: "Treasury",
    governance_params: {
      voting_period: "SevenDays",
      quorum_threshold: "Ten",
      execution_delay: "OneDay"
    },
    voting_options: ["Yes", "No", "Abstain"],
    proposer: "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY",
    created_at: 1000,
    voting_end: 20080,
    execution_time: 22240,
    status: "Active",
    vote_counts: [45, 12, 3],
    total_voters: 60
  },
  {
    id: 2,
    title: "Update Governance Parameters",
    description: "Modify the quorum threshold from 10% to 15% to ensure more community participation in governance decisions.",
    proposal_type: "Governance",
    governance_params: {
      voting_period: "FourteenDays",
      quorum_threshold: "Twenty",
      execution_delay: "TwoDays"
    },
    voting_options: ["Approve", "Reject"],
    proposer: "5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty",
    created_at: 800,
    voting_end: 19040,
    execution_time: 20720,
    status: "Passed",
    vote_counts: [78, 22],
    total_voters: 100
  }
];

const mockStats: ContractStats = {
  total_proposals: 12,
  total_voters: 156,
  active_proposals: 3
};

export function GovernanceDashboard() {
  const walletCtx = useContext(WalletContext);
  const governanceCtx = useContext(GovernanceClientContext);
  
  const [proposals, setProposals] = useState<Proposal[]>(mockProposals);
  const [stats, setStats] = useState<ContractStats>(mockStats);
  const [loading, setLoading] = useState(false);

  // Load data when component mounts or wallet changes
  useEffect(() => {
    async function loadData() {
      if (!walletCtx?.selectedAccount || !governanceCtx) return;

      setLoading(true);
      try {
        // Load contract stats
        const contractStats = await governanceCtx.fetchContractStats(walletCtx.selectedAccount);
        setStats(contractStats);

        // Load proposals
        const allProposals = await governanceCtx.fetchAllProposals(walletCtx.selectedAccount);
        setProposals(allProposals);
      } catch (error) {
        console.error("Error loading governance data:", error);
        // Fall back to mock data
        setStats(mockStats);
        setProposals(mockProposals);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [walletCtx?.selectedAccount, governanceCtx]);

  const handleRegisterVoter = async () => {
    if (!walletCtx?.selectedAccount || !governanceCtx) return;

    const toaster = toast.loading('Registering as voter...');

    try {
      await governanceCtx.registerVoter(walletCtx.selectedAccount);
      toast.dismiss(toaster);
      toast.success('Successfully registered as voter!');
    } catch (e: any) {
      console.error(e, e.message);
      toast.dismiss(toaster);
      toast.error('Failed to register as voter');
    }
  };

  const formatTimeRemaining = (votingEnd: number, currentBlock: number) => {
    const blocksRemaining = votingEnd - currentBlock;
    const daysRemaining = Math.ceil(blocksRemaining / (24 * 60 * 10)); // Assuming 6-second blocks
    
    if (blocksRemaining <= 0) {
      return 'Voting ended';
    }
    
    return `${daysRemaining} day${daysRemaining !== 1 ? 's' : ''} remaining`;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Active':
        return <Clock className="w-4 h-4" />;
      case 'Passed':
        return <CheckCircle className="w-4 h-4" />;
      case 'Rejected':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Vote className="w-4 h-4" />;
    }
  };

  // Listen to governance events - disabled until contract is properly deployed
  // useWatchContractEvent(
  //   contract,
  //   'ProposalCreated',
  //   useCallback((events) => {
  //     events.forEach((event) => {
  //       const { data } = event;
  //       toast.success(
  //         <div className='space-y-2'>
  //           <div className='flex items-center gap-2'>
  //             <FileText className='w-4 h-4 text-blue-500' />
  //             <span className='font-semibold'>New Proposal Created!</span>
  //           </div>
  //           <div className='space-y-1 text-sm text-muted-foreground'>
  //             <p>ID: #{data.proposal_id}</p>
  //             <p>Title: {data.title}</p>
  //             <p>Type: {data.proposal_type}</p>
  //           </div>
  //         </div>,
  //       );
  //     });
  //   }, []),
  // );

  // useWatchContractEvent(
  //   contract,
  //   'VoteCast',
  //   useCallback((events) => {
  //     events.forEach((event) => {
  //       const { data } = event;
  //       toast.success(
  //         <div className='space-y-2'>
  //           <div className='flex items-center gap-2'>
  //             <Vote className='w-4 h-4 text-green-500' />
  //             <span className='font-semibold'>Vote Cast!</span>
  //           </div>
  //           <div className='space-y-1 text-sm text-muted-foreground'>
  //             <p>Proposal: #{data.proposal_id}</p>
  //             <p>Vote: {data.option_text}</p>
  //             <p>From: {shortenAddress(data.voter)}</p>
  //           </div>
  //         </div>,
  //       );
  //     });
  //   }, []),
  // );

  return (
    <div className='space-y-6'>
      {/* Stats Cards */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none'>
          <CardContent className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-muted-foreground'>Total Proposals</p>
                <div className='text-2xl font-bold text-foreground'>
                  <PendingText isLoading={loading}>
                    {stats.total_proposals}
                  </PendingText>
                </div>
              </div>
              <FileText className='w-8 h-8 text-muted-foreground' />
            </div>
          </CardContent>
        </Card>

        <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none'>
          <CardContent className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-muted-foreground'>Active Proposals</p>
                <p className='text-2xl font-bold text-foreground'>
                  {stats.active_proposals}
                </p>
              </div>
              <Vote className='w-8 h-8 text-muted-foreground' />
            </div>
          </CardContent>
        </Card>

        <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none'>
          <CardContent className='p-6'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-sm font-medium text-muted-foreground'>Registered Voters</p>
                <p className='text-2xl font-bold text-foreground'>
                  {stats.total_voters}
                </p>
              </div>
              <Users className='w-8 h-8 text-muted-foreground' />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Governance Card */}
      <Card className='bg-gray-200/70 dark:bg-white/5 border-none shadow-none gap-4'>
        <CardHeader className='pb-4'>
          <div className='flex items-center justify-between'>
            <div className='flex flex-col gap-1.5'>
              <CardTitle className='text-2xl font-medium'>DAO Governance</CardTitle>
              <p className='text-sm text-muted-foreground'>Participate in decentralized decision making</p>
            </div>
            {governanceCtx?.client && (
              <div className='text-sm text-muted-foreground bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full'>
                ink! governance
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent>
          <div className='space-y-6 bg-white/40 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden p-6'>
            
            {/* Register Voter Section */}
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <div>
                  <h3 className='text-lg font-semibold'>Voter Registration</h3>
                  <p className='text-sm text-muted-foreground'>Register to participate in governance voting</p>
                </div>
                <Button
                  onClick={handleRegisterVoter}
                  disabled={loading || !walletCtx?.selectedAccount}
                  className='w-full bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 dark:from-gray-700 dark:to-gray-800 dark:hover:from-gray-600 dark:hover:to-gray-700 text-white'
                >
                  {loading ? 'Registering...' : 'Register as Voter'}
                </Button>
              </div>
              {!walletCtx?.selectedAccount && (
                <p className='text-sm text-muted-foreground'>Connect your wallet to register as a voter!</p>
              )}
            </div>

            {/* Recent Proposals */}
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <h3 className='text-lg font-semibold'>Recent Proposals</h3>
                <CreateProposal />
              </div>
              
              <div className='space-y-3'>
                {proposals.slice(0, 3).map((proposal) => (
                  <div key={proposal.id} className='p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg border border-gray-200 dark:border-gray-700'>
                    <div className='flex items-start justify-between mb-3'>
                      <div className='flex-1 min-w-0'>
                        <div className='flex items-center space-x-2 mb-2'>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${PROPOSAL_TYPE_COLORS[typeof proposal.proposal_type === 'string' ? proposal.proposal_type : proposal.proposal_type?.type || 'Unknown']}`}>
                            {PROPOSAL_TYPE_LABELS[typeof proposal.proposal_type === 'string' ? proposal.proposal_type : proposal.proposal_type?.type || 'Unknown']}
                          </span>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[typeof proposal.status === 'string' ? proposal.status : proposal.status?.type || 'Unknown']}`}>
                            {getStatusIcon(typeof proposal.status === 'string' ? proposal.status : proposal.status?.type || 'Unknown')}
                            <span className='ml-1'>{STATUS_LABELS[typeof proposal.status === 'string' ? proposal.status : proposal.status?.type || 'Unknown']}</span>
                          </span>
                        </div>
                        <h4 className='text-sm font-medium text-gray-900 dark:text-gray-100 truncate'>
                          {proposal.title}
                        </h4>
                        <p className='text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-2'>
                          {proposal.description}
                        </p>
                      </div>
                    </div>
                    
                    <div className='flex items-center justify-between text-xs text-gray-500 dark:text-gray-400'>
                      <span>ID: #{proposal.id}</span>
                      <span>Votes: {proposal.total_voters}</span>
                      {proposal.status === 'Active' && (
                        <span>{formatTimeRemaining(proposal.voting_end, proposal.created_at)}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700'>
              <Button variant='outline' className='h-auto p-4 flex flex-col items-start space-y-2'>
                <div className='flex items-center space-x-2'>
                  <Vote className='w-5 h-5' />
                  <span className='font-medium'>View All Proposals</span>
                </div>
                <span className='text-sm text-muted-foreground'>Browse and vote on active proposals</span>
              </Button>
              
              <CreateProposal />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
