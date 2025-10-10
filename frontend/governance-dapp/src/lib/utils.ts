import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { WalletAccount } from "@talismn/connect-wallets";
import { decodeAddress, keccak256AsU8a } from "@polkadot/util-crypto";
import { u8aToHex } from "@polkadot/util";
import { connectInjectedExtension } from "@polkadot-api/pjs-signer";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const shortenAddress = (address?: string): string => {
  if (!address) {
    return '';
  }
  const length = address.length;

  return `${address.substring(0, 4)}...${address.substring(length - 4, length)}`;
};

export function convertSS58toHex(ss58Address: string): string {
  const pubKey = decodeAddress(ss58Address);
  const pubKeyDigest = keccak256AsU8a(pubKey);
  const hexAddress = pubKeyDigest.slice(-20);
  return u8aToHex(hexAddress);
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
