"use client";

import { useContext, useState } from "react";
import { InkClientContext, WalletContext } from "../contexts/types";
import { Binary } from "polkadot-api";
import { convertSS58toHex } from "../utils/helpers";
import { FaCheck, FaArrowUp, FaArrowDown, FaSearch } from "react-icons/fa";

export default function ApproveForm() {
  const walletCtx = useContext(WalletContext);
  const inkCtx = useContext(InkClientContext);

  const [spender, setSpender] = useState("");
  const [approveAmount, setApproveAmount] = useState("");
  const [increaseAmount, setIncreaseAmount] = useState("");
  const [decreaseAmount, setDecreaseAmount] = useState("");
  const [checkOwner, setCheckOwner] = useState("");
  const [checkSpender, setCheckSpender] = useState("");
  const [allowance, setAllowance] = useState<string | null>(null);

  const [loadingApprove, setLoadingApprove] = useState(false);
  const [loadingIncrease, setLoadingIncrease] = useState(false);
  const [loadingDecrease, setLoadingDecrease] = useState(false);
  const [loadingCheck, setLoadingCheck] = useState(false);

  const handleApprove = async () => {
    if (!walletCtx?.selectedAccount || !inkCtx || !spender || !approveAmount) return;

    setLoadingApprove(true);
    try {
      const spenderHex = spender.startsWith("0x") ? spender : convertSS58toHex(spender);
      await inkCtx.approve(Binary.fromHex(spenderHex), BigInt(approveAmount), walletCtx.selectedAccount);
      setSpender("");
      setApproveAmount("");
      alert("Approval successful!");
    } catch (error) {
      console.error("Approve error:", error);
      alert("Approval failed. Check console for details.");
    } finally {
      setLoadingApprove(false);
    }
  };

  const handleIncrease = async () => {
    if (!walletCtx?.selectedAccount || !inkCtx || !spender || !increaseAmount) return;

    setLoadingIncrease(true);
    try {
      const spenderHex = spender.startsWith("0x") ? spender : convertSS58toHex(spender);
      await inkCtx.increaseAllowance(Binary.fromHex(spenderHex), BigInt(increaseAmount), walletCtx.selectedAccount);
      setIncreaseAmount("");
      alert("Allowance increased!");
    } catch (error) {
      console.error("Increase allowance error:", error);
      alert("Increase failed. Check console for details.");
    } finally {
      setLoadingIncrease(false);
    }
  };

  const handleDecrease = async () => {
    if (!walletCtx?.selectedAccount || !inkCtx || !spender || !decreaseAmount) return;

    setLoadingDecrease(true);
    try {
      const spenderHex = spender.startsWith("0x") ? spender : convertSS58toHex(spender);
      await inkCtx.decreaseAllowance(Binary.fromHex(spenderHex), BigInt(decreaseAmount), walletCtx.selectedAccount);
      setDecreaseAmount("");
      alert("Allowance decreased!");
    } catch (error) {
      console.error("Decrease allowance error:", error);
      alert("Decrease failed. Check console for details.");
    } finally {
      setLoadingDecrease(false);
    }
  };

  const handleCheckAllowance = async () => {
    if (!inkCtx || !checkOwner || !checkSpender) return;

    setLoadingCheck(true);
    try {
      const result = await inkCtx.fetchAllowance(checkOwner, checkSpender);
      setAllowance(result);
    } catch (error) {
      console.error("Check allowance error:", error);
      setAllowance("Error");
    } finally {
      setLoadingCheck(false);
    }
  };

  if (!walletCtx?.selectedAccount) {
    return null;
  }

  return (
    <div className="card bg-base-200 shadow-xl">
      <div className="card-body">
        <h2 className="card-title text-2xl mb-4">
          <FaCheck className="text-primary" />
          Approve & Allowance
        </h2>

        {/* Approve Section */}
        <div className="border border-primary rounded-lg p-4 mb-4">
          <h3 className="text-lg font-semibold mb-3">Set Allowance</h3>
          <div className="form-control mb-3">
            <label className="label">
              <span className="label-text">Spender Address</span>
            </label>
            <input
              type="text"
              placeholder="0x... or 5..."
              className="input input-bordered w-full"
              value={spender}
              onChange={(e) => setSpender(e.target.value)}
            />
          </div>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Approval Amount</span>
            </label>
            <input
              type="number"
              placeholder="0"
              className="input input-bordered w-full"
              value={approveAmount}
              onChange={(e) => setApproveAmount(e.target.value)}
              min="0"
            />
          </div>
          <button
            className="btn btn-primary w-full mt-4"
            onClick={handleApprove}
            disabled={!spender || !approveAmount || loadingApprove}
          >
            {loadingApprove ? <span className="loading loading-spinner"></span> : <><FaCheck /> Approve</>}
          </button>
        </div>

        {/* Increase/Decrease Section */}
        {spender && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="border border-success rounded-lg p-4">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <FaArrowUp className="text-success" />
                Increase Allowance
              </h3>
              <input
                type="number"
                placeholder="Amount"
                className="input input-bordered input-sm w-full mb-2"
                value={increaseAmount}
                onChange={(e) => setIncreaseAmount(e.target.value)}
                min="0"
              />
              <button
                className="btn btn-success btn-sm w-full"
                onClick={handleIncrease}
                disabled={!increaseAmount || loadingIncrease}
              >
                {loadingIncrease ? <span className="loading loading-spinner loading-xs"></span> : "Increase"}
              </button>
            </div>

            <div className="border border-warning rounded-lg p-4">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <FaArrowDown className="text-warning" />
                Decrease Allowance
              </h3>
              <input
                type="number"
                placeholder="Amount"
                className="input input-bordered input-sm w-full mb-2"
                value={decreaseAmount}
                onChange={(e) => setDecreaseAmount(e.target.value)}
                min="0"
              />
              <button
                className="btn btn-warning btn-sm w-full"
                onClick={handleDecrease}
                disabled={!decreaseAmount || loadingDecrease}
              >
                {loadingDecrease ? <span className="loading loading-spinner loading-xs"></span> : "Decrease"}
              </button>
            </div>
          </div>
        )}

        {/* Check Allowance Section */}
        <div className="border border-info rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <FaSearch className="text-info" />
            Check Allowance
          </h3>
          <div className="form-control mb-3">
            <label className="label">
              <span className="label-text text-sm">Owner Address</span>
            </label>
            <input
              type="text"
              placeholder="0x... or 5..."
              className="input input-bordered input-sm w-full"
              value={checkOwner}
              onChange={(e) => setCheckOwner(e.target.value)}
            />
          </div>
          <div className="form-control mb-3">
            <label className="label">
              <span className="label-text text-sm">Spender Address</span>
            </label>
            <input
              type="text"
              placeholder="0x... or 5..."
              className="input input-bordered input-sm w-full"
              value={checkSpender}
              onChange={(e) => setCheckSpender(e.target.value)}
            />
          </div>
          <button
            className="btn btn-info btn-sm w-full mb-3"
            onClick={handleCheckAllowance}
            disabled={!checkOwner || !checkSpender || loadingCheck}
          >
            {loadingCheck ? <span className="loading loading-spinner loading-xs"></span> : <><FaSearch /> Check</>}
          </button>
          {allowance !== null && (
            <div className="alert alert-info">
              <span>Allowance: <strong>{allowance}</strong> tokens</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
