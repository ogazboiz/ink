# 🪙 v6 PSP22 Token Contract

A modern PSP22 token implementation built with ink! v6.0.0-alpha.4, showcasing the latest ink! features and optimizations for the Polkadot ecosystem.

![v6 PSP22 Token](./image.png)

## 📋 Overview

This contract implements a modern PSP22 token standard using ink! v6 with:
- **PSP22 Standard**: Full compliance with PSP22 specification
- **ink! v6 Features**: Latest ink! framework capabilities
- **Polkadot VM**: Optimized for Polkadot VM execution
- **Modern Patterns**: Advanced Rust and ink! development patterns
- **Enhanced Performance**: Optimized storage and execution

## 🏗️ Architecture

### Core Components

- **`lib.rs`** - Main contract implementation
- **PSP22 Compliance**: Full PSP22 standard implementation
- **Modern Storage**: Optimized storage patterns
- **Enhanced Error Handling**: Comprehensive error management

### Data Structure

```rust
pub struct Psp22Token {
    total_supply: Balance,                                    // Total token supply
    balances: Mapping<AccountId, Balance>,                   // User balances
    allowances: Mapping<(AccountId, AccountId), Balance>,    // Allowances
    metadata: (String, String, u8),                         // Name, symbol, decimals
}
```

## 🚀 Features

### PSP22 Standard Compliance
- **Core Functions**: Transfer, approve, allowance operations
- **Metadata**: Token name, symbol, and decimals
- **Mintable**: Token minting functionality
- **Burnable**: Token burning capability
- **Safe Arithmetic**: Overflow/underflow protection

### ink! v6 Features
- **Modern Framework**: Latest ink! v6 capabilities
- **Polkadot VM**: Optimized for Polkadot VM
- **Enhanced Performance**: Improved execution efficiency
- **Advanced Patterns**: Modern Rust development patterns

### Security Features
- **Safe Arithmetic**: Overflow/underflow protection
- **Input Validation**: Comprehensive parameter checking
- **Error Handling**: Detailed error messages
- **Event Logging**: Full operation transparency

## 🛠️ Usage

### Building the Contract

```bash
# Development build
cargo contract build

# Production build
cargo contract build --release
```

### Deploying

```bash
# Deploy to local node
cargo contract instantiate --constructor new --suri //Alice --skip-confirm

# Deploy to testnet
cargo contract instantiate --constructor new --suri <your-seed> --url wss://rococo-contracts-rpc.polkadot.io
```

### Key Functions

#### PSP22 Core Functions
```rust
// Get total supply
total_supply() -> Balance

// Get balance of account
balance_of(owner: AccountId) -> Balance

// Get allowance
allowance(owner: AccountId, spender: AccountId) -> Balance

// Transfer tokens
transfer(to: AccountId, value: Balance, data: Vec<u8>) -> Result<(), PSP22Error>

// Transfer from (using allowance)
transfer_from(from: AccountId, to: AccountId, value: Balance, data: Vec<u8>) -> Result<(), PSP22Error>

// Approve spending
approve(spender: AccountId, value: Balance) -> Result<(), PSP22Error>

// Increase allowance
increase_allowance(spender: AccountId, delta_value: Balance) -> Result<(), PSP22Error>

// Decrease allowance
decrease_allowance(spender: AccountId, delta_value: Balance) -> Result<(), PSP22Error>
```

#### PSP22 Metadata
```rust
// Get token name
name() -> Option<String>

// Get token symbol
symbol() -> Option<String>

// Get token decimals
decimals() -> u8
```

#### PSP22 Mintable
```rust
// Mint new tokens
mint(value: Balance) -> Result<(), PSP22Error>
```

#### PSP22 Burnable
```rust
// Burn tokens
burn(value: Balance) -> Result<(), PSP22Error>
```

## 🧪 Testing

### Unit Tests
```bash
cargo test
```

### Integration Tests
```bash
cargo test --features e2e-tests
```

### Test Coverage
The contract includes comprehensive tests covering:
- PSP22 standard compliance
- Token operations (transfer, approve, allowance)
- Minting and burning functionality
- Error conditions and edge cases
- Metadata operations

## 📊 Example Usage

```rust
// Create a new token contract
let mut token = Psp22Token::new_with_supply(1000000);

// Check total supply
let supply = token.total_supply();

// Check balance
let balance = token.balance_of(alice);

// Transfer tokens
token.transfer(bob, 100, vec![]);

// Approve spending
token.approve(bob, 500);

// Transfer from (using allowance)
token.transfer_from(alice, charlie, 50, vec![]);

// Mint new tokens
token.mint(1000);

// Burn tokens
token.burn(100);
```

## 🔧 Configuration

### Cargo.toml
```toml
[dependencies]
ink = { git = "https://github.com/use-ink/ink", tag = "v6.0.0-alpha.4", version = "6.0.0-alpha.4", default-features = false, features = ["unstable-hostfn"] }
scale = { package = "parity-scale-codec", version = "3", default-features = false, features = ["derive"] }
scale-info = { version = "2", default-features = false, features = ["derive"] }
```

## 🌐 Use Cases

### DeFi Applications
- **DEX Trading**: Trading pair tokens
- **Lending Protocols**: Collateral and reward tokens
- **Staking**: Staking reward tokens
- **Yield Farming**: Farm tokens

### Enterprise Applications
- **Corporate Tokens**: Company-specific tokens
- **Loyalty Programs**: Customer reward systems
- **Asset Tokenization**: Real-world asset representation
- **Payment Systems**: Digital payment tokens

### Educational Purposes
- **ink! v6 Learning**: Understanding latest ink! features
- **PSP22 Standard**: Learning token standards
- **Modern Patterns**: Advanced Rust development
- **Polkadot VM**: Understanding VM optimization

## 🔒 Security Considerations

### Implemented Security Features
- **Safe Arithmetic**: Overflow/underflow protection
- **Input Validation**: Comprehensive parameter checking
- **Error Handling**: Detailed error messages
- **Event Logging**: Full operation transparency
- **Standard Compliance**: PSP22 standard adherence

### Security Best Practices
- All operations use safe arithmetic
- Comprehensive input validation
- Detailed error handling
- Full event logging for transparency
- PSP22 standard compliance

## 📈 Performance

### ink! v6 Optimizations
- **Polkadot VM**: Optimized for Polkadot VM execution
- **Enhanced Storage**: Improved storage patterns
- **Better Performance**: Faster execution
- **Memory Efficiency**: Optimized memory usage

### Storage Optimization
- **Mapping Storage**: Efficient balance and allowance storage
- **Minimal Data**: Only essential data stored
- **Optimized Layout**: Efficient struct packing
- **Gas Efficiency**: Lower transaction costs

## 🆚 Comparison with v5 Implementation

| Feature | v5 Implementation | v6 Implementation |
|---------|-------------------|-------------------|
| ink! Version | v5.1.1 | v6.0.0-alpha.4 |
| Polkadot VM | No | Yes |
| Performance | Good | Better |
| Features | Standard | Enhanced |
| Future-proof | Limited | Yes |

## 🚀 Advanced Features

### ink! v6 Capabilities
- **Polkadot VM**: Native VM execution
- **Enhanced Performance**: Improved execution speed
- **Modern Patterns**: Latest Rust patterns
- **Future Compatibility**: Ready for future updates

### PSP22 Standard
- **Full Compliance**: Complete PSP22 implementation
- **Metadata Support**: Token information
- **Mintable/Burnable**: Token supply management
- **Safe Operations**: Secure token operations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is provided as-is for educational purposes. Check the main repository for licensing information.

## 🆘 Support

For issues and questions:
- Create an issue in the repository
- Check the main README for troubleshooting
- Review the ink! documentation

---

**🦀 Built with Rust + ink! v6.0.0-alpha.4**

*This modern PSP22 token contract demonstrates the latest ink! v6 capabilities and serves as an excellent example of modern smart contract development on the Polkadot ecosystem.*