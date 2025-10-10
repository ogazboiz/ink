"use client";

import Navbar from "../components/Navbar";
import TokenInfo from "../components/TokenInfo";
import TransferForm from "../components/TransferForm";
import ApproveForm from "../components/ApproveForm";
import MintBurnForm from "../components/MintBurnForm";
import AdminPanel from "../components/AdminPanel";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">ERC20 Token DApp</h1>
          <p className="text-[var(--color-text-muted)]">Interact with your ink! smart contract on Polkadot</p>
        </div>

        <div className="grid grid-cols-1 gap-6 mb-8">
          <TokenInfo />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <TransferForm />
          <ApproveForm />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MintBurnForm />
          <AdminPanel />
        </div>
      </div>
    </div>
  );
}
