"use client";

import { useContext, useState } from "react";
import { WalletContext, GovernanceClientContext } from "../contexts/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Vote, FileText, Users, Loader2 } from "lucide-react";

export function ContextExample() {
  // ✅ Using context directly - NO custom hooks!
  const walletCtx = useContext(WalletContext);
  const governanceCtx = useContext(GovernanceClientContext);

  const [proposalTitle, setProposalTitle] = useState("");
  const [proposalDescription, setProposalDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreateProposal = async () => {
    if (!walletCtx?.selectedAccount || !governanceCtx || !proposalTitle || !proposalDescription) return;

    setLoading(true);
    try {
      const formData = {
        title: proposalTitle,
        description: proposalDescription,
        proposal_type: "Other" as const,
        voting_period: "SevenDays" as const,
        quorum_threshold: "Ten" as const,
        execution_delay: "OneDay" as const,
        voting_options: ["Yes", "No"]
      };

      await governanceCtx.createProposal(
        formData,
        walletCtx.selectedAccount
      );

      setProposalTitle("");
      setProposalDescription("");
      alert("Proposal created successfully!");
    } catch (error) {
      console.error("Proposal creation error:", error);
      alert("Proposal creation failed. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (proposalId: number, vote: boolean) => {
    if (!walletCtx?.selectedAccount || !governanceCtx) return;

    try {
      await governanceCtx.vote(
        proposalId,
        vote ? "Yes" : "No",
        walletCtx.selectedAccount
      );
      alert("Vote submitted successfully!");
    } catch (error) {
      console.error("Vote error:", error);
      alert("Vote submission failed. Check console for details.");
    }
  };

  // Guard clause for rendering
  if (!walletCtx?.selectedAccount) {
    return (
      <Card className="bg-white/40 dark:bg-white/5 border-none shadow-none">
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">Please connect your wallet to use governance features</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Wallet Info */}
      <Card className="bg-white/40 dark:bg-white/5 border-none shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="text-primary" />
            Connected Account
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Address:</p>
            <p className="font-mono text-sm break-all">{walletCtx.selectedAccount.address}</p>
            <p className="text-sm text-muted-foreground">Wallet: {walletCtx.activeWallet?.title}</p>
          </div>
        </CardContent>
      </Card>

      {/* Create Proposal */}
      <Card className="bg-white/40 dark:bg-white/5 border-none shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="text-primary" />
            Create Proposal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">Proposal Title</Label>
            <Input
              id="title"
              value={proposalTitle}
              onChange={(e) => setProposalTitle(e.target.value)}
              placeholder="Enter proposal title"
              className="mt-1"
            />
          </div>
          
          <div>
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              value={proposalDescription}
              onChange={(e) => setProposalDescription(e.target.value)}
              placeholder="Enter proposal description"
              className="mt-1 flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <Button
            onClick={handleCreateProposal}
            disabled={!proposalTitle || !proposalDescription || loading}
            className="w-full"
          >
            {loading ? (
              <Loader2 className="animate-spin mr-2" size={18} />
            ) : (
              <FileText className="mr-2" size={18} />
            )}
            Create Proposal
          </Button>
        </CardContent>
      </Card>

      {/* Vote on Proposal */}
      <Card className="bg-white/40 dark:bg-white/5 border-none shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Vote className="text-primary" />
            Vote on Proposal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Example: Vote on proposal #1
          </p>
          
          <div className="flex gap-2">
            <Button
              onClick={() => handleVote(1, true)}
              variant="outline"
              className="flex-1"
            >
              Vote Yes
            </Button>
            <Button
              onClick={() => handleVote(1, false)}
              variant="outline"
              className="flex-1"
            >
              Vote No
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
