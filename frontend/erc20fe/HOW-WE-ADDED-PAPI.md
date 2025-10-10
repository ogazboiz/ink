# How We Added PAPI (Polkadot API) to Your Project

## Step-by-Step: What We Did

---

## Step 1: Install Dependencies

### Command:
```bash
npm install polkadot-api @polkadot-api/sdk-ink @talismn/connect-wallets @polkadot/util @polkadot/util-crypto
```

### What This Installed:
- `polkadot-api` - Core library for connecting to blockchain
- `@polkadot-api/sdk-ink` - ink! smart contract SDK
- `@talismn/connect-wallets` - Wallet connection library
- `@polkadot/util` - Utility functions (address conversion, etc.)
- `@polkadot/util-crypto` - Cryptographic utilities

---

## Step 2: Add Chain Configuration with PAPI CLI

### Command:
```bash
npx papi add -w wss://testnet-passet-hub.polkadot.io passet
```

### What This Did:
1. **Connected** to Passet Hub testnet
2. **Downloaded** chain metadata
3. **Generated** TypeScript types for the chain
4. **Created** `.papi/` folder with generated code

### Files Created:
```
.papi/
├── descriptors/          # Auto-generated types
│   ├── dist/
│   ├── src/
│   └── package.json
└── metadata/
    └── passet.scale      # Chain metadata
```

### What You Can Import:
```typescript
import { passet } from "@polkadot-api/descriptors";

// Now you have typed access to chain APIs:
const typedApi = client.getTypedApi(passet);
typedApi.apis.ReviveApi.call(...)  // ✅ Fully typed!
```

---

## Step 3: Add Contract Types with PAPI CLI

### Command:
```bash
npx papi ink add "../../v6psp20/target/ink/v6psp20.contract"
```

### What This Did:
1. **Read** your compiled contract metadata (v6psp20.contract)
2. **Generated** TypeScript types for your contract
3. **Added** contract to descriptors

### Files Updated:
```
.papi/
├── descriptors/
│   ├── src/
│   │   ├── v6psp20.ts       # NEW: Your contract types
│   │   └── index.ts         # Updated to export v6psp20
│   └── dist/
│       └── index.js         # Compiled types
```

### What You Can Import:
```typescript
import { contracts } from "@polkadot-api/descriptors";

// Now you have typed access to your contract:
const inkSdk = createInkSdk(client);
const tokenContract = inkSdk.getContract(
  contracts.v6psp20,  // ✅ Your contract with full types!
  contractAddress
);

// All methods are typed:
tokenContract.query("balance_of", { ... })  // ✅ Autocomplete works!
tokenContract.send("transfer", { ... })      // ✅ Type checking!
```

---

## Step 4: Create Contexts to Use PAPI

### 4a. Wallet Context (wallet-provider.tsx)

```typescript
import { getWallets } from "@talismn/connect-wallets";

// Uses @talismn/connect-wallets to manage wallet connections
export default function WalletProvider({ children }) {
  const availableWallets = useMemo(() => getWallets(), []);

  const connectWallet = async (wallet) => {
    await wallet.enable("DAPP_NAME");
    const accounts = await wallet.getAccounts();
    setAccount(accounts[0]);
  };

  return (
    <WalletContext.Provider value={{ connect, disconnect, ... }}>
      {children}
    </WalletContext.Provider>
  );
}
```

### 4b. Ink Client Context (ink-client.tsx)

```typescript
import { createClient } from "polkadot-api";
import { getWsProvider } from "polkadot-api/ws-provider";
import { createInkSdk } from "@polkadot-api/sdk-ink";
import { contracts } from "@polkadot-api/descriptors";

export default function InkClientProvider({ children }) {
  // Initialize PAPI client
  const initializeClient = async () => {
    const client = createClient(
      getWsProvider("wss://testnet-passet-hub.polkadot.io")
    );
    return client;
  };

  // Create wrapper functions
  const transfer = async (to, value, account) => {
    const client = await initializeClient();
    const inkSdk = createInkSdk(client);
    const contract = inkSdk.getContract(contracts.v6psp20, ADDRESS);

    const signer = await getPolkadotSigner(account);
    const result = await contract
      .send("transfer", { origin: account.address, data: { to, value } })
      .signAndSubmit(signer);
  };

  return (
    <InkClientContext.Provider value={{ transfer, ... }}>
      {children}
    </InkClientContext.Provider>
  );
}
```

---

## How It All Works Together

### Architecture:

```
┌─────────────────────────────────────────────┐
│  1. PAPI CLI (Setup Phase)                  │
│                                              │
│  npx papi add passet                         │
│  npx papi ink add v6psp20.contract          │
│                                              │
│  Creates: .papi/descriptors/                │
└──────────────────┬──────────────────────────┘
                   │
                   │ Generates types
                   ▼
┌─────────────────────────────────────────────┐
│  2. Generated Types                          │
│                                              │
│  @polkadot-api/descriptors                  │
│  ├── passet (chain types)                   │
│  └── contracts.v6psp20 (contract types)     │
└──────────────────┬──────────────────────────┘
                   │
                   │ Used by
                   ▼
┌─────────────────────────────────────────────┐
│  3. Your Contexts                            │
│                                              │
│  WalletProvider (manages wallets)           │
│  InkClientProvider (calls contract)         │
│  Uses: polkadot-api + @polkadot-api/sdk-ink│
└──────────────────┬──────────────────────────┘
                   │
                   │ Provides data
                   ▼
┌─────────────────────────────────────────────┐
│  4. Your Components                          │
│                                              │
│  const walletCtx = useContext(WalletContext)│
│  const inkCtx = useContext(InkClientContext)│
│                                              │
│  await inkCtx.transfer(to, value, account)  │
└─────────────────────────────────────────────┘
```

---

## What Each Package Does

### 1. `polkadot-api`
**Purpose**: Core library for connecting to Polkadot chains

**What it provides:**
```typescript
import { createClient } from "polkadot-api";
import { getWsProvider } from "polkadot-api/ws-provider";
import { Binary } from "polkadot-api";

// Create WebSocket connection
const client = createClient(getWsProvider(url));

// Get typed API for chain
const typedApi = client.getTypedApi(passet);

// Binary data handling
const hex = Binary.fromHex("0x1234");
```

### 2. `@polkadot-api/sdk-ink`
**Purpose**: High-level SDK for ink! contracts

**What it provides:**
```typescript
import { createInkSdk } from "@polkadot-api/sdk-ink";

const inkSdk = createInkSdk(client);

// Get contract instance with full types
const contract = inkSdk.getContract(contracts.v6psp20, address);

// Query (read)
const result = await contract.query("balance_of", { origin, data });

// Send (write)
const txResult = await contract
  .send("transfer", { origin, data })
  .signAndSubmit(signer);
```

### 3. `@talismn/connect-wallets`
**Purpose**: Connect to browser wallet extensions

**What it provides:**
```typescript
import { getWallets } from "@talismn/connect-wallets";

// Get all available wallets
const wallets = getWallets();

// Filter installed ones
const installed = wallets.filter(w => w.installed);

// Connect to wallet
await wallet.enable("DAPP_NAME");
const accounts = await wallet.getAccounts();
```

### 4. `@polkadot/util` & `@polkadot/util-crypto`
**Purpose**: Utility functions

**What they provide:**
```typescript
import { u8aToHex } from "@polkadot/util";
import { decodeAddress, keccak256AsU8a } from "@polkadot/util-crypto";

// Convert SS58 address to hex
function convertSS58toHex(address: string): string {
  const pubKey = decodeAddress(address);
  const digest = keccak256AsU8a(pubKey);
  return u8aToHex(digest.slice(-20));
}
```

### 5. `@polkadot-api/pjs-signer`
**Purpose**: Connect wallet signers to PAPI

**What it provides:**
```typescript
import { connectInjectedExtension } from "@polkadot-api/pjs-signer";

// Get signer from wallet extension
const signers = await connectInjectedExtension("polkadot-js");
const signer = signers
  .getAccounts()
  .find(acc => acc.address === userAddress);

// Use with SDK
await contract.send("transfer", {...}).signAndSubmit(signer.polkadotSigner);
```

---

## The Generated `.papi` Folder

### Structure:
```
.papi/
├── descriptors/
│   ├── package.json           # Local package
│   ├── src/
│   │   ├── index.ts           # Main exports
│   │   ├── passet.ts          # Chain types
│   │   └── v6psp20.ts         # Contract types
│   └── dist/                  # Compiled JS
│       └── index.js
└── metadata/
    └── passet.scale           # Raw chain metadata
```

### What Gets Exported:
```typescript
// From @polkadot-api/descriptors
export const passet: ChainDescriptor;
export const contracts: {
  v6psp20: ContractDescriptor<{
    transfer: {
      message: { to: FixedSizeBinary<20>; value: bigint };
      response: Result<void, Error>;
      mutates: true;
    };
    balance_of: {
      message: { owner: FixedSizeBinary<20> };
      response: bigint;
      mutates: false;
    };
    // ... all other methods
  }>;
};
```

---

## Your package.json After Adding PAPI

```json
{
  "dependencies": {
    "@polkadot-api/descriptors": "file:.papi/descriptors",  // ← Local package!
    "@polkadot-api/pjs-signer": "^0.6.15",
    "@polkadot-api/sdk-ink": "^0.5.1",
    "@polkadot/util": "^13.5.6",
    "@polkadot/util-crypto": "^13.5.6",
    "@talismn/connect-wallets": "^1.2.8",
    "polkadot-api": "^1.19.2",
    // ... other deps
  }
}
```

Notice: `@polkadot-api/descriptors` points to `.papi/descriptors` (local folder, not npm!)

---

## Summary: The 4 Commands We Ran

```bash
# 1. Install packages
npm install polkadot-api @polkadot-api/sdk-ink @talismn/connect-wallets @polkadot/util @polkadot/util-crypto

# 2. Add chain
npx papi add -w wss://testnet-passet-hub.polkadot.io passet

# 3. Add contract
npx papi ink add "../../v6psp20/target/ink/v6psp20.contract"

# 4. Install signer
npm install @polkadot-api/pjs-signer
```

Then we wrote:
- ✅ Contexts (wallet-provider.tsx, ink-client.tsx)
- ✅ Utils (helpers.ts)
- ✅ Components (TransferForm, TokenInfo, etc.)

**That's it! Now your DApp can interact with the blockchain!** 🚀
