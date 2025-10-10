'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Plus, 
  X, 
  Send
} from 'lucide-react';
import { useState, useContext } from 'react';
import { toast } from 'sonner';
import { WalletContext, GovernanceClientContext } from '@/contexts/types';
import { 
  CreateProposalForm,
  ProposalType,
  VotingPeriod,
  QuorumThreshold,
  ExecutionDelay,
  PROPOSAL_TYPE_LABELS,
  VOTING_PERIOD_LABELS,
  QUORUM_LABELS,
  EXECUTION_DELAY_LABELS
} from '@/lib/governance-types';

export function CreateProposal() {
  const walletCtx = useContext(WalletContext);
  const governanceCtx = useContext(GovernanceClientContext);

  const [formData, setFormData] = useState<CreateProposalForm>({
    title: '',
    description: '',
    proposal_type: 'Other',
    voting_period: 'SevenDays',
    quorum_threshold: 'Ten',
    execution_delay: 'OneDay',
    voting_options: ['Yes', 'No']
  });

  const [newOption, setNewOption] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: keyof CreateProposalForm, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddOption = () => {
    if (newOption.trim() && !formData.voting_options.includes(newOption.trim())) {
      setFormData(prev => ({
        ...prev,
        voting_options: [...prev.voting_options, newOption.trim()]
      }));
      setNewOption('');
    }
  };

  const handleRemoveOption = (index: number) => {
    if (formData.voting_options.length > 1) {
      setFormData(prev => ({
        ...prev,
        voting_options: prev.voting_options.filter((_, i) => i !== index)
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!walletCtx?.selectedAccount || !governanceCtx) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!formData.title.trim() || !formData.description.trim() || formData.voting_options.length < 2) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    const toaster = toast.loading('Creating proposal...');

    try {
      await governanceCtx.createProposal(formData, walletCtx.selectedAccount);
      toast.dismiss(toaster);
      toast.success('Proposal created successfully!');
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        proposal_type: 'Other',
        voting_period: 'SevenDays',
        quorum_threshold: 'Ten',
        execution_delay: 'OneDay',
        voting_options: ['Yes', 'No']
      });
      setNewOption('');
    } catch (e: any) {
      console.error(e, e.message);
      toast.dismiss(toaster);
      toast.error('Failed to create proposal');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = formData.title.trim() && 
                     formData.description.trim() && 
                     formData.voting_options.length >= 2;

  // For the create page, always show the form
  return (
    <form onSubmit={handleSubmit} className='space-y-8'>
          {/* Basic Information */}
          <div className='space-y-6'>
            <div>
              <Label htmlFor='title' className='text-foreground font-medium'>Proposal Title *</Label>
              <Input
                id='title'
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder='Enter a clear, concise title'
                className='mt-2 bg-white/20 dark:bg-white/5 border-white/20 dark:border-white/10 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20'
                required
              />
            </div>

            <div>
              <Label htmlFor='description' className='text-foreground font-medium'>Description *</Label>
              <textarea
                id='description'
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className='mt-2 flex min-h-[120px] w-full rounded-md border border-white/20 dark:border-white/10 bg-white/20 dark:bg-white/5 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50'
                placeholder='Provide detailed description, background, and expected outcomes'
                required
              />
            </div>

            <div>
              <Label htmlFor='proposal_type' className='text-foreground font-medium'>Proposal Type *</Label>
              <Select
                value={formData.proposal_type}
                onValueChange={(value) => handleInputChange('proposal_type', value as ProposalType)}
              >
                <SelectTrigger className='mt-2 bg-white/20 dark:bg-white/5 border-white/20 dark:border-white/10 text-foreground focus:border-primary focus:ring-primary/20'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className='bg-white/90 dark:bg-gray-800 border-white/20 dark:border-white/10'>
                  {Object.entries(PROPOSAL_TYPE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value} className='text-foreground focus:bg-primary/10'>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Governance Parameters */}
          <div className='space-y-6'>
            <h3 className='text-lg font-semibold text-foreground'>Governance Parameters</h3>
            
            <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
              <div>
                <Label htmlFor='voting_period' className='text-foreground font-medium'>Voting Period *</Label>
                <Select
                  value={formData.voting_period}
                  onValueChange={(value) => handleInputChange('voting_period', value as VotingPeriod)}
                >
                  <SelectTrigger className='mt-2 bg-white/20 dark:bg-white/5 border-white/20 dark:border-white/10 text-foreground focus:border-primary focus:ring-primary/20'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className='bg-white/90 dark:bg-gray-800 border-white/20 dark:border-white/10'>
                    {Object.entries(VOTING_PERIOD_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value} className='text-foreground focus:bg-primary/10'>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor='quorum_threshold' className='text-foreground font-medium'>Quorum Threshold *</Label>
                <Select
                  value={formData.quorum_threshold}
                  onValueChange={(value) => handleInputChange('quorum_threshold', value as QuorumThreshold)}
                >
                  <SelectTrigger className='mt-2 bg-white/20 dark:bg-white/5 border-white/20 dark:border-white/10 text-foreground focus:border-primary focus:ring-primary/20'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className='bg-white/90 dark:bg-gray-800 border-white/20 dark:border-white/10'>
                    {Object.entries(QUORUM_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value} className='text-foreground focus:bg-primary/10'>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor='execution_delay' className='text-foreground font-medium'>Execution Delay *</Label>
                <Select
                  value={formData.execution_delay}
                  onValueChange={(value) => handleInputChange('execution_delay', value as ExecutionDelay)}
                >
                  <SelectTrigger className='mt-2 bg-white/20 dark:bg-white/5 border-white/20 dark:border-white/10 text-foreground focus:border-primary focus:ring-primary/20'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className='bg-white/90 dark:bg-gray-800 border-white/20 dark:border-white/10'>
                    {Object.entries(EXECUTION_DELAY_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value} className='text-foreground focus:bg-primary/10'>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Voting Options */}
          <div className='space-y-6'>
            <div>
              <h3 className='text-lg font-semibold text-foreground'>Voting Options *</h3>
              <p className='text-sm text-muted-foreground mt-1'>
                Define the choices voters can select from. You need at least 2 options.
              </p>
            </div>
            
            <div className='space-y-4'>
              {formData.voting_options.map((option, index) => (
                <div key={index} className='flex items-center space-x-3'>
                  <Input
                    value={option}
                    onChange={(e) => {
                      const newOptions = [...formData.voting_options];
                      newOptions[index] = e.target.value;
                      setFormData(prev => ({ ...prev, voting_options: newOptions }));
                    }}
                    placeholder={`Option ${index + 1}`}
                    className='flex-1 bg-white/20 dark:bg-white/5 border-white/20 dark:border-white/10 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20'
                  />
                  {formData.voting_options.length > 2 && (
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={() => handleRemoveOption(index)}
                      className='text-muted-foreground hover:text-foreground'
                    >
                      <X className='w-4 h-4' />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            <div className='flex items-center space-x-3'>
              <Input
                value={newOption}
                onChange={(e) => setNewOption(e.target.value)}
                placeholder='Add new voting option'
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddOption())}
                className='flex-1 bg-white/20 dark:bg-white/5 border-white/20 dark:border-white/10 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20'
              />
              <Button
                type='button'
                onClick={handleAddOption}
                disabled={!newOption.trim()}
                variant='outline'
                className='border-white/20 dark:border-white/10 text-foreground hover:bg-white/10'
              >
                <Plus className='w-4 h-4' />
              </Button>
            </div>
          </div>

          {/* Preview */}
          <div className='space-y-6'>
            <h3 className='text-lg font-semibold text-foreground'>Preview</h3>
            <div className='p-6 bg-white/20 dark:bg-white/5 rounded-lg border border-white/10'>
              <h4 className='font-semibold mb-3 text-foreground'>{formData.title || 'Proposal Title'}</h4>
              <p className='text-sm text-muted-foreground mb-4 leading-relaxed'>
                {formData.description || 'Proposal description will appear here...'}
              </p>
              <div className='flex flex-wrap gap-3'>
                <span className='inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary'>
                  {PROPOSAL_TYPE_LABELS[formData.proposal_type]}
                </span>
                <span className='inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/20 dark:bg-white/10 text-foreground'>
                  Voting: {VOTING_PERIOD_LABELS[formData.voting_period]}
                </span>
                <span className='inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/20 dark:bg-white/10 text-foreground'>
                  Quorum: {QUORUM_LABELS[formData.quorum_threshold]}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className='flex items-center justify-end space-x-4 pt-6 border-t border-white/10'>
            <Button
              type='button'
              variant='outline'
              onClick={() => window.history.back()}
              disabled={isSubmitting}
              className='border-white/20 dark:border-white/10 text-foreground hover:bg-white/10'
            >
              Cancel
            </Button>
            <Button
              type='submit'
              disabled={!isFormValid || isSubmitting}
              className='bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 dark:from-gray-700 dark:to-gray-800 dark:hover:from-gray-600 dark:hover:to-gray-700 text-white'
            >
              {isSubmitting ? (
                <>
                  <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2' />
                  Creating...
                </>
              ) : (
                <>
                  <Send className='w-4 h-4 mr-2' />
                  Create Proposal
                </>
              )}
            </Button>
          </div>
    </form>
  );
}
