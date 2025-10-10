"use client";

import { useContext, useState } from "react";
import { InkClientContext, WalletContext } from "../contexts/types";
import { FaPlus, FaFire } from "react-icons/fa";

export default function MintBurnForm() {
  const walletCtx = useContext(WalletContext);
  const inkCtx = useContext(InkClientContext);

  const [mintAmount, setMintAmount] = useState("");
  const [burnAmount, setBurnAmount] = useState("");
  const [loadingMint, setLoadingMint] = useState(false);
  const [loadingBurn, setLoadingBurn] = useState(false);

  const handleMint = async () => {
    if (!walletCtx?.selectedAccount || !inkCtx || !mintAmount) return;

    setLoadingMint(true);
    try {
      await inkCtx.mint(BigInt(mintAmount), walletCtx.selectedAccount);
      setMintAmount("");
      alert("Mint successful!");
    } catch (error) {
      console.error("Mint error:", error);
      alert("Mint failed. Check console for details.");
    } finally {
      setLoadingMint(false);
    }
  };

  const handleBurn = async () => {
    if (!walletCtx?.selectedAccount || !inkCtx || !burnAmount) return;

    setLoadingBurn(true);
    try {
      await inkCtx.burn(BigInt(burnAmount), walletCtx.selectedAccount);
      setBurnAmount("");
      alert("Burn successful!");
    } catch (error) {
      console.error("Burn error:", error);
      alert("Burn failed. Check console for details.");
    } finally {
      setLoadingBurn(false);
    }
  };

  if (!walletCtx?.selectedAccount) {
    return null;
  }

  return (
    <div className="card bg-base-200 shadow-xl">
      <div className="card-body">
        <h2 className="card-title text-2xl mb-4">
          <FaPlus className="text-success" />
          Mint & Burn Tokens
        </h2>

        {/* Mint Section */}
        <div className="border border-success rounded-lg p-4 mb-4">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <FaPlus className="text-success" />
            Mint Tokens
          </h3>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Amount to Mint</span>
            </label>
            <input
              type="number"
              placeholder="0"
              className="input input-bordered w-full"
              value={mintAmount}
              onChange={(e) => setMintAmount(e.target.value)}
              min="0"
            />
          </div>
          <button
            className="btn btn-success w-full mt-4"
            onClick={handleMint}
            disabled={!mintAmount || loadingMint}
          >
            {loadingMint ? (
              <span className="loading loading-spinner"></span>
            ) : (
              <>
                <FaPlus />
                Mint
              </>
            )}
          </button>
        </div>

        {/* Burn Section */}
        <div className="border border-error rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <FaFire className="text-error" />
            Burn Tokens
          </h3>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Amount to Burn</span>
            </label>
            <input
              type="number"
              placeholder="0"
              className="input input-bordered w-full"
              value={burnAmount}
              onChange={(e) => setBurnAmount(e.target.value)}
              min="0"
            />
          </div>
          <button
            className="btn btn-error w-full mt-4"
            onClick={handleBurn}
            disabled={!burnAmount || loadingBurn}
          >
            {loadingBurn ? (
              <span className="loading loading-spinner"></span>
            ) : (
              <>
                <FaFire />
                Burn
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
