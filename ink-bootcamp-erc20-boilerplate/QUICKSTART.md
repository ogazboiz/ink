# Quick Start - Deploy Right Now!

Can't wait for node installation? Deploy to a testnet immediately!

## Option 1: Rococo Testnet (Easiest)

### Step 1: Get Free Test Tokens

Visit: **https://faucet.polkadot.io/rococo**

1. Install Polkadot.js browser extension (if you don't have it)
2. Create or import an account
3. Copy your address
4. Paste in the faucet and request tokens
5. Wait ~30 seconds for tokens to arrive

### Step 2: Deploy Your Contract

```bash
cd /root/ink/ink-bootcamp-erc20-boilerplate

# Deploy (replace with YOUR seed phrase!)
cargo contract instantiate \
  --constructor new \
  --suri "your twelve word seed phrase here" \
  --url wss://rococo-contracts-rpc.polkadot.io \
  --skip-confirm
```

**Save the contract address from the output!**

### Step 3: Interact

```bash
# Set your contract address
CONTRACT=5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY

# Mint tokens
cargo contract call \
  --contract $CONTRACT \
  --message mint \
  --args 1000000 \
  --suri "your seed phrase" \
  --url wss://rococo-contracts-rpc.polkadot.io \
  --skip-confirm

# Check balance
cargo contract call \
  --contract $CONTRACT \
  --message balance_of \
  --args YOUR_ADDRESS_HERE \
  --suri "your seed phrase" \
  --url wss://rococo-contracts-rpc.polkadot.io \
  --dry-run

# Transfer tokens
cargo contract call \
  --contract $CONTRACT \
  --message transfer \
  --args RECIPIENT_ADDRESS 100 [] \
  --suri "your seed phrase" \
  --url wss://rococo-contracts-rpc.polkadot.io \
  --skip-confirm
```

---

## Option 2: Use Contracts UI (Visual - No CLI)

### Step 1: Open Contracts UI

Visit: **https://contracts-ui.substrate.io/**

### Step 2: Connect to Rococo

1. Click the network dropdown (top left)
2. Select **"Contracts on Rococo"**
3. Click "Switch"

### Step 3: Connect Your Wallet

1. Click "Connect Wallet" (top right)
2. Select Polkadot.js extension
3. Authorize the connection

### Step 4: Get Test Tokens

- Visit: https://faucet.polkadot.io/rococo
- Paste your address
- Request tokens

### Step 5: Upload Contract

1. Click **"Add New Contract"**
2. Click **"Upload New Contract Code"**
3. Select file: `/root/ink/ink-bootcamp-erc20-boilerplate/target/ink/psp_coin.contract`
4. Click **"Next"**
5. Review and click **"Upload"**
6. Sign the transaction

### Step 6: Instantiate

1. After upload, select **"new"** constructor
2. Click **"Instantiate"**
3. Sign the transaction

### Step 7: Use Your Token!

- Find your contract in the list
- Click to expand
- All functions available:
  - `mint` - Create tokens
  - `transfer` - Send tokens
  - `balance_of` - Check balance
  - `approve` - Allow spending
  - etc.

---

## Option 3: Docker (If You Want Local)

No Rust installation needed!

```bash
# Start the node
docker run -d -p 9944:9944 \
  --name contracts-node \
  paritytech/contracts-node:latest \
  --dev --ws-external

# Wait 10 seconds for node to start
sleep 10

# Deploy
cargo contract instantiate \
  --constructor new \
  --suri //Alice \
  --url ws://127.0.0.1:9944 \
  --skip-confirm
```

---

## Troubleshooting

### "Insufficient funds"

- Make sure you requested tokens from the faucet
- Wait 30-60 seconds for tokens to arrive
- Check balance at: https://polkadot.js.org/apps/?rpc=wss://rococo-contracts-rpc.polkadot.io#/accounts

### "ContractTrapped"

Your constructors have `todo!()`. Edit `lib.rs` and replace them:

```rust
#[ink(constructor)]
pub fn new() -> Self {
    Self {
        total_supply: 0,
        balances: Mapping::new(),
        allowances: Mapping::new(),
        metadata: (String::from("MyToken"), String::from("MTK"), 18),
    }
}
```

Then rebuild: `cargo contract build --release`

### "CodeRejected"

This means version mismatch. Use testnet instead of local node (testnet always works!).

---

## Pro Tips

### Save Your Contract Address

```bash
# After deployment, save the address
echo "CONTRACT=5GrwvaEF..." >> ~/.bashrc
source ~/.bashrc

# Now you can use $CONTRACT in commands
cargo contract call --contract $CONTRACT --message total_supply --dry-run
```

### Create an Alias

```bash
# Add to ~/.bashrc
alias cc='cargo contract'
alias cci='cargo contract instantiate --skip-confirm'
alias ccc='cargo contract call --skip-confirm'

# Usage:
cc build --release
cci --constructor new --suri "phrase" --url wss://rococo-contracts-rpc.polkadot.io
ccc --contract $CONTRACT --message mint --args 1000
```

### View Contract on Explorer

After deployment, view your contract:

**Rococo Contracts Explorer:**
https://polkadot.js.org/apps/?rpc=wss://rococo-contracts-rpc.polkadot.io#/contracts

Find your contract address and click to see:
- All transactions
- Contract code
- Metadata
- Messages

---

## What's Next?

1. **Implement constructors** - Replace `todo!()` in lib.rs
2. **Add events** - Track transfers and approvals
3. **Write tests** - `cargo test`
4. **Add access control** - Owner-only functions
5. **Deploy to mainnet** - When ready for production

See [README.md](README.md) for full documentation.

---

## Need Help?

- **Discord:** https://discord.gg/wGUDt2p (ink! community)
- **Docs:** https://use.ink/
- **Examples:** https://github.com/paritytech/ink-examples
