"use client";

import { useContext, useEffect, useState } from "react";
import { WalletContext, GovernanceClientContext } from "@/contexts/types";
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Vote, Users, FileText, ArrowRight, TrendingUp, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  // ✅ Using context directly - NO custom hooks!
  const walletCtx = useContext(WalletContext);
  const governanceCtx = useContext(GovernanceClientContext);

  const [stats, setStats] = useState({
    total_proposals: 0,
    total_voters: 0,
    active_proposals: 0
  });
  const [loading, setLoading] = useState(false);

  // Fetch real data from contract
  useEffect(() => {
    async function fetchData() {
      if (!walletCtx?.selectedAccount || !governanceCtx) return;

      setLoading(true);
      try {
        const statsData = await governanceCtx.fetchContractStats(walletCtx.selectedAccount);
        setStats(statsData);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [walletCtx?.selectedAccount, governanceCtx]);

  return (
    <div className='min-h-screen'>
      {/* Hero Section */}
      <div className='relative overflow-hidden'>
        <div className='mx-auto px-4 pt-16 pb-24'>
          <div className='text-center max-w-4xl mx-auto'>
            <div className='flex items-center justify-center mb-6'>
              <div className='flex items-center justify-center w-20 h-20 bg-primary/10 rounded-3xl'>
                <Vote className='w-10 h-10 text-primary' />
              </div>
            </div>
            
            <h1 className='text-5xl md:text-6xl font-bold text-foreground mb-6'>
              DAO Governance
            </h1>
            
            <p className='text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed'>
              Shape the future through decentralized decision making. 
              Create proposals, vote on governance, and build together.
            </p>

            <div className='flex flex-col sm:flex-row gap-4 justify-center mb-12'>
              <Link href='/proposals'>
                <Button size='lg' className='bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 dark:from-gray-700 dark:to-gray-800 dark:hover:from-gray-600 dark:hover:to-gray-700 text-white px-8 py-4 text-lg'>
                  <Vote className='w-5 h-5 mr-2' />
                  View Proposals
                  <ArrowRight className='w-5 h-5 ml-2' />
                </Button>
              </Link>
              
              <Link href='/create'>
                <Button size='lg' variant='outline' className='px-8 py-4 text-lg'>
                  <FileText className='w-5 h-5 mr-2' />
                  Create Proposal
                </Button>
              </Link>
            </div>

          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className='mx-auto px-4 -mt-12 mb-16'>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto'>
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
                  stats.total_proposals > 0 ? Math.min(Math.round((stats.active_proposals / stats.total_proposals) * 100), 100) : 0}%
              </div>
              <div className='text-sm text-muted-foreground'>Active Rate</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Features Grid */}
      <div className='mx-auto px-4 pb-16'>
        <div className='max-w-6xl mx-auto'>
          <div className='text-center mb-12'>
            <h2 className='text-3xl font-bold text-foreground mb-4'>
              How Governance Works
            </h2>
            <p className='text-lg text-muted-foreground max-w-2xl mx-auto'>
              Our decentralized governance system empowers the community to make collective decisions
            </p>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
            <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none group hover:bg-white/60 dark:hover:bg-white/10 transition-all duration-300'>
              <CardContent className='p-6 text-center'>
                <div className='flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl mb-4 mx-auto group-hover:bg-primary/20 transition-colors'>
                  <FileText className='w-6 h-6 text-primary' />
                </div>
                <h3 className='text-lg font-semibold mb-2'>Create</h3>
                <p className='text-sm text-muted-foreground'>
                  Submit governance proposals for community consideration
                </p>
              </CardContent>
            </Card>

            <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none group hover:bg-white/60 dark:hover:bg-white/10 transition-all duration-300'>
              <CardContent className='p-6 text-center'>
                <div className='flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl mb-4 mx-auto group-hover:bg-primary/20 transition-colors'>
                  <Vote className='w-6 h-6 text-primary' />
                </div>
                <h3 className='text-lg font-semibold mb-2'>Vote</h3>
                <p className='text-sm text-muted-foreground'>
                  Participate in voting on active governance proposals
                </p>
              </CardContent>
            </Card>

            <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none group hover:bg-white/60 dark:hover:bg-white/10 transition-all duration-300'>
              <CardContent className='p-6 text-center'>
                <div className='flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl mb-4 mx-auto group-hover:bg-primary/20 transition-colors'>
                  <Users className='w-6 h-6 text-primary' />
                </div>
                <h3 className='text-lg font-semibold mb-2'>Decide</h3>
                <p className='text-sm text-muted-foreground'>
                  Community reaches consensus through transparent voting
                </p>
              </CardContent>
            </Card>

            <Card className='bg-white/40 dark:bg-white/5 border-none shadow-none group hover:bg-white/60 dark:hover:bg-white/10 transition-all duration-300'>
              <CardContent className='p-6 text-center'>
                <div className='flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl mb-4 mx-auto group-hover:bg-primary/20 transition-colors'>
                  <TrendingUp className='w-6 h-6 text-primary' />
                </div>
                <h3 className='text-lg font-semibold mb-2'>Execute</h3>
                <p className='text-sm text-muted-foreground'>
                  Approved proposals are automatically executed
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

    </div>
  );
}
