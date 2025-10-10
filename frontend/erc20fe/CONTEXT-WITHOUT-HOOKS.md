# Using Context WITHOUT Custom Hooks - Your Project

## Overview

Your project uses **React Context API directly with `useContext`** instead of custom hooks. This is a **valid and simple approach**!

---

## How It Works in Your Project

### Step 1: Context is Created (types.ts)

```typescript
// src/contexts/types.ts
import { createContext } from "react";

export type WalletContextType = {
  wallets: Wallet[];
  selectedAccount?: WalletAccount;
  connect: (wallet: Wallet) => Promise<void>;
  disconnect: () => void;
  // ... more properties
};

export type InkClientContextType = {
  client: PolkadotClient | null;
  transfer: (to: Binary, value: bigint, account: WalletAccount) => Promise<void>;
  fetchBalance: (owner: string) => Promise<string>;
  // ... more functions
};

// Create the contexts
export const WalletContext = createContext<WalletContextType | null>(null);
export const InkClientContext = createContext<InkClientContextType | null>(null);
```

### Step 2: Providers Wrap the App (layout.tsx)

```typescript
// src/app/layout.tsx
import WalletProvider from "../contexts/wallet-provider";
import InkClientProvider from "../contexts/ink-client";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>           {/* Provides wallet data */}
          <InkClientProvider>      {/* Provides contract functions */}
            {children}             {/* All components can access both contexts */}
          </InkClientProvider>
        </WalletProvider>
      </body>
    </html>
  );
}
```

### Step 3: Components Use `useContext` Directly (TransferForm.tsx)

```typescript
// src/components/TransferForm.tsx
import { useContext, useState } from "react";
import { InkClientContext, WalletContext } from "../contexts/types";

export default function TransferForm() {
  // ✅ Direct useContext - NO custom hooks!
  const walletCtx = useContext(WalletContext);
  const inkCtx = useContext(InkClientContext);

  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");

  const handleTransfer = async () => {
    // Use context values directly
    if (!walletCtx?.selectedAccount || !inkCtx) return;

    // Call context function
    await inkCtx.transfer(
      Binary.fromHex(recipient),
      BigInt(amount),
      walletCtx.selectedAccount  // From wallet context
    );
  };

  return (
    <div>
      <input value={recipient} onChange={(e) => setRecipient(e.target.value)} />
      <input value={amount} onChange={(e) => setAmount(e.target.value)} />
      <button onClick={handleTransfer}>Transfer</button>
    </div>
  );
}
```

---

## Your Components Using Context

### 1. TransferForm.tsx

```typescript
export default function TransferForm() {
  // Line 10-11: Get contexts directly
  const walletCtx = useContext(WalletContext);
  const inkCtx = useContext(InkClientContext);

  // Line 18: Check if user is connected
  if (!walletCtx?.selectedAccount || !inkCtx || !recipient || !amount) return;

  // Line 26: Use context function
  await inkCtx.transfer(
    Binary.fromHex(recipientHex),
    BigInt(amount),
    walletCtx.selectedAccount  // ← From wallet context
  );
}
```

### 2. TokenInfo.tsx

```typescript
export default function TokenInfo() {
  // Get both contexts
  const walletCtx = useContext(WalletContext);
  const inkCtx = useContext(InkClientContext);

  useEffect(() => {
    async function fetchData() {
      if (!walletCtx?.selectedAccount || !inkCtx) return;

      // Use context functions
      const info = await inkCtx.fetchTokenInfo(walletCtx.selectedAccount);
      const balance = await inkCtx.fetchBalance(walletCtx.selectedAccount.address);

      setTokenInfo(info);
      setUserBalance(balance);
    }

    fetchData();
  }, [walletCtx?.selectedAccount, inkCtx]);
}
```

### 3. MintBurnForm.tsx

```typescript
export default function MintBurnForm() {
  const walletCtx = useContext(WalletContext);
  const inkCtx = useContext(InkClientContext);

  const handleMint = async () => {
    if (!walletCtx?.selectedAccount || !inkCtx) return;

    // Call mint function from context
    await inkCtx.mint(BigInt(mintAmount), walletCtx.selectedAccount);
  };

  const handleBurn = async () => {
    if (!walletCtx?.selectedAccount || !inkCtx) return;

    // Call burn function from context
    await inkCtx.burn(BigInt(burnAmount), walletCtx.selectedAccount);
  };
}
```

### 4. AdminPanel.tsx

```typescript
export default function AdminPanel() {
  const walletCtx = useContext(WalletContext);
  const inkCtx = useContext(InkClientContext);

  const handlePause = async () => {
    if (!walletCtx?.selectedAccount || !inkCtx) return;
    await inkCtx.pause(walletCtx.selectedAccount);
  };

  const handleBlacklist = async () => {
    if (!walletCtx?.selectedAccount || !inkCtx) return;
    await inkCtx.blacklistAddress(Binary.fromHex(address), walletCtx.selectedAccount);
  };
}
```

---

## Alternative: Using Custom Hooks

Some projects create custom hooks to avoid repeating `useContext` everywhere:

### With Custom Hook (Optional - Not your approach):

```typescript
// src/hooks/useWallet.ts (YOU DON'T HAVE THIS)
import { useContext } from "react";
import { WalletContext } from "../contexts/types";

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return context;
}

// src/hooks/useInkClient.ts (YOU DON'T HAVE THIS)
export function useInkClient() {
  const context = useContext(InkClientContext);
  if (!context) {
    throw new Error("useInkClient must be used within InkClientProvider");
  }
  return context;
}

// Then in components:
import { useWallet } from "../hooks/useWallet";
import { useInkClient } from "../hooks/useInkClient";

export default function TransferForm() {
  const { selectedAccount } = useWallet();        // Cleaner
  const { transfer } = useInkClient();            // Cleaner

  // ... rest of code
}
```

### Your Approach (Current - Direct useContext):

```typescript
// src/components/TransferForm.tsx
import { useContext } from "react";
import { WalletContext, InkClientContext } from "../contexts/types";

export default function TransferForm() {
  const walletCtx = useContext(WalletContext);     // Direct
  const inkCtx = useContext(InkClientContext);     // Direct

  // ... rest of code
}
```

---

## Comparison

| Aspect | Your Approach (Direct) | Custom Hooks Approach |
|--------|----------------------|---------------------|
| **Code** | `useContext(WalletContext)` | `useWallet()` |
| **Lines of Code** | Less (no extra files) | More (need hook files) |
| **Error Handling** | Manual null checks (`?.`) | Automatic throw errors |
| **Type Safety** | Need `?` or `!` | Cleaner types |
| **Simplicity** | ✅ Simple, direct | More abstraction |
| **Best for** | Small/medium apps | Large apps |

---

## Why Your Approach Works

### ✅ Advantages:
1. **Simple** - No extra abstraction layers
2. **Direct** - You see exactly what you're using
3. **Flexible** - Easy to handle null cases with `?.`
4. **Less Code** - No extra hook files needed
5. **Clear** - Easy to understand for beginners

### ⚠️ Considerations:
1. Need to check `walletCtx?.` and `inkCtx?.` every time
2. TypeScript needs `| null` handling
3. Repeated `useContext` imports in every component

---

## Data Flow in Your App

```
┌─────────────────────────────────────────┐
│         layout.tsx (Root)               │
│  <WalletProvider>                       │
│    <InkClientProvider>                  │
│       {children}                        │
│    </InkClientProvider>                 │
│  </WalletProvider>                      │
└─────────────────────────────────────────┘
                 │
                 │ Provides context
                 ▼
┌─────────────────────────────────────────┐
│      Any Component (e.g., TransferForm) │
│                                          │
│  const walletCtx = useContext(          │
│    WalletContext                        │
│  ); ──────────────────────────┐        │
│                                │        │
│  const inkCtx = useContext(    │        │
│    InkClientContext            │        │
│  ); ───────────────────┐       │        │
│                        │       │        │
│  // Use them:          │       │        │
│  walletCtx.selectedAccount ◄───┘        │
│  inkCtx.transfer(...) ◄─────────────────┘
└─────────────────────────────────────────┘
```

---

## Common Pattern in Your Components

Every component follows this pattern:

```typescript
export default function MyComponent() {
  // 1. Get contexts
  const walletCtx = useContext(WalletContext);
  const inkCtx = useContext(InkClientContext);

  // 2. Local state
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState("");

  // 3. Handler function
  const handleAction = async () => {
    // 3a. Guard clause
    if (!walletCtx?.selectedAccount || !inkCtx) return;

    // 3b. Set loading
    setLoading(true);

    try {
      // 3c. Call context function
      await inkCtx.someFunction(
        data,
        walletCtx.selectedAccount
      );

      // 3d. Success
      alert("Success!");
    } catch (error) {
      // 3e. Error handling
      console.error(error);
      alert("Failed!");
    } finally {
      // 3f. Reset loading
      setLoading(false);
    }
  };

  // 4. Guard clause for rendering
  if (!walletCtx?.selectedAccount) {
    return null;
  }

  // 5. Render UI
  return (
    <div>
      <input onChange={(e) => setData(e.target.value)} />
      <button onClick={handleAction} disabled={loading}>
        {loading ? "Loading..." : "Submit"}
      </button>
    </div>
  );
}
```

---

## Summary

### Your Approach:
1. ✅ **Create context** in `types.ts`
2. ✅ **Provide context** in `layout.tsx` with `<WalletProvider>` and `<InkClientProvider>`
3. ✅ **Use context** in components with `useContext(WalletContext)` and `useContext(InkClientContext)`
4. ✅ **Access data** with `walletCtx.selectedAccount`
5. ✅ **Call functions** with `inkCtx.transfer(...)`

### No Custom Hooks Needed!

Your approach is **clean, simple, and works perfectly** for your app size! 🎉

The demo (`ink-papi-demo`) uses the **same approach** - no custom hooks, just direct `useContext`!
