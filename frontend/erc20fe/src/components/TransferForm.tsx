"use client";

import { useContext, useState } from "react";
import { InkClientContext, WalletContext } from "../contexts/types";
import { Binary } from "polkadot-api";
import { convertSS58toHex } from "../utils/helpers";
import { Send, Loader2 } from "lucide-react";

export default function TransferForm() {
  const walletCtx = useContext(WalletContext);
  const inkCtx = useContext(InkClientContext);

  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTransfer = async () => {
    if (!walletCtx?.selectedAccount || !inkCtx || !recipient || !amount) return;

    setLoading(true);
    try {
      const recipientHex = recipient.startsWith("0x")
        ? recipient
        : convertSS58toHex(recipient);

      await inkCtx.transfer(
        Binary.fromHex(recipientHex),
        BigInt(amount),
        walletCtx.selectedAccount
      );

      setRecipient("");
      setAmount("");
      alert("Transfer successful!");
    } catch (error) {
      console.error("Transfer error:", error);
      alert("Transfer failed. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  if (!walletCtx?.selectedAccount) {
    return null;
  }

  return (
    <div className="card">
      <h2 className="flex items-center gap-2 text-2xl font-bold mb-6">
        <Send className="text-[var(--color-primary)]" />
        Transfer Tokens
      </h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Recipient Address
          </label>
          <input
            type="text"
            placeholder="0x... or 5..."
            className="input"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Amount
          </label>
          <input
            type="number"
            placeholder="0"
            className="input"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0"
          />
        </div>

        <button
          className="btn btn-primary w-full mt-6"
          onClick={handleTransfer}
          disabled={!recipient || !amount || loading}
        >
          {loading ? (
            <Loader2 className="animate-spin" size={18} />
          ) : (
            <>
              <Send size={18} />
              Transfer
            </>
          )}
        </button>
      </div>
    </div>
  );
}
