# Deploy Using ui.use.ink

Quick guide to deploy your PSP22 token using the official ink! UI.

## Step-by-Step Deployment

### 1. Open the Deployment UI

Go to: **https://ui.use.ink/instantiate**

### 2. Prepare Your Contract File

Your contract file is ready at:
```
/root/ink/ink-bootcamp-erc20-boilerplate/target/ink/psp_coin.contract
```

**Download it to your local machine** (if you're on a remote server):
```bash
# On your local machine, download from the server:
scp root@your-server:/root/ink/ink-bootcamp-erc20-boilerplate/target/ink/psp_coin.contract ~/Downloads/
```

Or if you have direct access, copy it to a location you can access.

### 3. Connect Your Wallet

1. Install **Polkadot.js Extension** (if not installed):
   - Chrome: https://chrome.google.com/webstore/detail/polkadot%7Bjs%7D-extension/mopnmbcafieddcagagdcbnhejhlodfdd
   - Firefox: https://addons.mozilla.org/en-US/firefox/addon/polkadot-js-extension/

2. Create or import an account in the extension

3. On ui.use.ink, click **"Connect"** (top right)

4. Select your account and authorize

### 4. Select Network

Choose one of these networks:

#### **Option A: Rococo Contracts (Recommended for Testing)**
- Network: "Contracts on Rococo"
- Free testnet with faucet
- Get tokens: https://faucet.polkadot.io/rococo

#### **Option B: Aleph Zero Testnet**
- Network: "Aleph Zero Testnet"
- Get tokens: https://faucet.test.azero.dev/

#### **Option C: Astar (Shibuya Testnet)**
- Network: "Shibuya (Astar Testnet)"
- Get tokens: https://portal.astar.network/shibuya-testnet/assets

### 5. Get Test Tokens

Before deploying, you need tokens:

**For Rococo:**
1. Go to https://faucet.polkadot.io/rococo
2. Select "Contracts on Rococo" parachain
3. Paste your address from Polkadot.js extension
4. Click "Request"
5. Wait 30-60 seconds

**Check your balance:**
- Visit https://polkadot.js.org/apps/?rpc=wss://rococo-contracts-rpc.polkadot.io#/accounts
- Find your address and verify tokens received

### 6. Upload Contract

Back on https://ui.use.ink/instantiate:

1. Click **"Upload Contract"** or **"Upload new contract code"**

2. Click **"Select File"** and choose: `psp_coin.contract`

3. The UI will read the metadata automatically

4. Click **"Next"** or **"Upload"**

5. Review the transaction details:
   - Storage deposit: ~50-100 tokens (refundable)
   - Gas estimate: shown automatically

6. Click **"Sign and Submit"**

7. Approve in Polkadot.js extension popup

8. Wait for confirmation (~12 seconds)

### 7. Instantiate (Deploy) Contract

After upload completes:

1. You'll see the contract code hash

2. Click **"Instantiate"** or you'll be auto-redirected

3. Select constructor:
   - Choose **"new"** for zero initial supply
   - Or **"newWithSupply"** to mint initial tokens

4. If using `newWithSupply`, enter amount (e.g., `1000000`)

5. Set deployment options:
   - **Storage Deposit Limit**: Leave default or set to 1000000000000
   - **Max Gas Allowed**: Leave default (usually auto-calculated)

6. Click **"Instantiate"**

7. Sign the transaction in Polkadot.js extension

8. Wait for confirmation

9. **Save your contract address!** It will be displayed like:
   ```
   5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY
   ```

### 8. Interact with Your Contract

After deployment:

1. The UI will show all available functions:
   - `totalSupply`
   - `balanceOf`
   - `transfer`
   - `mint`
   - `burn`
   - `approve`
   - etc.

2. Click any function to call it

3. For **read-only** calls (queries):
   - `totalSupply()`, `balanceOf()`, `allowance()`
   - Free, instant, no gas needed

4. For **transactions** (state changes):
   - `transfer()`, `mint()`, `burn()`, `approve()`
   - Requires gas, needs signing

#### Example: Mint Tokens

1. Click **"mint"** function
2. Enter amount: `1000000`
3. Click **"Call"**
4. Sign transaction
5. Wait for confirmation

#### Example: Check Balance

1. Click **"balanceOf"** function
2. Enter your address
3. Click **"Read"** (no gas needed!)
4. See your balance instantly

#### Example: Transfer Tokens

1. Click **"transfer"** function
2. Enter:
   - `to`: Recipient address
   - `value`: Amount to send
   - `data`: Leave empty `[]`
3. Click **"Call"**
4. Sign transaction
5. Wait for confirmation

---

## Visual Guide

```
┌─────────────────────────────────────┐
│  https://ui.use.ink/instantiate     │
└─────────────────────────────────────┘
                ↓
┌─────────────────────────────────────┐
│  1. Connect Polkadot.js Wallet      │
└─────────────────────────────────────┘
                ↓
┌─────────────────────────────────────┐
│  2. Select Network (Rococo)         │
└─────────────────────────────────────┘
                ↓
┌─────────────────────────────────────┐
│  3. Get Test Tokens (Faucet)        │
└─────────────────────────────────────┘
                ↓
┌─────────────────────────────────────┐
│  4. Upload psp_coin.contract        │
└─────────────────────────────────────┘
                ↓
┌─────────────────────────────────────┐
│  5. Instantiate (Deploy)            │
│     - Choose constructor: new       │
│     - Sign transaction              │
└─────────────────────────────────────┘
                ↓
┌─────────────────────────────────────┐
│  6. Save Contract Address!          │
└─────────────────────────────────────┘
                ↓
┌─────────────────────────────────────┐
│  7. Interact: mint, transfer, etc.  │
└─────────────────────────────────────┘
```

---

## Important Notes

### Constructor Implementation

⚠️ **Your constructors have `todo!()` which will cause the deployment to fail!**

Before deploying, you MUST implement them. Edit `lib.rs`:

```rust
#[ink(constructor)]
pub fn new() -> Self {
    Self {
        total_supply: 0,
        balances: Mapping::new(),
        allowances: Mapping::new(),
        metadata: (
            String::from("My Token"),
            String::from("MTK"),
            18
        ),
    }
}

#[ink(constructor)]
pub fn new_with_supply(initial_supply: Balance) -> Self {
    let mut balances = Mapping::new();
    let caller = Self::env().caller();
    balances.insert(caller, &initial_supply);

    Self {
        total_supply: initial_supply,
        balances,
        allowances: Mapping::new(),
        metadata: (
            String::from("My Token"),
            String::from("MTK"),
            18
        ),
    }
}
```

Then rebuild:
```bash
cd /root/ink/ink-bootcamp-erc20-boilerplate
cargo contract build --release
```

---

## Troubleshooting

### "Insufficient Balance"
- Get more tokens from the faucet
- Wait 60 seconds after requesting
- Check your balance on polkadot.js.org

### "ContractTrapped"
- Your constructor has `todo!()`
- Implement constructors (see above)
- Rebuild contract

### "Module Validation Failed"
- Contract file might be corrupted
- Rebuild: `cargo contract build --release`
- Use the `.contract` file, not `.wasm`

### "Storage Deposit Too Low"
- Increase storage deposit limit in UI
- Try: 1000000000000 (1 trillion)

### Can't Find Contract File
```bash
# Verify file exists and get full path
ls -lh /root/ink/ink-bootcamp-erc20-boilerplate/target/ink/psp_coin.contract

# If missing, rebuild
cd /root/ink/ink-bootcamp-erc20-boilerplate
cargo contract build --release
```

---

## After Deployment

### View Your Contract

**On ui.use.ink:**
- Bookmark the page with your contract
- All functions available in the UI

**On Block Explorer:**
- Rococo: https://polkadot.js.org/apps/?rpc=wss://rococo-contracts-rpc.polkadot.io#/contracts
- Search for your contract address
- See all transactions and events

### Share Your Token

Your contract is now live! Share with others:
```
Token Name: My Token
Symbol: MTK
Contract Address: 5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY
Network: Contracts on Rococo
Explorer: [paste link]
```

### Next Steps

1. **Test all functions** - mint, transfer, approve, etc.
2. **Add events** - Track transfers in block explorer
3. **Write tests** - `cargo test`
4. **Deploy to mainnet** - When ready for production
5. **Create a frontend** - Build a web UI for your token

---

## Quick Command Reference

```bash
# Rebuild contract
cargo contract build --release

# Contract file location
/root/ink/ink-bootcamp-erc20-boilerplate/target/ink/psp_coin.contract

# Verify contract size (should be ~50KB)
ls -lh target/ink/psp_coin.contract

# View metadata
cat target/ink/psp_coin.json | jq '.spec.constructors'
```

---

## Need Help?

- **ink! Discord:** https://discord.gg/wGUDt2p
- **Substrate Stack Exchange:** https://substrate.stackexchange.com/
- **Documentation:** https://use.ink/

---

## Success Checklist

- [ ] Polkadot.js extension installed
- [ ] Account created in extension
- [ ] Connected to ui.use.ink
- [ ] Selected network (Rococo recommended)
- [ ] Got test tokens from faucet
- [ ] Constructors implemented (no `todo!()`)
- [ ] Contract rebuilt
- [ ] psp_coin.contract file ready
- [ ] Contract uploaded successfully
- [ ] Contract instantiated
- [ ] Contract address saved
- [ ] Successfully called mint/transfer

Once all checkboxes are complete, you have a working PSP22 token! 🎉
