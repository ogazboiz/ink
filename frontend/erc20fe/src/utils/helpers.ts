import { WalletAccount } from "@talismn/connect-wallets";
import { decodeAddress, keccak256AsU8a } from "@polkadot/util-crypto";
import { u8aToHex } from "@polkadot/util";
import {  connectInjectedExtension } from "@polkadot-api/pjs-signer";
// getPolkadotSignerFromPjs,
export function convertSS58toHex(ss58Address: string): string {
  const pubKey = decodeAddress(ss58Address);

  const pubKeyDigest = keccak256AsU8a(pubKey);
  const hexAddress = pubKeyDigest.slice(-20);

  return u8aToHex(hexAddress);
}

export function decodeU128(value: bigint[] | bigint): bigint {
  if (typeof value === "bigint") return value;
  if (!Array.isArray(value)) throw new Error("Unexpected type");

  return value[0] + (value[1] << 64n) + (value[2] << 128n) + (value[3] << 192n);
}

export async function getPolkadotSigner(account: WalletAccount) {
  if (!account.wallet) return null;

  const signers = await connectInjectedExtension(
    account.wallet.extensionName || "polkadot-js"
  );

  const signer = signers
    .getAccounts()
    .find(({ address }) => address === account.address);

  return signer?.polkadotSigner;
}

export function formatBalance(balance: string, decimals: number = 0): string {
  if (!balance) return "0";

  const balanceNum = BigInt(balance);
  if (decimals === 0) return balanceNum.toString();

  const divisor = BigInt(10 ** decimals);
  const integerPart = balanceNum / divisor;
  const fractionalPart = balanceNum % divisor;

  return integerPart + "." + fractionalPart.toString().padStart(decimals, '0');
}

export function parseBalance(amount: string, decimals: number = 0): bigint {
  if (!amount) return 0n;

  if (decimals === 0) return BigInt(amount);

  const parts = amount.split(".");
  const integerPart = parts[0] || "0";
  const fractionalPart = parts[1] || "";
  const paddedFractional = fractionalPart.padEnd(decimals, "0").slice(0, decimals);

  return BigInt(integerPart) * BigInt(10 ** decimals) + BigInt(paddedFractional);
}
