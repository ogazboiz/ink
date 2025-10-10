"use client";

import { useContext, useEffect, useState } from "react";
import { WalletContext, GovernanceClientContext } from "@/contexts/types";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Users, TrendingUp, UserPlus, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function VotersPage() {
  // ✅ Using context directly - NO custom hooks!
  const walletCtx = useContext(WalletContext);
  const governanceCtx = useContext(GovernanceClientContext);

  const [stats, setStats] = useState({
    total_proposals: 0,
    total_voters: 0,
    active_proposals: 0
  });
  const [loading, setLoading] = useState(false);
  const [isVoterRegistered, setIsVoterRegistered] = useState(false);
  const [participationStats, setParticipationStats] = useState({
    totalProposals: 0,
    votedProposals: 0,
    participationRate: 0,
    missedProposals: 0
  });

  // Fetch real data from contract
  useEffect(() => {
    async function fetchData() {
      if (!walletCtx?.selectedAccount || !governanceCtx) return;

      setLoading(true);
      try {
        const [statsData, voterStatus, participationData] = await Promise.all([
          governanceCtx.fetchContractStats(walletCtx.selectedAccount),
          governanceCtx.isVoterRegistered(walletCtx.selectedAccount.address, walletCtx.selectedAccount),
          governanceCtx.getVoterParticipationStats(walletCtx.selectedAccount)
        ]);
        setStats(statsData);
        setIsVoterRegistered(voterStatus);
        setParticipationStats(participationData);
      } catch (error) {
        console.error("Error fetching voter data:", error);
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

  return (
    <div className='min-h-screen'>
      <div className='mx-auto px-4 pt-8 pb-16 max-w-6xl'>
        {/* Header */}
        <div className='mb-8'>
          <Link 
            href='/proposals' 
            className='inline-flex items-center text-muted-foreground hover:text-foreground transition-colors mb-4'
          >
            <ArrowLeft className='w-4 h-4 mr-2' />
            Back to Proposals
          </Link>
          
          <h1 className='text-4xl font-bold text-foreground mb-4'>Voters</h1>
          <p className='text-lg text-muted-foreground'>
            Community members participating in governance decisions
          </p>
        </div>


        {/* Stats */}
        <div className='grid grid-cols-1 md:grid-cols-4 gap-6 mb-8'>
          <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none'>
            <CardContent className='p-6 text-center'>
              <div className='text-3xl font-bold text-foreground mb-2'>
                {loading ? <Loader2 className="animate-spin mx-auto" size={24} /> : stats.total_voters}
              </div>
              <div className='text-sm text-muted-foreground'>Total Voters</div>
            </CardContent>
          </Card>
          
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
                {loading ? <Loader2 className="animate-spin mx-auto" size={24} /> : `${participationStats.participationRate}%`}
              </div>
              <div className='text-sm text-muted-foreground'>Your Participation</div>
            </CardContent>
          </Card>
        </div>

        {/* Register as Voter */}
        <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none mb-8'>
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
                    ? 'You are registered and can participate in governance decisions'
                    : 'Join the governance community and participate in decision making'
                  }
                </p>
              </div>
              {!isVoterRegistered && (
                <Button 
                  onClick={handleRegisterVoter}
                  disabled={loading}
                  className='bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 dark:from-gray-700 dark:to-gray-800 dark:hover:from-gray-600 dark:hover:to-gray-700 text-white'
                >
                  <UserPlus className='w-4 h-4 mr-2' />
                  Register Now
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Your Participation Stats */}
        {isVoterRegistered && (
          <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none mb-8'>
            <CardHeader>
              <CardTitle className='flex items-center'>
                <TrendingUp className='w-5 h-5 mr-2' />
                Your Participation Stats
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
                <div className='p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg text-center'>
                  <div className='text-2xl font-bold text-foreground'>{participationStats.votedProposals}</div>
                  <div className='text-sm text-muted-foreground'>Votes Cast</div>
                </div>
                <div className='p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg text-center'>
                  <div className='text-2xl font-bold text-foreground'>{participationStats.missedProposals}</div>
                  <div className='text-sm text-muted-foreground'>Missed Votes</div>
                </div>
                <div className='p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg text-center'>
                  <div className='text-2xl font-bold text-foreground'>{participationStats.participationRate}%</div>
                  <div className='text-sm text-muted-foreground'>Participation Rate</div>
                </div>
                <div className='p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg text-center'>
                  <div className='text-2xl font-bold text-foreground'>{participationStats.totalProposals}</div>
                  <div className='text-sm text-muted-foreground'>Total Proposals</div>
                </div>
              </div>
              
              {/* Participation Progress Bar */}
              <div className='mt-6'>
                <div className='flex justify-between text-sm text-muted-foreground mb-2'>
                  <span>Participation Progress</span>
                  <span>{participationStats.votedProposals}/{participationStats.totalProposals}</span>
                </div>
                <div className='w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3'>
                  <div 
                    className='bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-500'
                    style={{ width: `${participationStats.participationRate}%` }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Voters List */}
        <div className='space-y-6'>
          <h2 className='text-2xl font-semibold text-foreground'>Community Voters</h2>
          
          <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none'>
            <CardContent className='p-8 text-center'>
              <Users className='w-16 h-16 text-muted-foreground mx-auto mb-4' />
              <h3 className='text-xl font-semibold text-foreground mb-2'>Voter Directory</h3>
              <p className='text-muted-foreground mb-6'>
                The contract currently has <strong>{stats.total_voters}</strong> registered voters participating in governance.
                Individual voter details are not publicly accessible through the current contract interface.
              </p>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4 max-w-md mx-auto'>
                <div className='p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg'>
                  <div className='text-2xl font-bold text-foreground'>{stats.total_voters}</div>
                  <div className='text-sm text-muted-foreground'>Total Voters</div>
                </div>
                <div className='p-4 bg-white/60 dark:bg-gray-800/60 rounded-lg'>
                  <div className='text-2xl font-bold text-foreground'>{stats.total_proposals}</div>
                  <div className='text-sm text-muted-foreground'>Total Proposals</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
