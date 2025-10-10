"use client";

import { useContext, useState } from "react";
import { WalletContext } from "../contexts/types";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { Wallet, ChevronDown, X } from "lucide-react";
import { cn } from "../utils/cn";

export default function Navbar() {
  const walletCtx = useContext(WalletContext);
  const [showWalletModal, setShowWalletModal] = useState(false);

  if (!walletCtx) return null;

  const { selectedAccount, accounts, switchAccount, disconnect, wallets, connect, isConnecting } = walletCtx;

  const installedWallets = wallets.filter((w) => w.installed);

  return (
    <nav className="bg-[var(--color-surface)] border-b border-[var(--color-border)] shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <div className="text-2xl font-bold text-[var(--color-primary)]">
            ERC20 Token DApp
          </div>

          <div className="flex items-center gap-4">
            {selectedAccount ? (
              <Menu as="div" className="relative">
                <MenuButton className="btn btn-primary">
                  <Wallet size={18} />
                  {selectedAccount.name || `${selectedAccount.address.slice(0, 6)}...${selectedAccount.address.slice(-4)}`}
                  <ChevronDown size={16} />
                </MenuButton>

                <MenuItems className="absolute right-0 mt-2 w-56 origin-top-right rounded-lg bg-[var(--color-surface)] shadow-xl border border-[var(--color-border)] focus:outline-none z-50">
                  <div className="p-2">
                    <div className="px-3 py-2 text-sm text-[var(--color-text-muted)]">
                      Switch Account
                    </div>
                    {accounts.map((account) => (
                      <MenuItem key={account.address}>
                        {({ focus }) => (
                          <button
                            className={cn(
                              "group flex w-full items-center rounded-md px-3 py-2 text-sm transition-colors",
                              focus && "bg-[var(--color-surface-hover)]",
                              selectedAccount.address === account.address && "text-[var(--color-primary)] font-semibold"
                            )}
                            onClick={() => switchAccount(account)}
                          >
                            {account.name || `${account.address.slice(0, 10)}...${account.address.slice(-4)}`}
                          </button>
                        )}
                      </MenuItem>
                    ))}
                    <div className="border-t border-[var(--color-border)] my-2"></div>
                    <MenuItem>
                      {({ focus }) => (
                        <button
                          className={cn(
                            "group flex w-full items-center rounded-md px-3 py-2 text-sm text-[var(--color-error)] transition-colors",
                            focus && "bg-[var(--color-error)] bg-opacity-10"
                          )}
                          onClick={disconnect}
                        >
                          Disconnect
                        </button>
                      )}
                    </MenuItem>
                  </div>
                </MenuItems>
              </Menu>
            ) : (
              <button
                className="btn btn-primary"
                onClick={() => setShowWalletModal(true)}
              >
                <Wallet size={18} />
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </div>

      {showWalletModal && (
        <div className="modal-backdrop" onClick={() => setShowWalletModal(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Connect Wallet</h2>
              <button
                className="p-2 hover:bg-[var(--color-surface-hover)] rounded-lg transition-colors"
                onClick={() => setShowWalletModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            {installedWallets.length > 0 ? (
              <div className="space-y-2">
                {installedWallets.map((wallet) => (
                  <button
                    key={wallet.extensionName}
                    className="btn btn-outline w-full justify-start"
                    onClick={() => {
                      connect(wallet);
                      setShowWalletModal(false);
                    }}
                    disabled={!!isConnecting}
                  >
                    {wallet.logo && (
                      <img
                        src={wallet.logo.src}
                        alt={wallet.logo.alt}
                        className="w-6 h-6"
                      />
                    )}
                    {wallet.title}
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-[var(--color-text-muted)] mb-4">No wallets found</p>
                <p className="text-sm text-[var(--color-text-muted)]">
                  Please install a compatible wallet extension like Talisman, Subwallet, or Polkadot.js
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
