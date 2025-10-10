# Polkadot API (PAPI) and ink! Smart Contract Integration Reference

## Table of Contents
1. [Introduction to Polkadot API](#introduction-to-polkadot-api)
2. [Installation and Setup](#installation-and-setup)
3. [Chain Connection](#chain-connection)
4. [Wallet Integration](#wallet-integration)
5. [Chain Interaction](#chain-interaction)
6. [ink! Smart Contract Integration](#ink-smart-contract-integration)
7. [Smart Contract Deployment](#smart-contract-deployment)
8. [Calling Smart Contract Functions](#calling-smart-contract-functions)
9. [Dry-Running Transactions](#dry-running-transactions)
10. [Complete Code Examples](#complete-code-examples)

---

## Introduction to Polkadot API

Polkadot API (PAPI) is a TypeScript library for interacting with Substrate-based chains and smart contracts deployed on them. It provides primitives for connecting to chains, managing wallets, and executing transactions.

### Key Features
- Type-safe interactions with Substrate chains
- Smart contract (ink!) integration
- Wallet connection support
- Query and transaction execution
- Event listening capabilities

---

## Installation and Setup

### Install Polkadot API
```bash
npm i polkadot-api
```

### Install Wallet Connection Library
```bash
npm install @talismn/connect-wallets
```

### Install ink! Support
ink! support is automatically available through `polkadot-api/ink` when you install `polkadot-api`.

---

## Chain Connection

### Basic Chain Connection
```typescript
import { createClient } from "polkadot-api";
import { getWsProvider } from "polkadot-api/ws-provider/node";

const client = createClient(
  getWsProvider("wss://testnet-passet-hub.polkadot.io")
);
```

### Connection Methods
- **JSON-RPC Provider**: Standard connection method
- **WebSocket Provider**: Real-time connection for events and subscriptions

---

## Wallet Integration

### Supported Wallets
1. Polkadot JS Signer
2. Talisman Wallet
3. Subwallet
4. Nova Wallet (mobile)

### Wallet Connection Implementation
```typescript
import { getWallets, Wallet } from "@talismn/connect-wallets";

// Get all installed wallets
const installedWallets = getWallets().filter(({ installed }) => installed);

// Connect to a specific wallet
const connect = async (wallet: Wallet) => {
  try {
    await wallet.enable("DAPP_NAME");
    const accounts = await wallet.getAccounts();

    if (accounts) {
      setAccountsList(accounts);
    }
    setAccount(accounts[0]);
    setWallet(wallet);
  } catch {
    setAccount(null);
  }
}

// Account structure
interface WalletAccount {
  address: string;
  name: string;
  source: string;
  type: string;
}

// Disconnect wallet
const disconnect = () => {
  if (wallet) {
    setActiveWallet(null);
    setAccounts([]);
    setAccount(undefined);
  }
}
```

---

## Chain Interaction

### Add Chain Metadata
Use the PAPI CLI to add a chain and generate metadata:

```bash
npx papi add -w wss://testnet-passet-hub.polkadot.io passet
```

This generates type definitions in `node_modules/@polkadot-api/descriptors`.

### Create Typed API Client
```typescript
import { passet } from "@polkadot-api/descriptors";

const typedApi = client.getTypedApi(passet);
```

### Available API Methods
```typescript
// Constants
typedApi.constants.<pallet_name>.<constant>

// Runtime APIs
typedApi.apis.<api>.<function>

// Transactions
typedApi.tx.<pallet>.<extrinsic>
```

---

## ink! Smart Contract Integration

### Add Contract Type Definitions
```bash
npx papi ink add "../path_to_contract.metadata"
```

Accepts `.contract` or `.json` metadata files. Generated types are stored in a `.papi` folder at the project root.

### Create ink! Client
```typescript
import { getInkClient } from "polkadot-api/ink";
import { contracts } from "@polkadot-api/descriptors";

const client = createClient(getWsProvider("wss://testnet-passet-hub.polkadot.io"));
const inkClient = getInkClient(contracts.psp_coin);
```

---

## Smart Contract Deployment

### Deploy a New Contract
```typescript
import { Binary, Enum } from "polkadot-api";
import { convertSS58toHex } from "polkadot-api/utils";

const deployNewToken = async (account: WalletAccount) => {
  // Load contract bytecode
  const pspHashResponse = await fetch("../../path_to.polkavm");
  const pspBuffer = await pspHashResponse.arrayBuffer();
  const pspCodeHash = Binary.fromBytes(new Uint8Array(pspBuffer));

  // Get constructor and encode arguments
  const constructor = inkClient.constructor("new_with_supply");
  const constructorArgs = constructor.encode({
    owner: Binary.fromHex(convertSS58toHex(account.address)),
    total_supply: [15653200n, 0n, 0n, 0n],
  });

  // Call ReviveApi to deploy
  const response = await typedApi.apis.ReviveApi.instantiate(
    account.address,
    0n, // endowment
    undefined, // gas limit (optional)
    undefined, // storage deposit limit
    Enum("Existing", pspCodeHash), // code hash
    constructorArgs, // encoded constructor args
    undefined, // salt (optional)
  );

  if (response.result.success) {
    const contractAddress = response.result.value.addr;
    const responseMsg = constructor.decode(response.result.value.result);
    console.log("Deployed response:", responseMsg);
    return contractAddress;
  } else {
    console.error("Error deploying contract:", response);
    throw new Error("Deployment failed");
  }
};
```

---

## Calling Smart Contract Functions

### Read-Only Queries
```typescript
import { Binary } from "polkadot-api";

const CONTRACT_ADDRESS = "0xC139114BB0199171a12b39ba4a0A818eF637F840";

// Query total supply
const supplyMessage = inkClient.message("PSP22::total_supply");
const response = await typedApi.apis.ReviveApi.call(
  selectedAccount.address,
  Binary.fromHex(CONTRACT_ADDRESS),
  0n, // transferred value
  undefined, // gas limit
  undefined, // storage deposit limit
  supplyMessage.encode()
);

if (response.result.success) {
  const supply = supplyMessage.decode(response.result.value.data);
  console.log("Total supply:", supply);
}
```

### Write Transactions
```typescript
// Transfer tokens
const transferMessage = inkClient.message("PSP22::transfer");
const encodedMessage = transferMessage.encode({
  to: Binary.fromHex(recipientAddress),
  value: [amount, 0n, 0n, 0n],
  _data: Binary.fromText(""),
});

// Create and sign transaction
const tx = typedApi.tx.Contracts.call({
  dest: Binary.fromHex(CONTRACT_ADDRESS),
  value: 0n,
  gas_limit: undefined,
  storage_deposit_limit: undefined,
  data: encodedMessage,
});

await tx.signAndSubmit(account);
```

---

## Dry-Running Transactions

Dry-running allows you to simulate a transaction without executing it on-chain. This helps estimate gas costs and verify transaction success.

```typescript
const transferMessage = inkClient.message("PSP22::transfer");
const response = await typedApi.apis.ReviveApi.call(
  "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY", // any address works for queries
  Binary.fromHex("0xC139114BB0199171a12b39ba4a0A818eF637F840"), // contract address
  0n, // transferred value
  undefined, // gas limit (optional)
  undefined, // storage deposit limit (optional)
  transferMessage.encode({
    to: Binary.fromHex(recipientAddress),
    value: [amount, 0n, 0n, 0n],
    _data: Binary.fromText(""),
  })
);

if (response.result.success) {
  console.log("Transfer would succeed:", response);
  console.log("Gas required:", response.gas_required);
  console.log("Storage deposit:", response.storage_deposit);
} else {
  console.error("Transfer would fail:", response);
}
```

---

## Complete Code Examples

### Full Setup Example
```typescript
import { createClient } from "polkadot-api";
import { getWsProvider } from "polkadot-api/ws-provider/node";
import { getInkClient } from "polkadot-api/ink";
import { getWallets } from "@talismn/connect-wallets";
import { passet, contracts } from "@polkadot-api/descriptors";
import { Binary } from "polkadot-api";

// Initialize client
const client = createClient(
  getWsProvider("wss://testnet-passet-hub.polkadot.io")
);
const typedApi = client.getTypedApi(passet);
const inkClient = getInkClient(contracts.psp_coin);

// Wallet connection
const installedWallets = getWallets().filter(({ installed }) => installed);
const wallet = installedWallets[0];
await wallet.enable("My DApp");
const accounts = await wallet.getAccounts();
const selectedAccount = accounts[0];
```

### Complete Contract Interaction Example
```typescript
const CONTRACT_ADDRESS = "0xC139114BB0199171a12b39ba4a0A818eF637F840";

// Query balance
const balanceOf = inkClient.message("PSP22::balance_of");
const balanceResponse = await typedApi.apis.ReviveApi.call(
  selectedAccount.address,
  Binary.fromHex(CONTRACT_ADDRESS),
  0n,
  undefined,
  undefined,
  balanceOf.encode({ owner: Binary.fromHex(selectedAccount.address) })
);

if (balanceResponse.result.success) {
  const balance = balanceOf.decode(balanceResponse.result.value.data);
  console.log("Balance:", balance);
}

// Transfer tokens
const transfer = inkClient.message("PSP22::transfer");
const transferTx = typedApi.tx.Contracts.call({
  dest: Binary.fromHex(CONTRACT_ADDRESS),
  value: 0n,
  gas_limit: undefined,
  storage_deposit_limit: undefined,
  data: transfer.encode({
    to: Binary.fromHex(recipientAddress),
    value: [1000n, 0n, 0n, 0n],
    _data: Binary.fromText(""),
  }),
});

await transferTx.signAndSubmit(selectedAccount);
```

---

## Common Patterns and Best Practices

### 1. Address Conversion
```typescript
import { convertSS58toHex } from "polkadot-api/utils";

// Convert SS58 address to hex
const hexAddress = convertSS58toHex(ss58Address);
const binaryAddress = Binary.fromHex(hexAddress);
```

### 2. Amount Handling (U128/U256)
```typescript
// ink! often uses U128 or U256 for amounts
// Represented as arrays of 4 bigints
const amount = [1000n, 0n, 0n, 0n]; // represents 1000
```

### 3. Error Handling
```typescript
if (response.result.success) {
  // Handle success
  const data = message.decode(response.result.value.data);
} else {
  // Handle error
  console.error("Transaction failed:", response.result.error);
}
```

### 4. Gas Estimation
```typescript
// Dry-run before actual transaction
const dryRun = await typedApi.apis.ReviveApi.call(/* ... */);
const gasRequired = dryRun.gas_required;

// Use estimated gas in actual transaction
const tx = typedApi.tx.Contracts.call({
  // ...
  gas_limit: gasRequired * 110n / 100n, // Add 10% buffer
});
```

---

## Troubleshooting

### Common Issues

1. **Wallet Connection Fails**
   - Ensure wallet extension is installed
   - Check that `enable()` is called with correct DApp name
   - Verify wallet is unlocked

2. **Transaction Reverts**
   - Always dry-run first to check for errors
   - Verify sufficient balance for gas and storage
   - Check contract function signatures match

3. **Type Errors**
   - Regenerate metadata: `npx papi ink add path/to/contract.json`
   - Ensure contract ABI matches deployed version
   - Check Binary encoding for addresses

4. **Gas Estimation Issues**
   - Use `undefined` for gas_limit in queries
   - Add buffer (10-20%) to estimated gas for transactions
   - Check storage deposit requirements

---

## Resources

- [Polkadot API Documentation](https://papi.how/)
- [ink! Documentation](https://use.ink/)
- [Substrate Documentation](https://docs.substrate.io/)
- [Talisman Connect Wallets](https://github.com/TalismanSociety/talisman-connect)

---

## Summary

This reference covers the complete workflow for integrating Polkadot API with ink! smart contracts:

1. **Setup**: Install dependencies and add chain metadata
2. **Connection**: Connect to chain and wallet
3. **Contract Setup**: Generate contract type definitions
4. **Interaction**: Query and execute contract functions
5. **Deployment**: Deploy new contract instances
6. **Testing**: Dry-run transactions before execution

By following these patterns, you can build robust frontends for ink! smart contracts on Polkadot and Substrate-based chains.
