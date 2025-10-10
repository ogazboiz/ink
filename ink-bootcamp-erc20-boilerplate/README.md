# PSP22 Token Smart Contract

A complete implementation of the PSP22 token standard (Polkadot's equivalent of ERC20) built with ink! smart contract framework.

## ⚠️ Getting "CodeRejected" Error?

If you see `CodeRejected - Can't load the module into wasmi!`, you need to install the correct node version:

```bash
# Install compatible node (v0.47.0)
cargo install contracts-node --git https://github.com/paritytech/substrate-contracts-node.git --tag v0.47.0 --locked --force

# Or use Docker
docker run -p 9944:9944 paritytech/contracts-node:latest --dev --ws-external

# Or deploy to testnet (no local node needed!)
cargo contract instantiate --constructor new --suri "your seed phrase" --url wss://rococo-contracts-rpc.polkadot.io
```

**See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for detailed solutions.**

---

## Features

- ✅ **PSP22 Core** - Transfer, approve, and allowance functionality
- ✅ **PSP22 Metadata** - Token name, symbol, and decimals
- ✅ **PSP22 Mintable** - Mint new tokens
- ✅ **PSP22 Burnable** - Burn existing tokens
- ✅ **Safe Arithmetic** - All operations use checked arithmetic to prevent overflows
- ✅ **Comprehensive Error Handling** - Clear error messages for all failure cases

## Prerequisites

Before you begin, ensure you have the following installed:

```bash
# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Add WebAssembly target
rustup target add wasm32-unknown-unknown

# Install cargo-contract
cargo install cargo-contract --force

# Install substrate-contracts-node (for local testing)
cargo install contracts-node --git https://github.com/paritytech/substrate-contracts-node.git
```

## Project Structure

```
ink-bootcamp-erc20-boilerplate/
├── Cargo.toml           # Project configuration
├── lib.rs               # Contract implementation
│   ├── PSP22Error       # Error types
│   ├── PSP22            # Core token trait
│   ├── PSP22Metadata    # Metadata trait
│   ├── PSP22Burnable    # Burn functionality
│   ├── PSP22Mintable    # Mint functionality
│   └── PspCoin          # Main contract struct
└── README.md            # This file
```

## Build the Contract

```bash
# Development build (faster, with debug info)
cargo contract build

# Production build (optimized, smaller size)
cargo contract build --release
```

**Build artifacts will be in:** `target/ink/`
- `psp_coin.contract` - Complete bundle (code + metadata)
- `psp_coin.wasm` - Contract bytecode
- `psp_coin.json` - Contract metadata

## Deployment Options

### Option 1: Local Development Node (Recommended for Testing)

#### Step 1: Start Local Node

```bash
# In a separate terminal
substrate-contracts-node --dev
```

This runs a local blockchain at `ws://127.0.0.1:9944`

#### Step 2: Deploy Contract

```bash
cargo contract instantiate \
  --constructor new \
  --suri //Alice \
  --skip-confirm
```

**Expected output:**
```
Contract deployed at: 5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY
```

#### Step 3: Interact with Contract

**Mint tokens:**
```bash
cargo contract call \
  --contract 5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY \
  --message mint \
  --args 1000000 \
  --suri //Alice \
  --skip-confirm
```

**Check total supply:**
```bash
cargo contract call \
  --contract 5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY \
  --message total_supply \
  --suri //Alice \
  --dry-run
```

**Transfer tokens:**
```bash
cargo contract call \
  --contract 5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY \
  --message transfer \
  --args 5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty 100 [] \
  --suri //Alice \
  --skip-confirm
```

---

### Option 2: Contracts UI (Visual Interface)

#### Step 1: Open Contracts UI
Visit: **https://contracts-ui.substrate.io/**

#### Step 2: Connect to Node
1. Click network dropdown (top left)
2. Select "Local Node" or enter `ws://127.0.0.1:9944`
3. Click "Connect"

#### Step 3: Upload & Deploy
1. Click **"Add New Contract"**
2. Click **"Upload New Contract Code"**
3. Select: `target/ink/psp_coin.contract`
4. Click **"Next"**
5. Select **"new"** constructor
6. Click **"Upload and Instantiate"**

#### Step 4: Interact
- Click on your deployed contract
- All functions are available in the UI
- Fill in parameters and execute

---

### Option 3: Polkadot.js Apps

#### Step 1: Open Polkadot.js
Visit: **https://polkadot.js.org/apps/**

#### Step 2: Connect to Node
1. Click network icon (top left)
2. Choose "Development" → "Local Node"

#### Step 3: Deploy
1. Go to **Developer** → **Contracts**
2. Click **"Upload & deploy code"**
3. Select account (e.g., Alice)
4. Upload `target/ink/psp_coin.contract`
5. Click **"Deploy"**

---

### Option 4: Test Networks

#### Popular Polkadot Test Networks:

**Contracts on Rococo:**
- URL: `wss://rococo-contracts-rpc.polkadot.io`
- Faucet: https://faucet.polkadot.io/rococo

**Aleph Zero Testnet:**
- URL: `wss://ws.test.azero.dev`
- Faucet: https://faucet.test.azero.dev/

#### Deploy to Testnet:

```bash
# Get test tokens from faucet first!

# Deploy to Rococo Contracts
cargo contract instantiate \
  --constructor new \
  --suri "your twelve word seed phrase here" \
  --url wss://rococo-contracts-rpc.polkadot.io \
  --skip-confirm
```

---

## Contract API Reference

### Core Functions (PSP22)

#### `total_supply() -> Balance`
Returns the total token supply.

```bash
cargo contract call --message total_supply --dry-run
```

#### `balance_of(owner: AccountId) -> Balance`
Returns the balance of an account.

```bash
cargo contract call --message balance_of --args <ACCOUNT_ID> --dry-run
```

#### `transfer(to: AccountId, value: Balance, data: Vec<u8>) -> Result<(), PSP22Error>`
Transfers tokens to another account.

```bash
cargo contract call --message transfer --args <TO_ADDRESS> 100 [] --suri //Alice
```

#### `approve(spender: AccountId, value: Balance) -> Result<(), PSP22Error>`
Approves another account to spend tokens on your behalf.

```bash
cargo contract call --message approve --args <SPENDER_ADDRESS> 500 --suri //Alice
```

#### `allowance(owner: AccountId, spender: AccountId) -> Balance`
Returns the allowance granted by owner to spender.

```bash
cargo contract call --message allowance --args <OWNER> <SPENDER> --dry-run
```

#### `transfer_from(from: AccountId, to: AccountId, value: Balance, data: Vec<u8>) -> Result<(), PSP22Error>`
Transfers tokens from one account to another using allowance.

```bash
cargo contract call --message transfer_from --args <FROM> <TO> 50 [] --suri //Bob
```

#### `increase_allowance(spender: AccountId, delta_value: Balance) -> Result<(), PSP22Error>`
Increases the allowance granted to a spender.

```bash
cargo contract call --message increase_allowance --args <SPENDER> 200 --suri //Alice
```

#### `decrease_allowance(spender: AccountId, delta_value: Balance) -> Result<(), PSP22Error>`
Decreases the allowance granted to a spender.

```bash
cargo contract call --message decrease_allowance --args <SPENDER> 100 --suri //Alice
```

---

### Metadata Functions

#### `name() -> Option<String>`
Returns the token name.

```bash
cargo contract call --message name --dry-run
```

#### `symbol() -> Option<String>`
Returns the token symbol.

```bash
cargo contract call --message symbol --dry-run
```

#### `decimals() -> u8`
Returns the number of decimals.

```bash
cargo contract call --message decimals --dry-run
```

---

### Mintable Functions

#### `mint(value: Balance) -> Result<(), PSP22Error>`
Mints new tokens to the caller's account.

```bash
cargo contract call --message mint --args 1000 --suri //Alice
```

---

### Burnable Functions

#### `burn(value: Balance) -> Result<(), PSP22Error>`
Burns tokens from the caller's account.

```bash
cargo contract call --message burn --args 500 --suri //Alice
```

---

## Error Types

The contract uses the following error types:

- **`InsufficientBalance`** - Account doesn't have enough tokens
- **`InsufficientAllowance`** - Spender doesn't have enough allowance
- **`Custom(String)`** - Custom error message for specific cases

---

## Complete Example: Full Workflow

```bash
# Terminal 1: Start local node
substrate-contracts-node --dev

# Terminal 2: Build, deploy, and interact

# Navigate to project
cd /root/ink/ink-bootcamp-erc20-boilerplate

# Build contract
cargo contract build --release

# Deploy contract
cargo contract instantiate \
  --constructor new \
  --suri //Alice \
  --skip-confirm

# Save the contract address (example)
CONTRACT=5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY

# Mint 1,000,000 tokens to Alice
cargo contract call \
  --contract $CONTRACT \
  --message mint \
  --args 1000000 \
  --suri //Alice \
  --skip-confirm

# Check Alice's balance
cargo contract call \
  --contract $CONTRACT \
  --message balance_of \
  --args 5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY \
  --suri //Alice \
  --dry-run

# Transfer 100 tokens from Alice to Bob
cargo contract call \
  --contract $CONTRACT \
  --message transfer \
  --args 5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty 100 [] \
  --suri //Alice \
  --skip-confirm

# Alice approves Bob to spend 500 tokens
cargo contract call \
  --contract $CONTRACT \
  --message approve \
  --args 5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty 500 \
  --suri //Alice \
  --skip-confirm

# Check allowance
cargo contract call \
  --contract $CONTRACT \
  --message allowance \
  --args 5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY 5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty \
  --suri //Alice \
  --dry-run

# Bob transfers 50 tokens from Alice to Charlie
cargo contract call \
  --contract $CONTRACT \
  --message transfer_from \
  --args 5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY 5FLSigC9HGRKVhB9FiEo4Y3koPsNmBmLJbpXg2mp1hXcS59Y 50 [] \
  --suri //Bob \
  --skip-confirm

# Alice burns 100 tokens
cargo contract call \
  --contract $CONTRACT \
  --message burn \
  --args 100 \
  --suri //Alice \
  --skip-confirm

# Check total supply
cargo contract call \
  --contract $CONTRACT \
  --message total_supply \
  --suri //Alice \
  --dry-run
```

---

## Troubleshooting

### Issue: "Cannot connect to node"

**Solution:**
```bash
# Make sure your node is running
substrate-contracts-node --dev

# Check node health
curl -H "Content-Type: application/json" \
  -d '{"id":1, "jsonrpc":"2.0", "method": "system_health"}' \
  http://localhost:9944
```

### Issue: "Insufficient funds"

**Solution:**
- Use pre-funded test accounts: `//Alice`, `//Bob`, `//Charlie`, `//Dave`, `//Eve`, `//Ferdie`
- Or request funds from testnet faucet

### Issue: "ContractTrapped" error

**Solution:**
- The contract panicked, likely because constructors have `todo!()`
- Implement your constructors properly (see Development section)

### Issue: Contract address not found

**Solution:**
```bash
# Verify contract info
cargo contract info --contract <CONTRACT_ADDRESS>
```

---

## Development

### Implementing Constructors

The default constructors use `todo!()`. Replace them with proper implementations:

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
            18  // decimals
        ),
    }
}

#[ink(constructor)]
pub fn new_with_supply(total_supply: Balance) -> Self {
    let mut balances = Mapping::new();
    let caller = Self::env().caller();
    balances.insert(caller, &total_supply);

    Self {
        total_supply,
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

### Adding Events

Events allow tracking contract activities:

```rust
#[ink(event)]
pub struct Transfer {
    #[ink(topic)]
    from: Option<AccountId>,
    #[ink(topic)]
    to: Option<AccountId>,
    value: Balance,
}

#[ink(event)]
pub struct Approval {
    #[ink(topic)]
    owner: AccountId,
    #[ink(topic)]
    spender: AccountId,
    value: Balance,
}

// In your transfer function:
self.env().emit_event(Transfer {
    from: Some(caller),
    to: Some(to),
    value,
});
```

### Writing Tests

Add unit tests to verify functionality:

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[ink::test]
    fn new_works() {
        let contract = PspCoin::new();
        assert_eq!(contract.total_supply(), 0);
    }

    #[ink::test]
    fn mint_works() {
        let mut contract = PspCoin::new();
        assert!(contract.mint(1000).is_ok());
        assert_eq!(contract.total_supply(), 1000);
    }

    #[ink::test]
    fn transfer_works() {
        let mut contract = PspCoin::new();
        let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

        // Mint tokens to Alice
        contract.mint(1000).unwrap();

        // Transfer to Bob
        assert!(contract.transfer(accounts.bob, 100, vec![]).is_ok());
        assert_eq!(contract.balance_of(accounts.bob), 100);
        assert_eq!(contract.balance_of(accounts.alice), 900);
    }

    #[ink::test]
    fn transfer_insufficient_balance_fails() {
        let mut contract = PspCoin::new();
        let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

        // Try to transfer without balance
        assert_eq!(
            contract.transfer(accounts.bob, 100, vec![]),
            Err(PSP22Error::InsufficientBalance)
        );
    }
}
```

Run tests:
```bash
cargo test
```

---

## Quick Reference

| Task | Command |
|------|---------|
| **Build contract** | `cargo contract build --release` |
| **Deploy locally** | `cargo contract instantiate --constructor new --suri //Alice` |
| **Call function** | `cargo contract call --contract <ADDR> --message <FUNCTION> --args <ARGS>` |
| **Read-only call** | Add `--dry-run` flag |
| **Check contract** | `cargo contract info --contract <ADDRESS>` |
| **Start local node** | `substrate-contracts-node --dev` |
| **Run tests** | `cargo test` |

---

## Test Accounts

Pre-funded accounts on development nodes:

| Name | Address |
|------|---------|
| **Alice** | `5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY` |
| **Bob** | `5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty` |
| **Charlie** | `5FLSigC9HGRKVhB9FiEo4Y3koPsNmBmLJbpXg2mp1hXcS59Y` |
| **Dave** | `5DAAnrj7VHTznn2AWBemMuyBwZWs6FNFjdyVXUeYum3PTXFy` |
| **Eve** | `5HGjWAeFDfFCWPsjFQdVV2Msvz2XtMktvgocEZcCj68kUMaw` |
| **Ferdie** | `5CiPPseXPECbkjWCa6MnjNokrgYjMqmKndv2rSnekmSK2DjL` |

Use with `--suri //Alice` format.

---

## Resources

- **ink! Documentation:** https://use.ink/
- **PSP22 Standard:** https://github.com/w3f/PSPs/blob/master/PSPs/psp-22.md
- **Substrate Contracts:** https://substrate.io/developers/smart-contracts/
- **Polkadot.js Apps:** https://polkadot.js.org/apps/
- **Contracts UI:** https://contracts-ui.substrate.io/

---

## License

This project is unlicensed and provided as-is for educational purposes.

---

## Support

For issues and questions:
- ink! Discord: https://discord.gg/wGUDt2p
- Substrate Stack Exchange: https://substrate.stackexchange.com/
- GitHub Issues: https://github.com/paritytech/ink/issues
