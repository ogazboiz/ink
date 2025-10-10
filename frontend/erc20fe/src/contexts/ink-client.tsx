"use client";

import { contracts } from "@polkadot-api/descriptors";
import { Binary, createClient, type PolkadotClient } from "polkadot-api";
import { getWsProvider } from "polkadot-api/ws-provider";
import { useCallback, useMemo, useState } from "react";
import { InkClientContext } from "./types";
import type { WalletAccount } from "@talismn/connect-wallets";
import { convertSS58toHex, getPolkadotSigner } from "../utils/helpers";
import { createInkSdk } from "@polkadot-api/sdk-ink";

type Props = {
  children: React.ReactNode;
};

// Your deployed contract address
const CONTRACT_ADDRESS = "0x648e5b365634b64F0e255cB6585DF75CBd8f8B73";

export default function InkClientProvider({ children }: Props) {
  const [client, setClient] = useState<PolkadotClient | null>(null);

  const initializeClient = useCallback(async () => {
    const client = createClient(
      getWsProvider("wss://testnet-passet-hub.polkadot.io")
    );

    setClient(client);
    return client;
  }, []);

  // Fetch token info (total supply, owner, paused status)
  const fetchTokenInfo = useCallback(
    async (account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const [totalSupplyResult, ownerResult, isPausedResult] = await Promise.all([
        tokenContract.query("total_supply", { origin: account.address }),
        tokenContract.query("owner", { origin: account.address }),
        tokenContract.query("is_paused", { origin: account.address }),
      ]);

      return {
        totalSupply: totalSupplyResult.success
          ? totalSupplyResult.value.response.toString()
          : "0",
        owner: ownerResult.success
          ? ownerResult.value.response.toString()
          : "",
        isPaused: isPausedResult.success
          ? (isPausedResult.value.response as boolean)
          : false,
      };
    },
    [client, initializeClient]
  );

  // Fetch balance of an account
  const fetchBalance = useCallback(
    async (owner: string) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const ownerHex = owner.startsWith("0x") ? owner : convertSS58toHex(owner);

      const result = await tokenContract.query("balance_of", {
        origin: "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY",
        data: { owner: Binary.fromHex(ownerHex) },
      });

      if (result.success) {
        return result.value.response.toString();
      }
      return "0";
    },
    [client, initializeClient]
  );

  // Fetch allowance
  const fetchAllowance = useCallback(
    async (owner: string, spender: string) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const ownerHex = owner.startsWith("0x") ? owner : convertSS58toHex(owner);
      const spenderHex = spender.startsWith("0x") ? spender : convertSS58toHex(spender);

      const result = await tokenContract.query("allowance", {
        origin: "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY",
        data: {
          owner: Binary.fromHex(ownerHex),
          spender: Binary.fromHex(spenderHex),
        },
      });

      if (result.success) {
        return result.value.response.toString();
      }
      return "0";
    },
    [client, initializeClient]
  );

  // Check if address is blacklisted
  const isBlacklisted = useCallback(
    async (account: string) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const accountHex = account.startsWith("0x") ? account : convertSS58toHex(account);

      const result = await tokenContract.query("is_blacklisted", {
        origin: "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY",
        data: { account: Binary.fromHex(accountHex) },
      });

      if (result.success) {
        return result.value.response as boolean;
      }
      return false;
    },
    [client, initializeClient]
  );

  // Transfer tokens
  const transfer = useCallback(
    async (to: Binary, value: bigint, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        const result = await tokenContract
          .send("transfer", {
            origin: account.address,
            data: { to, value },
          })
          .signAndSubmit(signer);

        if (result.ok) {
          console.log("Transfer successful:", result);
        } else {
          console.error("Transfer failed:", result);
          throw new Error("Transfer failed");
        }
      }
    },
    [client, initializeClient]
  );

  // Approve spender
  const approve = useCallback(
    async (spender: Binary, value: bigint, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        const result = await tokenContract
          .send("approve", {
            origin: account.address,
            data: { spender, value },
          })
          .signAndSubmit(signer);

        if (result.ok) {
          console.log("Approve successful:", result);
        } else {
          console.error("Approve failed:", result);
          throw new Error("Approve failed");
        }
      }
    },
    [client, initializeClient]
  );

  // Transfer from
  const transferFrom = useCallback(
    async (from: Binary, to: Binary, value: bigint, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        const result = await tokenContract
          .send("transfer_from", {
            origin: account.address,
            data: { from, to, value },
          })
          .signAndSubmit(signer);

        if (result.ok) {
          console.log("Transfer from successful:", result);
        } else {
          console.error("Transfer from failed:", result);
          throw new Error("Transfer from failed");
        }
      }
    },
    [client, initializeClient]
  );

  // Mint tokens
  const mint = useCallback(
    async (value: bigint, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        const result = await tokenContract
          .send("mint", {
            origin: account.address,
            data: { value },
          })
          .signAndSubmit(signer);

        if (result.ok) {
          console.log("Mint successful:", result);
        } else {
          console.error("Mint failed:", result);
          throw new Error("Mint failed");
        }
      }
    },
    [client, initializeClient]
  );

  // Burn tokens
  const burn = useCallback(
    async (value: bigint, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        const result = await tokenContract
          .send("burn", {
            origin: account.address,
            data: { value },
          })
          .signAndSubmit(signer);

        if (result.ok) {
          console.log("Burn successful:", result);
        } else {
          console.error("Burn failed:", result);
          throw new Error("Burn failed");
        }
      }
    },
    [client, initializeClient]
  );

  // Increase allowance
  const increaseAllowance = useCallback(
    async (spender: Binary, delta: bigint, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        const result = await tokenContract
          .send("increase_allowance", {
            origin: account.address,
            data: { spender, delta_value: delta },
          })
          .signAndSubmit(signer);

        if (result.ok) {
          console.log("Increase allowance successful:", result);
        } else {
          console.error("Increase allowance failed:", result);
          throw new Error("Increase allowance failed");
        }
      }
    },
    [client, initializeClient]
  );

  // Decrease allowance
  const decreaseAllowance = useCallback(
    async (spender: Binary, delta: bigint, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        const result = await tokenContract
          .send("decrease_allowance", {
            origin: account.address,
            data: { spender, delta_value: delta },
          })
          .signAndSubmit(signer);

        if (result.ok) {
          console.log("Decrease allowance successful:", result);
        } else {
          console.error("Decrease allowance failed:", result);
          throw new Error("Decrease allowance failed");
        }
      }
    },
    [client, initializeClient]
  );

  // Pause contract
  const pause = useCallback(
    async (account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        const result = await tokenContract
          .send("pause", {
            origin: account.address,
          })
          .signAndSubmit(signer);

        if (result.ok) {
          console.log("Pause successful:", result);
        } else {
          console.error("Pause failed:", result);
          throw new Error("Pause failed");
        }
      }
    },
    [client, initializeClient]
  );

  // Unpause contract
  const unpause = useCallback(
    async (account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        const result = await tokenContract
          .send("unpause", {
            origin: account.address,
          })
          .signAndSubmit(signer);

        if (result.ok) {
          console.log("Unpause successful:", result);
        } else {
          console.error("Unpause failed:", result);
          throw new Error("Unpause failed");
        }
      }
    },
    [client, initializeClient]
  );

  // Blacklist address
  const blacklistAddress = useCallback(
    async (address: Binary, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        const result = await tokenContract
          .send("blacklist_address", {
            origin: account.address,
            data: { account: address },
          })
          .signAndSubmit(signer);

        if (result.ok) {
          console.log("Blacklist successful:", result);
        } else {
          console.error("Blacklist failed:", result);
          throw new Error("Blacklist failed");
        }
      }
    },
    [client, initializeClient]
  );

  // Remove from blacklist
  const removeFromBlacklist = useCallback(
    async (address: Binary, account: WalletAccount) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        const result = await tokenContract
          .send("remove_from_blacklist", {
            origin: account.address,
            data: { account: address },
          })
          .signAndSubmit(signer);

        if (result.ok) {
          console.log("Remove from blacklist successful:", result);
        } else {
          console.error("Remove from blacklist failed:", result);
          throw new Error("Remove from blacklist failed");
        }
      }
    },
    [client, initializeClient]
  );

  // Batch transfer
  const batchTransfer = useCallback(
    async (
      recipients: Array<{ to: Binary; value: bigint }>,
      account: WalletAccount
    ) => {
      const cl = client ?? (await initializeClient());
      const inkSdk = createInkSdk(cl);
      const tokenContract = inkSdk.getContract(contracts.v6psp20, CONTRACT_ADDRESS);

      const signer = await getPolkadotSigner(account);
      if (signer) {
        const recipientsTuples = recipients.map(({ to, value }) => [to, value] as [any, bigint]);
        const result = await tokenContract
          .send("batch_transfer", {
            origin: account.address,
            data: { recipients: recipientsTuples as any },
          })
          .signAndSubmit(signer);

        if (result.ok) {
          console.log("Batch transfer successful:", result);
        } else {
          console.error("Batch transfer failed:", result);
          throw new Error("Batch transfer failed");
        }
      }
    },
    [client, initializeClient]
  );

  const ctxValue = useMemo(() => {
    return {
      client,
      fetchTokenInfo,
      fetchBalance,
      fetchAllowance,
      isBlacklisted,
      transfer,
      approve,
      transferFrom,
      mint,
      burn,
      increaseAllowance,
      decreaseAllowance,
      pause,
      unpause,
      blacklistAddress,
      removeFromBlacklist,
      batchTransfer,
    };
  }, [
    client,
    fetchTokenInfo,
    fetchBalance,
    fetchAllowance,
    isBlacklisted,
    transfer,
    approve,
    transferFrom,
    mint,
    burn,
    increaseAllowance,
    decreaseAllowance,
    pause,
    unpause,
    blacklistAddress,
    removeFromBlacklist,
    batchTransfer,
  ]);

  return (
    <InkClientContext.Provider value={ctxValue}>
      {children}
    </InkClientContext.Provider>
  );
}
