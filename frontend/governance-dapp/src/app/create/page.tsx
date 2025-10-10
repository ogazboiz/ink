import { CreateProposal } from '@/components/create-proposal';
import { BalanceInsufficientAlert } from '@/components/shared/balance-insufficient-alert';
import { NonMappedAccountAlert } from '@/components/shared/non-mapped-account-alert';
import { ArrowLeft, FileText, Clock, Users } from 'lucide-react';
import Link from 'next/link';

export default function CreateProposalPage() {
  return (
    <div className='min-h-screen'>
      <div className='mx-auto px-4 pt-8 pb-16 max-w-4xl'>
        {/* Header */}
        <div className='mb-8'>
          <Link 
            href='/proposals' 
            className='inline-flex items-center text-muted-foreground hover:text-foreground transition-colors mb-4'
          >
            <ArrowLeft className='w-4 h-4 mr-2' />
            Back to Proposals
          </Link>
          
          <h1 className='text-4xl font-bold text-foreground mb-4'>Create Proposal</h1>
          <p className='text-lg text-muted-foreground'>
            Submit a new governance proposal for community consideration
          </p>
        </div>

        <BalanceInsufficientAlert />
        <NonMappedAccountAlert />

        {/* Proposal Guidelines */}
        <div className='mb-8 p-6 bg-white/20 dark:bg-white/5 rounded-lg border border-white/10'>
          <h3 className='text-lg font-semibold mb-4 flex items-center'>
            <FileText className='w-5 h-5 mr-2' />
            Proposal Guidelines
          </h3>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
            <div className='space-y-2'>
              <div className='flex items-center space-x-2'>
                <FileText className='w-4 h-4 text-primary' />
                <span className='font-medium'>Clear Title</span>
              </div>
              <p className='text-sm text-muted-foreground'>
                Use a descriptive title that clearly states the proposal's purpose
              </p>
            </div>
            
            <div className='space-y-2'>
              <div className='flex items-center space-x-2'>
                <Clock className='w-4 h-4 text-primary' />
                <span className='font-medium'>Detailed Description</span>
              </div>
              <p className='text-sm text-muted-foreground'>
                Provide background, rationale, and expected outcomes
              </p>
            </div>
            
            <div className='space-y-2'>
              <div className='flex items-center space-x-2'>
                <Users className='w-4 h-4 text-primary' />
                <span className='font-medium'>Community Focus</span>
              </div>
              <p className='text-sm text-muted-foreground'>
                Ensure the proposal benefits the broader community
              </p>
            </div>
          </div>
        </div>

        {/* Create Proposal Form */}
        <CreateProposal />
      </div>
    </div>
  );
}
