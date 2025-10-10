# 🐷 Piggy Bank Savings Contract

A savings contract built with ink! v6.0.0-alpha.4 that allows users to save PSP22 tokens with goal-setting functionality and flexible withdrawal options.

## 📋 Overview

This contract implements a savings system with:
- **Token Savings**: Save any PSP22 token
- **Goal Setting**: Define savings targets
- **Flexible Withdrawals**: Regular and emergency withdrawal options
- **Progress Tracking**: Monitor savings progress
- **Goal Management**: Set and update savings goals

## 🏗️ Architecture

### Core Components

- **`lib.rs`** - Main contract implementation
- **PSP22 Integration**: Works with any PSP22 token
- **Goal Management**: Savings target system
- **Withdrawal Controls**: Flexible withdrawal options

### Data Structure

```rust
pub struct PiggyBank {
    token: AccountId,                    // PSP22 token contract address
    owner: AccountId,                    // Piggy bank owner
    goal: Option<Balance>,              // Savings goal (optional)
    balance: Balance,                   // Current savings balance
    created_at: u32,                    // Creation block number
    last_deposit: u32,                  // Last deposit block number
}
```

## 🚀 Features

### Savings Management
- **Deposit Tokens**: Save PSP22 tokens
- **Set Goals**: Define savings targets
- **Track Progress**: Monitor savings progress
- **Flexible Withdrawals**: Regular and emergency options

### Goal System
- **Goal Setting**: Set specific savings targets
- **Progress Tracking**: Monitor goal completion
- **Goal Updates**: Modify savings targets
- **Goal Completion**: Celebrate reaching goals

### Withdrawal Options
- **Regular Withdrawal**: Standard withdrawal process
- **Emergency Withdrawal**: Break piggy bank for urgent needs
- **Partial Withdrawal**: Withdraw specific amounts
- **Full Withdrawal**: Withdraw all savings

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
# Deploy with PSP22 token address
cargo contract instantiate --constructor new --args <token_address> --suri //Alice --skip-confirm
```

### Key Functions

#### Savings Operations
```rust
// Deposit tokens
deposit(amount: Balance) -> Result<()>

// Withdraw tokens
withdraw(amount: Balance) -> Result<()>

// Withdraw all tokens
withdraw_all() -> Result<()>

// Break piggy bank (emergency withdrawal)
break_piggy_bank() -> Result<()>
```

#### Goal Management
```rust
// Set savings goal
set_goal(goal: Balance) -> Result<()>

// Update goal
update_goal(new_goal: Balance) -> Result<()>

// Remove goal
remove_goal() -> Result<()>

// Get goal
get_goal() -> Option<Balance>
```

#### Information Queries
```rust
// Get current balance
get_balance() -> Balance

// Get savings progress
get_progress() -> (Balance, Option<Balance>)

// Get piggy bank info
get_info() -> PiggyBankInfo

// Get token address
get_token() -> AccountId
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
- Token deposits and withdrawals
- Goal setting and management
- Emergency withdrawal functionality
- Progress tracking
- Error conditions and edge cases

## 📊 Example Usage

```rust
// Create a new piggy bank with a token
let mut piggy_bank = PiggyBank::new(token_address);

// Set a savings goal
piggy_bank.set_goal(1000);

// Deposit tokens
piggy_bank.deposit(100);

// Check progress
let (balance, goal) = piggy_bank.get_progress();

// Withdraw some tokens
piggy_bank.withdraw(50);

// Update goal
piggy_bank.update_goal(2000);

// Emergency withdrawal (break piggy bank)
piggy_bank.break_piggy_bank();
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

### Personal Finance
- **Emergency Fund**: Build emergency savings
- **Goal Savings**: Save for specific purposes
- **Habit Building**: Develop saving habits
- **Financial Planning**: Long-term financial goals

### Educational Purposes
- **Financial Literacy**: Learn about saving
- **Goal Setting**: Practice goal-oriented behavior
- **DeFi Learning**: Understand DeFi concepts
- **Smart Contract Development**: Learn contract patterns

### DeFi Applications
- **Savings Protocols**: Decentralized savings
- **Yield Farming**: Earn rewards while saving
- **Lending Platforms**: Use savings as collateral
- **Insurance**: Emergency fund management

## 🔒 Security Considerations

### Implemented Security Features
- **Owner Controls**: Only owner can manage piggy bank
- **Token Validation**: Validates PSP22 token operations
- **Safe Arithmetic**: Overflow/underflow protection
- **Input Validation**: Comprehensive parameter checking
- **Event Logging**: Full operation transparency

### Security Best Practices
- Owner-only administrative functions
- Safe token operations
- Comprehensive error handling
- Full event logging
- Input validation

## 📈 Performance

### Storage Optimization
- **Efficient Storage**: Minimal data storage
- **Mapping Usage**: Efficient data access
- **Gas Optimization**: Low transaction costs
- **Memory Efficiency**: Optimized memory usage

### Scalability
- **Single User**: Designed for individual use
- **Lightweight**: Minimal resource usage
- **Fast Operations**: Quick deposit/withdrawal
- **Low Gas Costs**: Affordable operations

## 🎯 Goal Management

### Goal Features
- **Flexible Goals**: Set any savings target
- **Progress Tracking**: Monitor goal completion
- **Goal Updates**: Modify targets as needed
- **Goal Removal**: Remove goals when not needed

### Progress Tracking
- **Current Balance**: Real-time balance tracking
- **Goal Progress**: Percentage completion
- **Time Tracking**: Creation and deposit timestamps
- **Achievement**: Goal completion celebration

## 🚨 Emergency Features

### Break Piggy Bank
- **Emergency Withdrawal**: Withdraw all funds immediately
- **No Restrictions**: Bypass normal withdrawal limits
- **Full Access**: Complete fund access
- **Urgent Needs**: Handle financial emergencies

### Withdrawal Options
- **Partial Withdrawal**: Withdraw specific amounts
- **Full Withdrawal**: Withdraw all savings
- **Emergency Withdrawal**: Break piggy bank
- **Flexible Access**: Multiple withdrawal methods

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

*This piggy bank contract demonstrates practical DeFi applications and serves as an excellent example of goal-oriented smart contract development.*
