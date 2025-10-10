# Troubleshooting Guide

## Error: "CodeRejected - Can't load the module into wasmi!"

This error occurs when there's a version mismatch between your contract and the node.

### Cause
- Your contract is compiled with ink! 5.1.1
- Your node might be an older version
- The WebAssembly bytecode format has changed

### Solution: Install Compatible Node

#### Option 1: Use Latest substrate-contracts-node (Recommended)

```bash
# Install the latest compatible node
cargo install contracts-node --git https://github.com/paritytech/substrate-contracts-node.git --tag v0.47.0 --locked --force

# Verify installation
substrate-contracts-node --version
# Should show: substrate-contracts-node 0.47.0-...
```

#### Option 2: Use Swanky Node (Alternative)

```bash
# Install swanky-node
npm install -g @astar-network/swanky-cli

# Start the node
swanky node start
```

#### Option 3: Use Docker

```bash
# Pull the image
docker pull paritytech/contracts-node:latest

# Run the node
docker run -p 9944:9944 paritytech/contracts-node:latest --dev --ws-external
```

---

## Complete Clean Build Process

If you're still having issues, try a complete clean build:

```bash
# 1. Clean old artifacts
cd /root/ink/ink-bootcamp-erc20-boilerplate
cargo clean
rm -rf target/

# 2. Update cargo-contract to match
cargo install cargo-contract --version 5.0.3 --force --locked

# 3. Rebuild with release mode
cargo contract build --release

# 4. Start fresh node
substrate-contracts-node --dev --tmp

# 5. Deploy
cargo contract instantiate \
  --constructor new \
  --suri //Alice \
  --skip-confirm
```

---

## Version Compatibility Table

| ink! Version | cargo-contract | substrate-contracts-node | Status |
|--------------|----------------|-------------------------|--------|
| 5.1.1 | 5.0.x | v0.47.0+ | ✅ Recommended |
| 5.0.0 | 4.1.x | v0.41.0+ | ✅ Stable |
| 4.x | 4.0.x | v0.35.0+ | ⚠️ Legacy |

---

## Alternative: Use a Public Testnet

If you can't get the local node working, deploy directly to a testnet:

### Contracts on Rococo (Most Reliable)

```bash
# No local node needed!
cargo contract instantiate \
  --constructor new \
  --suri "your twelve word seed phrase here" \
  --url wss://rococo-contracts-rpc.polkadot.io \
  --skip-confirm
```

**Get test tokens:** https://faucet.polkadot.io/rococo

### Aleph Zero Testnet

```bash
cargo contract instantiate \
  --constructor new \
  --suri "your seed phrase" \
  --url wss://ws.test.azero.dev \
  --skip-confirm
```

**Get test tokens:** https://faucet.test.azero.dev/

---

## Other Common Errors

### Error: "Module is not valid"

**Cause:** WebAssembly module validation failed

**Solution:**
```bash
# Ensure you're using wasm32-unknown-unknown target
rustup target add wasm32-unknown-unknown

# Check Rust version (should be 1.75+)
rustc --version

# Update if needed
rustup update stable
rustup default stable

# Rebuild
cargo contract build --release
```

---

### Error: "Insufficient funds"

**Cause:** Account doesn't have tokens to pay gas fees

**Solution:**
```bash
# On local dev node, use pre-funded accounts:
--suri //Alice
--suri //Bob
--suri //Charlie

# On testnet, get tokens from faucet (see links above)
```

---

### Error: "ContractTrapped"

**Cause:** Contract panicked during execution (likely `todo!()` in constructor)

**Solution:**

Implement your constructors in `lib.rs`:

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

Then rebuild and redeploy.

---

### Error: "Unable to connect to node"

**Cause:** Node isn't running or wrong URL

**Solution:**
```bash
# Check if node is running
curl -H "Content-Type: application/json" \
  -d '{"id":1, "jsonrpc":"2.0", "method": "system_health"}' \
  http://localhost:9944

# If no response, start the node:
substrate-contracts-node --dev

# Or specify URL explicitly:
cargo contract instantiate \
  --url ws://127.0.0.1:9944 \
  --constructor new \
  --suri //Alice
```

---

### Error: "Storage deposit limit too low"

**Cause:** Contract requires more storage than specified limit

**Solution:**
```bash
# Increase storage deposit limit
cargo contract instantiate \
  --constructor new \
  --suri //Alice \
  --storage-deposit-limit 1000000000000
```

---

## Debugging Tips

### 1. Check Node Logs

Run node with debug logging:
```bash
substrate-contracts-node --dev -lruntime::contracts=debug
```

### 2. Verify Contract Metadata

```bash
# Check if metadata is valid
cat target/ink/psp_coin.json | jq '.spec.constructors'
```

### 3. Test with Simple Contract First

If issues persist, test with the basic flipper contract:
```bash
cargo contract new flipper
cd flipper
cargo contract build --release
cargo contract instantiate --constructor new --args true --suri //Alice
```

If flipper works but your contract doesn't, the issue is in your contract code.

---

## Quick Diagnosis Checklist

- [ ] `rustc --version` shows 1.75 or higher?
- [ ] `cargo contract --version` shows 5.0.x?
- [ ] `substrate-contracts-node --version` shows 0.47.0 or higher?
- [ ] Built with `cargo contract build --release`?
- [ ] Node running with `substrate-contracts-node --dev`?
- [ ] Using correct URL `ws://127.0.0.1:9944`?
- [ ] Constructors properly implemented (no `todo!()`)?

---

## Still Having Issues?

### Get Help:
- **ink! Discord:** https://discord.gg/wGUDt2p (fastest response)
- **Stack Exchange:** https://substrate.stackexchange.com/questions/tagged/ink
- **GitHub Issues:** https://github.com/paritytech/ink/issues

### Provide This Info:
```bash
# Run these commands and share output:
rustc --version
cargo contract --version
substrate-contracts-node --version
cargo contract build --release 2>&1 | tail -20
```

---

## Working Configuration (Verified)

This setup is confirmed working as of January 2025:

```bash
# Versions
rustc 1.84.0
cargo-contract 5.0.3
substrate-contracts-node 0.47.0

# Build
cargo contract build --release

# Deploy
substrate-contracts-node --dev --tmp
cargo contract instantiate --constructor new --suri //Alice
```
