# Polkadot API Comparison: Old vs New (PAPI)

## Overview

There are **TWO different Polkadot APIs** for JavaScript/TypeScript:

1. **@polkadot/api** (Old/Traditional) - Also called Polkadot.js API
2. **polkadot-api** (New/Modern) - Also called PAPI

---

## 1. @polkadot/api (OLD - Traditional Polkadot.js API)

### Installation:
```bash
npm install @polkadot/api @polkadot/api-contract
```

### Characteristics:
- ❌ **Very Heavy** - ~10MB bundle size
- ❌ **Slow** - Takes 3-5 seconds to initialize
- ❌ **Not Type-Safe** - Uses generic types, easy to make mistakes
- ❌ **Manual Encoding/Decoding** - You handle SCALE codec yourself
- ✅ **Mature** - Been around since 2018
- ✅ **Well Documented** - Lots of examples online

### Example Code (Old API):

```typescript
import { ApiPromise, WsProvider } from '@polkadot/api';
import { ContractPromise } from '@polkadot/api-contract';

// Step 1: Connect to chain
const wsProvider = new WsProvider('wss://rpc.polkadot.io');
const api = await ApiPromise.create({ provider: wsProvider });

// Step 2: Load contract
const contract = new ContractPromise(api, contractAbi, contractAddress);

// Step 3: Query (read) - Manual encoding
const { gasRequired, result, output } = await contract.query.balanceOf(
  callerAddress,
  {
    gasLimit: api.registry.createType('WeightV2', {
      refTime: 1000000000,
      proofSize: 1000000,
    }),
    storageDepositLimit: null,
  },
  ownerAddress // function argument
);

// Step 4: Check result and decode manually
if (result.isOk) {
  const balance = output.toJSON(); // Manual JSON conversion
  console.log('Balance:', balance);
}

// Step 5: Transaction (write) - Manual encoding
const tx = contract.tx.transfer(
  {
    gasLimit: api.registry.createType('WeightV2', {
      refTime: 1000000000,
      proofSize: 1000000,
    }),
    storageDepositLimit: null,
  },
  recipientAddress,
  amount
);

// Step 6: Sign and send
await tx.signAndSend(signer, (result) => {
  if (result.status.isInBlock) {
    console.log('In block');
  }
});
```

### Problems:
- 🔴 You need to manually create `WeightV2` for gas
- 🔴 Manual `result.isOk` checks everywhere
- 🔴 No TypeScript autocomplete for contract methods
- 🔴 Easy to mess up argument types
- 🔴 Need to understand SCALE encoding
- 🔴 Huge bundle size affects page load times

---

## 2. polkadot-api (NEW - PAPI)

### Installation:
```bash
npm install polkadot-api @polkadot-api/sdk-ink
```

### Characteristics:
- ✅ **Lightweight** - ~500KB bundle size (20x smaller!)
- ✅ **Fast** - Instant initialization
- ✅ **Fully Type-Safe** - Auto-generated types from contract metadata
- ✅ **Auto Encoding/Decoding** - SDK handles everything
- ✅ **Modern** - Built for 2024+ standards
- ✅ **Better DX** - Developer experience is amazing
- ⚠️ **Newer** - Less examples online (but growing fast)

### Example Code (New API):

```typescript
import { createClient } from "polkadot-api";
import { getWsProvider } from "polkadot-api/ws-provider";
import { createInkSdk } from "@polkadot-api/sdk-ink";
import { contracts } from "@polkadot-api/descriptors";

// Step 1: Connect to chain (simple!)
const client = createClient(getWsProvider("wss://rpc.polkadot.io"));

// Step 2: Create SDK
const inkSdk = createInkSdk(client);

// Step 3: Get contract instance
const tokenContract = inkSdk.getContract(
  contracts.my_token, // Auto-generated from metadata
  "0x123..." // Contract address
);

// Step 4: Query (read) - SUPER SIMPLE! ✨
const result = await tokenContract.query("balance_of", {
  origin: callerAddress,
  data: { owner: ownerAddress }
});

// Auto type checking and decoding!
if (result.success) {
  const balance = result.value.response; // Already decoded!
  console.log('Balance:', balance); // TypeScript knows the type!
}

// Step 5: Transaction (write) - SUPER SIMPLE! ✨
const txResult = await tokenContract
  .send("transfer", {
    origin: userAddress,
    data: {
      to: recipientAddress,
      value: amount
    }
  })
  .signAndSubmit(signer); // One line signing!

// Auto checks
if (txResult.ok) {
  console.log('Success!', txResult.block);
} else {
  console.log('Error:', txResult.dispatchError);
}
```

### Benefits:
- 🟢 **No manual gas calculation** - SDK handles it
- 🟢 **Auto type checking** - TypeScript knows all contract methods
- 🟢 **Auto encoding/decoding** - No manual work
- 🟢 **Cleaner code** - Less boilerplate
- 🟢 **Better errors** - Clear error messages
- 🟢 **Smaller bundles** - Faster page loads

---

## Side-by-Side Comparison

| Feature | @polkadot/api (OLD) | polkadot-api (NEW/PAPI) |
|---------|---------------------|-------------------------|
| **Bundle Size** | ~10MB | ~500KB |
| **Load Time** | 3-5 seconds | Instant |
| **Type Safety** | ❌ Generic types | ✅ Full type generation |
| **Gas Handling** | ❌ Manual | ✅ Automatic |
| **Encoding/Decoding** | ❌ Manual SCALE | ✅ Automatic |
| **Contract Methods** | ❌ No autocomplete | ✅ Full autocomplete |
| **Error Handling** | ❌ Verbose | ✅ Simple |
| **Code Complexity** | 🔴 High | 🟢 Low |
| **Learning Curve** | 🔴 Steep | 🟢 Gentle |
| **Developer Experience** | 😰 Painful | 😎 Amazing |
| **Production Ready** | ✅ Yes | ✅ Yes |

---

## Real-World Example: Balance Query

### Old API (@polkadot/api):
```typescript
// ~30 lines of code
const api = await ApiPromise.create({ provider });
const contract = new ContractPromise(api, abi, address);

const gasLimit = api.registry.createType('WeightV2', {
  refTime: BigInt(1000000000),
  proofSize: BigInt(1000000),
});

const { result, output } = await contract.query.balanceOf(
  'caller-address',
  { gasLimit, storageDepositLimit: null },
  'owner-address'
);

if (result.isErr) {
  console.error('Error:', result.asErr);
  return;
}

if (result.isOk) {
  if (output?.isOk) {
    const decoded = output.asOk.toJSON();
    const balance = decoded; // Hope it's the right format!
  }
}
```

### New API (polkadot-api):
```typescript
// ~5 lines of code
const client = createClient(getWsProvider(url));
const inkSdk = createInkSdk(client);
const contract = inkSdk.getContract(contracts.token, address);

const result = await contract.query("balance_of", {
  origin: "caller-address",
  data: { owner: "owner-address" }
});

const balance = result.success ? result.value.response : 0;
```

**90% less code! 🎉**

---

## Type Safety Comparison

### Old API (No Types):
```typescript
// ❌ No autocomplete, no type checking
const result = await contract.query.somethingTypo( // Typo? Runtime error!
  caller,
  { gasLimit, storageDepositLimit: null },
  wrongTypeArgument // Wrong type? Runtime error!
);
```

### New API (Full Types):
```typescript
// ✅ Full autocomplete and type checking
const result = await contract.query("balance_of", { // Autocomplete works!
  origin: "address",
  data: {
    owner: "address" // TypeScript validates this!
  }
});

// TypeScript knows the return type!
if (result.success) {
  const balance: bigint = result.value.response; // Correct type!
}
```

---

## Migration Path

### If You're Using Old API:
```typescript
// OLD CODE
import { ApiPromise } from '@polkadot/api';
import { ContractPromise } from '@polkadot/api-contract';

const api = await ApiPromise.create({ provider });
const contract = new ContractPromise(api, abi, address);
```

### Migrate to New API:
```typescript
// NEW CODE (PAPI)
import { createClient } from "polkadot-api";
import { createInkSdk } from "@polkadot-api/sdk-ink";

const client = createClient(provider);
const inkSdk = createInkSdk(client);
const contract = inkSdk.getContract(contracts.my_contract, address);
```

---

## When to Use Which?

### Use OLD API (@polkadot/api) if:
- 🔧 Working on legacy codebase already using it
- 📚 Need specific features not yet in PAPI
- 👴 Team is already expert in old API

### Use NEW API (polkadot-api/PAPI) if:
- ✨ Starting a new project (HIGHLY RECOMMENDED)
- 🚀 Want better performance (smaller bundle)
- 💻 Want better developer experience
- 🎯 Want type safety
- 🏃 Want faster development speed

---

## Your Project Uses PAPI! 🎉

Your `ink-client.tsx` uses the **NEW polkadot-api (PAPI)**:

```typescript
import { createClient } from "polkadot-api"; // ✅ New API
import { createInkSdk } from "@polkadot-api/sdk-ink"; // ✅ New SDK

// Simple and clean!
const client = createClient(getWsProvider(url));
const inkSdk = createInkSdk(client);
const contract = inkSdk.getContract(contracts.v6psp20, address);

// Query with automatic types
const result = await contract.query("balance_of", {
  origin: address,
  data: { owner: Binary.fromHex(ownerHex) }
});

// Transaction with automatic gas handling
const txResult = await contract
  .send("transfer", {
    origin: account.address,
    data: { to, value }
  })
  .signAndSubmit(signer);
```

---

## Summary

### OLD API = 🚗 Manual Car
- You shift gears manually
- Calculate everything yourself
- Lots of work, but you're in control

### NEW API (PAPI) = 🚙 Automatic Car
- Everything is automatic
- Just focus on driving (building)
- Modern, efficient, easy

**Your project uses the NEW API (PAPI), which is the modern, recommended approach! 🎉**

---

## Additional Resources

- **Old API Docs**: https://polkadot.js.org/docs/
- **New API Docs**: https://papi.how
- **PAPI GitHub**: https://github.com/polkadot-api/polkadot-api
- **ink! SDK Docs**: https://papi.how/ink

**Bottom Line**: You're using the **best, most modern** approach! 🚀
