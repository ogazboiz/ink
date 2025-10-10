"use client";

import { useContext, useEffect, useState } from "react";
import { InkClientContext, WalletContext } from "../contexts/types";
import { Coins, User, Pause, Play, Loader2 } from "lucide-react";

export default function TokenInfo() {
  const walletCtx = useContext(WalletContext);
  const inkCtx = useContext(InkClientContext);

  const [tokenInfo, setTokenInfo] = useState({
    totalSupply: "0",
    owner: "",
    isPaused: false,
  });
  const [userBalance, setUserBalance] = useState("0");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchData() {
      if (!walletCtx?.selectedAccount || !inkCtx) return;

      setLoading(true);
      try {
        const info = await inkCtx.fetchTokenInfo(walletCtx.selectedAccount);
        setTokenInfo(info);

        const balance = await inkCtx.fetchBalance(walletCtx.selectedAccount.address);
        setUserBalance(balance);
      } catch (error) {
        console.error("Error fetching token info:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [walletCtx?.selectedAccount, inkCtx]);

  if (!walletCtx?.selectedAccount) {
    return (
      <div className="card">
        <p className="text-center text-[var(--color-text-muted)]">Please connect your wallet to view token information</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="flex items-center gap-2 text-2xl font-bold mb-6">
        <Coins className="text-[var(--color-primary)]" />
        Token Information
      </h2>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--color-primary)]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="stat bg-[var(--color-background)] rounded-lg">
            <div className="stat-title">Your Balance</div>
            <div className="stat-value text-[var(--color-primary)]">{userBalance}</div>
            <div className="text-sm text-[var(--color-text-muted)]">Tokens</div>
          </div>

          <div className="stat bg-[var(--color-background)] rounded-lg">
            <div className="stat-title">Total Supply</div>
            <div className="stat-value text-[var(--color-secondary)]">{tokenInfo.totalSupply}</div>
            <div className="text-sm text-[var(--color-text-muted)]">Tokens</div>
          </div>

          <div className="stat bg-[var(--color-background)] rounded-lg col-span-1 md:col-span-2">
            <div className="stat-title">Contract Owner</div>
            <div className="text-lg font-semibold break-all">
              {tokenInfo.owner || "N/A"}
            </div>
          </div>

          <div className="stat bg-[var(--color-background)] rounded-lg">
            <div className="stat-title">Contract Status</div>
            <div className="flex items-center gap-2 mt-2">
              {tokenInfo.isPaused ? (
                <>
                  <Pause className="text-[var(--color-error)]" size={24} />
                  <span className="stat-value text-[var(--color-error)]">Paused</span>
                </>
              ) : (
                <>
                  <Play className="text-[var(--color-success)]" size={24} />
                  <span className="stat-value text-[var(--color-success)]">Active</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
