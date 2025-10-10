"use client";

import { useContext, useState } from "react";
import { InkClientContext, WalletContext } from "../contexts/types";
import { Binary } from "polkadot-api";
import { convertSS58toHex } from "../utils/helpers";
import { FaShieldAlt, FaPause, FaPlay, FaBan, FaCheckCircle, FaSearch } from "react-icons/fa";

export default function AdminPanel() {
  const walletCtx = useContext(WalletContext);
  const inkCtx = useContext(InkClientContext);

  const [blacklistAddress, setBlacklistAddress] = useState("");
  const [removeAddress, setRemoveAddress] = useState("");
  const [checkAddress, setCheckAddress] = useState("");
  const [isBlacklisted, setIsBlacklisted] = useState<boolean | null>(null);

  const [loadingPause, setLoadingPause] = useState(false);
  const [loadingUnpause, setLoadingUnpause] = useState(false);
  const [loadingBlacklist, setLoadingBlacklist] = useState(false);
  const [loadingRemove, setLoadingRemove] = useState(false);
  const [loadingCheck, setLoadingCheck] = useState(false);

  const handlePause = async () => {
    if (!walletCtx?.selectedAccount || !inkCtx) return;

    setLoadingPause(true);
    try {
      await inkCtx.pause(walletCtx.selectedAccount);
      alert("Contract paused successfully!");
    } catch (error) {
      console.error("Pause error:", error);
      alert("Pause failed. Check console for details.");
    } finally {
      setLoadingPause(false);
    }
  };

  const handleUnpause = async () => {
    if (!walletCtx?.selectedAccount || !inkCtx) return;

    setLoadingUnpause(true);
    try {
      await inkCtx.unpause(walletCtx.selectedAccount);
      alert("Contract unpaused successfully!");
    } catch (error) {
      console.error("Unpause error:", error);
      alert("Unpause failed. Check console for details.");
    } finally {
      setLoadingUnpause(false);
    }
  };

  const handleBlacklist = async () => {
    if (!walletCtx?.selectedAccount || !inkCtx || !blacklistAddress) return;

    setLoadingBlacklist(true);
    try {
      const addressHex = blacklistAddress.startsWith("0x")
        ? blacklistAddress
        : convertSS58toHex(blacklistAddress);
      await inkCtx.blacklistAddress(Binary.fromHex(addressHex), walletCtx.selectedAccount);
      setBlacklistAddress("");
      alert("Address blacklisted successfully!");
    } catch (error) {
      console.error("Blacklist error:", error);
      alert("Blacklist failed. Check console for details.");
    } finally {
      setLoadingBlacklist(false);
    }
  };

  const handleRemoveFromBlacklist = async () => {
    if (!walletCtx?.selectedAccount || !inkCtx || !removeAddress) return;

    setLoadingRemove(true);
    try {
      const addressHex = removeAddress.startsWith("0x")
        ? removeAddress
        : convertSS58toHex(removeAddress);
      await inkCtx.removeFromBlacklist(Binary.fromHex(addressHex), walletCtx.selectedAccount);
      setRemoveAddress("");
      alert("Address removed from blacklist!");
    } catch (error) {
      console.error("Remove from blacklist error:", error);
      alert("Remove failed. Check console for details.");
    } finally {
      setLoadingRemove(false);
    }
  };

  const handleCheckBlacklist = async () => {
    if (!inkCtx || !checkAddress) return;

    setLoadingCheck(true);
    try {
      const result = await inkCtx.isBlacklisted(checkAddress);
      setIsBlacklisted(result);
    } catch (error) {
      console.error("Check blacklist error:", error);
      setIsBlacklisted(null);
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
          <FaShieldAlt className="text-error" />
          Admin Panel (Owner Only)
        </h2>

        <div className="alert alert-warning mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>These functions are only available to the contract owner</span>
        </div>

        {/* Pause/Unpause Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <button
            className="btn btn-error"
            onClick={handlePause}
            disabled={loadingPause}
          >
            {loadingPause ? (
              <span className="loading loading-spinner"></span>
            ) : (
              <>
                <FaPause />
                Pause Contract
              </>
            )}
          </button>

          <button
            className="btn btn-success"
            onClick={handleUnpause}
            disabled={loadingUnpause}
          >
            {loadingUnpause ? (
              <span className="loading loading-spinner"></span>
            ) : (
              <>
                <FaPlay />
                Unpause Contract
              </>
            )}
          </button>
        </div>

        {/* Blacklist Section */}
        <div className="border border-error rounded-lg p-4 mb-4">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <FaBan className="text-error" />
            Blacklist Address
          </h3>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Address to Blacklist</span>
            </label>
            <input
              type="text"
              placeholder="0x... or 5..."
              className="input input-bordered w-full"
              value={blacklistAddress}
              onChange={(e) => setBlacklistAddress(e.target.value)}
            />
          </div>
          <button
            className="btn btn-error w-full mt-4"
            onClick={handleBlacklist}
            disabled={!blacklistAddress || loadingBlacklist}
          >
            {loadingBlacklist ? (
              <span className="loading loading-spinner"></span>
            ) : (
              <>
                <FaBan />
                Blacklist
              </>
            )}
          </button>
        </div>

        {/* Remove from Blacklist Section */}
        <div className="border border-success rounded-lg p-4 mb-4">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <FaCheckCircle className="text-success" />
            Remove from Blacklist
          </h3>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Address to Remove</span>
            </label>
            <input
              type="text"
              placeholder="0x... or 5..."
              className="input input-bordered w-full"
              value={removeAddress}
              onChange={(e) => setRemoveAddress(e.target.value)}
            />
          </div>
          <button
            className="btn btn-success w-full mt-4"
            onClick={handleRemoveFromBlacklist}
            disabled={!removeAddress || loadingRemove}
          >
            {loadingRemove ? (
              <span className="loading loading-spinner"></span>
            ) : (
              <>
                <FaCheckCircle />
                Remove from Blacklist
              </>
            )}
          </button>
        </div>

        {/* Check Blacklist Status */}
        <div className="border border-info rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <FaSearch className="text-info" />
            Check Blacklist Status
          </h3>
          <div className="form-control">
            <label className="label">
              <span className="label-text">Address to Check</span>
            </label>
            <input
              type="text"
              placeholder="0x... or 5..."
              className="input input-bordered w-full"
              value={checkAddress}
              onChange={(e) => setCheckAddress(e.target.value)}
            />
          </div>
          <button
            className="btn btn-info w-full mt-4 mb-3"
            onClick={handleCheckBlacklist}
            disabled={!checkAddress || loadingCheck}
          >
            {loadingCheck ? (
              <span className="loading loading-spinner"></span>
            ) : (
              <>
                <FaSearch />
                Check Status
              </>
            )}
          </button>
          {isBlacklisted !== null && (
            <div className={`alert ${isBlacklisted ? "alert-error" : "alert-success"}`}>
              <span>
                {isBlacklisted ? (
                  <><FaBan /> Address is blacklisted</>
                ) : (
                  <><FaCheckCircle /> Address is not blacklisted</>
                )}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
