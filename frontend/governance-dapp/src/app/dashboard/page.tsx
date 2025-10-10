"use client";

import { useContext, useEffect, useState } from "react";
import { WalletContext, GovernanceClientContext } from "@/contexts/types";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Vote, Users, FileText, UserPlus, Loader2 } from 'lucide-react';
import Link from 'next/link';
import type { Proposal } from '@/lib/governance-types';

export default function DashboardPage() {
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

  // Fetch real data from contract
  useEffect(() => {
    async function fetchData() {
      if (!walletCtx?.selectedAccount || !governanceCtx) return;

      setLoading(true);
      try {
        const [proposalsData, statsData, voterStatus] = await Promise.all([
          governanceCtx.fetchAllProposals(walletCtx.selectedAccount),
          governanceCtx.fetchContractStats(walletCtx.selectedAccount),
          governanceCtx.isVoterRegistered(walletCtx.selectedAccount.address, walletCtx.selectedAccount)
        ]);
        
        setProposals(proposalsData);
        setStats(statsData);
        setIsVoterRegistered(voterStatus);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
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
      alert("Successfully registered as voter!");
    } catch (error) {
      console.error("Error registering voter:", error);
      alert("Failed to register as voter. Check console for details.");
    }
  };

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
          
          <h1 className='text-4xl font-bold text-foreground mb-4'>Dashboard</h1>
          <p className='text-lg text-muted-foreground'>
            Overview of governance activity and your participation
          </p>
        </div>


        {/* Stats Overview */}
        <div className='grid grid-cols-1 md:grid-cols-4 gap-6 mb-8'>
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
                {loading ? <Loader2 className="animate-spin mx-auto" size={24} /> : stats.active_proposals}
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
          
          <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none'>
            <CardContent className='p-6 text-center'>
              <div className='text-3xl font-bold text-foreground mb-2'>
                {loading ? <Loader2 className="animate-spin mx-auto" size={24} /> : 
                  stats.total_proposals > 0 ? Math.round((stats.active_proposals / stats.total_proposals) * 100) : 0}%
              </div>
              <div className='text-sm text-muted-foreground'>Active Rate</div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8'>
          <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none group hover:bg-white/60 dark:hover:bg-white/10 transition-all duration-300'>
            <CardContent className='p-6 text-center'>
              <div className='flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl mb-4 mx-auto group-hover:bg-primary/20 transition-colors'>
                <Vote className='w-6 h-6 text-primary' />
              </div>
              <h3 className='text-lg font-semibold mb-2'>Vote on Proposals</h3>
              <p className='text-sm text-muted-foreground mb-4'>
                Participate in active governance decisions
              </p>
              <Link href='/proposals'>
                <Button variant='outline' className='w-full'>
                  View Proposals
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none group hover:bg-white/60 dark:hover:bg-white/10 transition-all duration-300'>
            <CardContent className='p-6 text-center'>
              <div className='flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl mb-4 mx-auto group-hover:bg-primary/20 transition-colors'>
                <FileText className='w-6 h-6 text-primary' />
              </div>
              <h3 className='text-lg font-semibold mb-2'>Create Proposal</h3>
              <p className='text-sm text-muted-foreground mb-4'>
                Submit a new governance proposal
              </p>
              <Link href='/create'>
                <Button variant='outline' className='w-full'>
                  Create Proposal
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none group hover:bg-white/60 dark:hover:bg-white/10 transition-all duration-300'>
            <CardContent className='p-6 text-center'>
              <div className='flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl mb-4 mx-auto group-hover:bg-primary/20 transition-colors'>
                <Users className='w-6 h-6 text-primary' />
              </div>
              <h3 className='text-lg font-semibold mb-2'>Community</h3>
              <p className='text-sm text-muted-foreground mb-4'>
                View registered voters and participation
              </p>
              <Link href='/voters'>
                <Button variant='outline' className='w-full'>
                  View Voters
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Recent Proposals */}
        <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none mb-8'>
          <CardHeader>
            <CardTitle className='flex items-center justify-between'>
              <div className='flex items-center'>
                <FileText className='w-5 h-5 mr-2' />
                Recent Proposals
              </div>
              <Link href='/proposals'>
                <Button variant='outline' size='sm'>
                  View All
                </Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className='flex items-center justify-center py-8'>
                <Loader2 className='animate-spin mr-2' size={20} />
                Loading proposals...
              </div>
            ) : proposals.length === 0 ? (
              <div className='text-center py-8 text-muted-foreground'>
                No proposals found
              </div>
            ) : (
              <div className='space-y-4'>
                {proposals.slice(0, 3).map((proposal) => (
                  <div key={proposal.id} className='flex items-center justify-between p-4 bg-white/20 dark:bg-white/5 rounded-lg'>
                    <div className='flex-1'>
                      <h4 className='font-semibold text-sm mb-1'>
                        #{proposal.id} {proposal.title || 'Untitled Proposal'}
                      </h4>
                      <p className='text-xs text-muted-foreground line-clamp-2'>
                        {proposal.description || 'No description available'}
                      </p>
                      <div className='flex items-center gap-4 mt-2 text-xs text-muted-foreground'>
                        <span>Type: {typeof proposal.proposal_type === 'string' ? proposal.proposal_type : proposal.proposal_type?.type || 'Unknown'}</span>
                        <span>Status: {typeof proposal.status === 'string' ? proposal.status : proposal.status?.type || 'Unknown'}</span>
                        <span>Votes: {proposal.vote_counts?.reduce((a, b) => Number(a) + Number(b), 0) || 0}</span>
                      </div>
                    </div>
                    <Link href='/proposals'>
                      <Button variant='outline' size='sm'>
                        View
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Voter Registration */}
        <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none'>
          <CardHeader>
            <CardTitle className='flex items-center'>
              <UserPlus className='w-5 h-5 mr-2' />
              Join Governance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='flex items-center justify-between'>
              <div>
                <h3 className='text-lg font-semibold mb-2'>
                  {isVoterRegistered ? 'Registered Voter' : 'Register as a Voter'}
                </h3>
                <p className='text-muted-foreground'>
                  {isVoterRegistered 
                    ? 'You are registered and can participate in governance voting'
                    : 'Join the governance community and participate in decision making'
                  }
                </p>
              </div>
              {!isVoterRegistered && (
                <Button 
                  onClick={handleRegisterVoter}
                  disabled={!walletCtx?.selectedAccount}
                  className='bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 dark:from-gray-700 dark:to-gray-800 dark:hover:from-gray-600 dark:hover:to-gray-700 text-white'
                >
                  <UserPlus className='w-4 h-4 mr-2' />
                  Register Now
                </Button>
              )}
              {isVoterRegistered && (
                <div className='flex items-center text-green-600'>
                  <Users className='w-4 h-4 mr-2' />
                  Registered
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

