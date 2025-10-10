# Understanding the Deployments Folder

## What is the `deployments` folder?

The `deployments` folder stores **compiled smart contract files** that are used to deploy **new instances** of contracts to the blockchain.

## File Types in Deployments Folder

### 1. `.contract` file
- **Full contract package** (JSON format)
- Contains:
  - Contract metadata (ABI/interface)
  - WASM bytecode (for ink! v5 and below)
  - PolkaVM bytecode (for ink! v6+)
- **Size**: Larger (usually 50-200KB)
- **Used for**: Type generation AND deployment

### 2. `.polkavm` file
- **Only the bytecode** (binary format)
- The actual executable code that runs on-chain
- **Size**: Smaller (usually 20-50KB)
- **Used for**: Deployment only (faster to fetch)

### 3. `.json` file
- **Only the metadata** (JSON format)
- Contract ABI, function signatures, storage layout
- **Size**: Medium (usually 30-100KB)
- **Used for**: Type generation only

## Real-World Example: Two Scenarios

### Scenario A: You Already Have a Deployed Contract ✅ (Your Current Setup)

```
Your Token Contract: 0x648e5b365634b64F0e255cB6585DF75CBd8f8B73
Status: Already deployed on Passet Hub
```

**What You Need:**
- ✅ `.contract` file → Used ONCE to generate types with `papi ink add`
- ❌ `.polkavm` file → Not needed (contract already exists on-chain)
- ❌ `deployments` folder → Not needed in your frontend

**Your Workflow:**
```bash
# Step 1: Generate types (one-time setup)
npx papi ink add "../../v6psp20/target/ink/v6psp20.contract"

# Step 2: Use the contract
const contract = inkSdk.getContract(contracts.v6psp20, "0x648e5b...")
await contract.query("balance_of", { ... })
await contract.send("transfer", { ... })
```

### Scenario B: You Want to Deploy New Contracts 🚀 (What the Demo Shows)

```
Use Case: Allow users to create their own token instances
Example: "Deploy Your Own ERC20 Token" button
```

**What You Need:**
- ✅ `.polkavm` file → To upload bytecode to blockchain
- ✅ `deployments` folder → To store the file in your frontend
- ✅ Deployment code → To handle the deployment transaction

**Workflow:**
```bash
# Step 1: Copy compiled bytecode to public folder
mkdir -p public/deployments
cp v6psp20.polkavm public/deployments/

# Step 2: Fetch and deploy in your code
const response = await fetch("/deployments/v6psp20.polkavm")
const bytecode = await response.arrayBuffer()
const code = Binary.fromBytes(new Uint8Array(bytecode))

const deployer = inkSdk.getDeployer(contracts.v6psp20, code)
const result = await deployer.deploy("new", {
  origin: userAddress,
  data: { initial_supply: 1000000 }
})
```

## Complete Comparison

| Aspect | Scenario A (Interact) | Scenario B (Deploy) |
|--------|----------------------|---------------------|
| **Use Case** | Use existing contract | Deploy new instances |
| **Need `.polkavm`?** | ❌ No | ✅ Yes |
| **Need `deployments` folder?** | ❌ No | ✅ Yes |
| **Contract Address** | Fixed: `0x648e5b...` | Dynamic: Generated per deployment |
| **Cost** | Low (just transaction fees) | High (deployment + storage fees) |
| **Speed** | Fast | Slower (uploading code) |
| **Your DApp** | ✅ Current setup | Optional feature |

## When Should You Add a Deployment Feature?

Add a `deployments` folder and deployment feature when:

### ✅ Good Reasons:
1. **Token Factory DApp** - Users create their own tokens
2. **Multi-tenant System** - Each user gets their own contract instance
3. **Testing Environment** - Developers need fresh contracts
4. **Template Deployment** - Like "Deploy Your NFT Collection"

### ❌ Don't Need It If:
1. You have **one main contract** everyone uses (like Uniswap pool)
2. You're building a **wallet** or **explorer** (just reading contracts)
3. Your contract is **already deployed** and won't change
4. You want to keep things **simple** (your current case)

## Code Example: Adding Deployment to Your DApp

If you decide to add this feature later, here's what you'd need:

### Step 1: Create Deployments Folder
```bash
mkdir -p public/deployments
cp ../../v6psp20/target/ink/v6psp20.polkavm public/deployments/token.polkavm
```

### Step 2: Add Deployment Function to ink-client.tsx
```typescript
// Add this to your InkClientProvider
const deployNewToken = useCallback(
  async (initialSupply: bigint, account: WalletAccount) => {
    const cl = client ?? (await initializeClient());
    const inkSdk = createInkSdk(cl);

    // Fetch the compiled contract code
    const response = await fetch("/deployments/token.polkavm");
    const buffer = await response.arrayBuffer();
    const code = Binary.fromBytes(new Uint8Array(buffer));

    // Get deployer
    const deployer = inkSdk.getDeployer(contracts.v6psp20, code);

    // Deploy new instance
    const result = await deployer.deploy("new", {
      origin: account.address,
      data: { initial_supply: initialSupply }
    });

    if (result.ok) {
      const events = inkSdk.readDeploymentEvents(result.events);
      const newAddress = events[0]?.address;
      console.log("New contract deployed at:", newAddress);
      return newAddress;
    } else {
      throw new Error("Deployment failed");
    }
  },
  [client, initializeClient]
);
```

### Step 3: Create Deployment UI Component
```typescript
// components/DeployTokenForm.tsx
export default function DeployTokenForm() {
  const [initialSupply, setInitialSupply] = useState("");
  const [loading, setLoading] = useState(false);
  const [newAddress, setNewAddress] = useState("");

  const handleDeploy = async () => {
    setLoading(true);
    try {
      const address = await inkCtx?.deployNewToken(
        BigInt(initialSupply),
        walletCtx.selectedAccount
      );
      setNewAddress(address);
      alert(`Token deployed at: ${address}`);
    } catch (error) {
      alert("Deployment failed!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Deploy New Token</h2>
      <input
        type="number"
        placeholder="Initial Supply"
        value={initialSupply}
        onChange={(e) => setInitialSupply(e.target.value)}
      />
      <button onClick={handleDeploy} disabled={loading}>
        {loading ? "Deploying..." : "Deploy Token"}
      </button>
      {newAddress && (
        <div>New contract: {newAddress}</div>
      )}
    </div>
  );
}
```

## Cost Considerations

### Interacting with Existing Contract:
- **Transfer**: ~0.001 DOT (gas fees)
- **Approve**: ~0.001 DOT (gas fees)
- **Query**: FREE (no transaction needed)

### Deploying New Contract:
- **Upload Code**: ~0.5-2 DOT (one-time, if not already uploaded)
- **Instantiate**: ~0.1-0.5 DOT (storage deposit + gas)
- **Total First Deploy**: ~1-2.5 DOT
- **Additional Instances**: ~0.1-0.5 DOT each

## Summary for Your Project

**Your Current Setup (Recommended):**
```
✅ Contract: 0x648e5b365634b64F0e255cB6585DF75CBd8f8B73
✅ Generated types: .papi/descriptors
✅ Features: Transfer, Approve, Mint, Burn, Pause, Blacklist
❌ Deployments folder: Not needed
```

**Benefits:**
- ✅ Simpler codebase
- ✅ Lower costs for users
- ✅ Faster interactions
- ✅ Easier to maintain
- ✅ One source of truth (single contract)

**If You Want Deployment:**
- Add `public/deployments/` folder
- Copy `.polkavm` file
- Add `deployNewToken` function
- Create deployment UI
- Update context types

## Questions to Ask Yourself

1. **Will users need their own token?** → YES = Add deployment
2. **Is this a factory/template DApp?** → YES = Add deployment
3. **Just one main contract for everyone?** → NO = Skip deployment ✅ (Your case)
4. **Building a dashboard/explorer?** → NO = Skip deployment ✅ (Your case)

---

## TL;DR (Too Long, Didn't Read)

**For Your ERC20 DApp:**
- ❌ You DON'T need a `deployments` folder
- ✅ Your contract is already deployed
- ✅ Your frontend just **uses** the contract
- 💡 Only add deployment if you want users to create their own tokens

**Current Setup = Perfect** for a standard token DApp! 🎯
