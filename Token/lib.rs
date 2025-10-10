#![cfg_attr(not(feature = "std"), no_std, no_main)]

#[ink::contract]
mod Token {
    use ink::prelude::vec::Vec;
    use ink::storage::Mapping;

    /// Event emitted when a token transfer occurs
    #[ink(event)]
    pub struct Transfer {
        #[ink(topic)]
        from: Option<AccountId>,
        #[ink(topic)]
        to: Option<AccountId>,
        value: Balance,
    }

    /// Event emitted when an approval occurs
    #[ink(event)]
    pub struct Approval {
        #[ink(topic)]
        owner: AccountId,
        #[ink(topic)]
        spender: AccountId,
        value: Balance,
    }

    /// Event emitted when tokens are burned
    #[ink(event)]
    pub struct Burn {
        #[ink(topic)]
        from: AccountId,
        value: Balance,
    }

    /// Event emitted when contract is paused
    #[ink(event)]
    pub struct Paused {
        #[ink(topic)]
        by: AccountId,
    }

    /// Event emitted when contract is unpaused
    #[ink(event)]
    pub struct Unpaused {
        #[ink(topic)]
        by: AccountId,
    }

    /// Event emitted when an address is blacklisted
    #[ink(event)]
    pub struct Blacklisted {
        #[ink(topic)]
        account: AccountId,
    }

    /// Event emitted when an address is removed from blacklist
    #[ink(event)]
    pub struct RemovedFromBlacklist {
        #[ink(topic)]
        account: AccountId,
    }

    #[derive(Debug, PartialEq, Eq)]
    #[ink::scale_derive(Encode, Decode, TypeInfo)]
    pub enum Error {
        InsufficientBalance,
        InsufficientAllowance,
        Paused,
        Blacklisted,
        Unauthorized,
    }

    pub type Result<T> = core::result::Result<T, Error>;

    #[ink(storage)]
    pub struct Token {
        /// Total token supply
        total_supply: Balance,
        /// Mapping from owner to balance
        balances: Mapping<AccountId, Balance>,
        /// Mapping from (owner, spender) to allowance
        allowances: Mapping<(AccountId, AccountId), Balance>,
        /// Contract owner
        owner: AccountId,
        /// Paused state
        paused: bool,
        /// Blacklisted addresses
        blacklist: Mapping<AccountId, bool>,
    }

    impl Token {
        /// Constructor that initializes the token with initial supply
        #[ink(constructor)]
        pub fn new(initial_supply: Balance) -> Self {
            let caller = Self::env().caller();
            let mut balances = Mapping::default();
            balances.insert(caller, &initial_supply);

            Self::env().emit_event(Transfer {
                from: None,
                to: Some(caller),
                value: initial_supply,
            });

            Self {
                total_supply: initial_supply,
                balances,
                allowances: Mapping::default(),
                owner: caller,
                paused: false,
                blacklist: Mapping::default(),
            }
        }

        /// Returns the total token supply
        #[ink(message)]
        pub fn total_supply(&self) -> Balance {
            self.total_supply
        }

        /// Returns the balance of the given account
        #[ink(message)]
        pub fn balance_of(&self, owner: AccountId) -> Balance {
            self.balances.get(owner).unwrap_or(0)
        }

        /// Returns the allowance for a spender approved by an owner
        #[ink(message)]
        pub fn allowance(&self, owner: AccountId, spender: AccountId) -> Balance {
            self.allowances.get((owner, spender)).unwrap_or(0)
        }

        /// Transfers tokens from the caller to another account
        #[ink(message)]
        pub fn transfer(&mut self, to: AccountId, value: Balance) -> Result<()> {
            let from = self.env().caller();
            self.transfer_from_to(&from, &to, value)?;
            Ok(())
        }

        /// Approves a spender to spend tokens on behalf of the caller
        #[ink(message)]
        pub fn approve(&mut self, spender: AccountId, value: Balance) -> Result<()> {
            let owner = self.env().caller();
            self.allowances.insert((owner, spender), &value);

            self.env().emit_event(Approval {
                owner,
                spender,
                value,
            });

            Ok(())
        }

        /// Transfers tokens from one account to another using allowance
        #[ink(message)]
        pub fn transfer_from(
            &mut self,
            from: AccountId,
            to: AccountId,
            value: Balance,
        ) -> Result<()> {
            let caller = self.env().caller();
            let allowance = self.allowance(from, caller);

            if allowance < value {
                return Err(Error::InsufficientAllowance);
            }

            self.transfer_from_to(&from, &to, value)?;
            self.allowances.insert((from, caller), &allowance.saturating_sub(value));

            Ok(())
        }

        /// Burns tokens from the caller's balance
        #[ink(message)]
        pub fn burn(&mut self, value: Balance) -> Result<()> {
            let caller = self.env().caller();
            let balance = self.balance_of(caller);

            if balance < value {
                return Err(Error::InsufficientBalance);
            }

            self.balances.insert(caller, &balance.saturating_sub(value));
            self.total_supply = self.total_supply.saturating_sub(value);

            self.env().emit_event(Burn {
                from: caller,
                value,
            });

            self.env().emit_event(Transfer {
                from: Some(caller),
                to: None,
                value,
            });

            Ok(())
        }

        /// Pauses the contract (only owner)
        #[ink(message)]
        pub fn pause(&mut self) -> Result<()> {
            let caller = self.env().caller();
            if caller != self.owner {
                return Err(Error::Unauthorized);
            }

            self.paused = true;

            self.env().emit_event(Paused { by: caller });

            Ok(())
        }

        /// Unpauses the contract (only owner)
        #[ink(message)]
        pub fn unpause(&mut self) -> Result<()> {
            let caller = self.env().caller();
            if caller != self.owner {
                return Err(Error::Unauthorized);
            }

            self.paused = false;

            self.env().emit_event(Unpaused { by: caller });

            Ok(())
        }

        /// Returns whether the contract is paused
        #[ink(message)]
        pub fn is_paused(&self) -> bool {
            self.paused
        }

        /// Adds an address to the blacklist (only owner)
        #[ink(message)]
        pub fn blacklist_address(&mut self, account: AccountId) -> Result<()> {
            let caller = self.env().caller();
            if caller != self.owner {
                return Err(Error::Unauthorized);
            }

            self.blacklist.insert(account, &true);

            self.env().emit_event(Blacklisted { account });

            Ok(())
        }

        /// Removes an address from the blacklist (only owner)
        #[ink(message)]
        pub fn remove_from_blacklist(&mut self, account: AccountId) -> Result<()> {
            let caller = self.env().caller();
            if caller != self.owner {
                return Err(Error::Unauthorized);
            }

            self.blacklist.remove(account);

            self.env().emit_event(RemovedFromBlacklist { account });

            Ok(())
        }

        /// Checks if an address is blacklisted
        #[ink(message)]
        pub fn is_blacklisted(&self, account: AccountId) -> bool {
            self.blacklist.get(account).unwrap_or(false)
        }

        /// Batch transfer to multiple recipients
        #[ink(message)]
        pub fn batch_transfer(&mut self, recipients: Vec<(AccountId, Balance)>) -> Result<()> {
            for (to, value) in recipients {
                self.transfer(to, value)?;
            }
            Ok(())
        }

        /// Returns the contract owner
        #[ink(message)]
        pub fn owner(&self) -> AccountId {
            self.owner
        }

        /// Internal transfer function with checks
        fn transfer_from_to(
            &mut self,
            from: &AccountId,
            to: &AccountId,
            value: Balance,
        ) -> Result<()> {
            // Check if contract is paused
            if self.paused {
                return Err(Error::Paused);
            }

            // Check if sender or recipient is blacklisted
            if self.is_blacklisted(*from) || self.is_blacklisted(*to) {
                return Err(Error::Blacklisted);
            }

            let from_balance = self.balance_of(*from);
            if from_balance < value {
                return Err(Error::InsufficientBalance);
            }

            self.balances.insert(from, &from_balance.saturating_sub(value));
            let to_balance = self.balance_of(*to);
            self.balances.insert(to, &to_balance.saturating_add(value));

            self.env().emit_event(Transfer {
                from: Some(*from),
                to: Some(*to),
                value,
            });

            Ok(())
        }
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[ink::test]
        fn new_works() {
            let token = Token::new(1000);
            assert_eq!(token.total_supply(), 1000);
        }

        #[ink::test]
        fn balance_works() {
            let token = Token::new(1000);
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();
            assert_eq!(token.balance_of(accounts.alice), 1000);
            assert_eq!(token.balance_of(accounts.bob), 0);
        }

        #[ink::test]
        fn transfer_works() {
            let mut token = Token::new(1000);
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            assert_eq!(token.balance_of(accounts.alice), 1000);
            assert!(token.transfer(accounts.bob, 100).is_ok());
            assert_eq!(token.balance_of(accounts.alice), 900);
            assert_eq!(token.balance_of(accounts.bob), 100);
        }

        #[ink::test]
        fn transfer_insufficient_balance_fails() {
            let mut token = Token::new(100);
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            let result = token.transfer(accounts.bob, 200);
            assert_eq!(result, Err(Error::InsufficientBalance));
        }

        #[ink::test]
        fn approve_works() {
            let mut token = Token::new(1000);
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            assert!(token.approve(accounts.bob, 100).is_ok());
            assert_eq!(token.allowance(accounts.alice, accounts.bob), 100);
        }

        #[ink::test]
        fn transfer_from_works() {
            let mut token = Token::new(1000);
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            assert!(token.approve(accounts.bob, 100).is_ok());

            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.bob);
            assert!(token.transfer_from(accounts.alice, accounts.charlie, 50).is_ok());

            assert_eq!(token.balance_of(accounts.alice), 950);
            assert_eq!(token.balance_of(accounts.charlie), 50);
            assert_eq!(token.allowance(accounts.alice, accounts.bob), 50);
        }

        #[ink::test]
        fn burn_works() {
            let mut token = Token::new(1000);
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            assert!(token.burn(100).is_ok());
            assert_eq!(token.balance_of(accounts.alice), 900);
            assert_eq!(token.total_supply(), 900);
        }

        #[ink::test]
        fn pause_works() {
            let mut token = Token::new(1000);
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            assert!(!token.is_paused());
            assert!(token.pause().is_ok());
            assert!(token.is_paused());

            let result = token.transfer(accounts.bob, 100);
            assert_eq!(result, Err(Error::Paused));
        }

        #[ink::test]
        fn blacklist_works() {
            let mut token = Token::new(1000);
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            assert!(!token.is_blacklisted(accounts.bob));
            assert!(token.blacklist_address(accounts.bob).is_ok());
            assert!(token.is_blacklisted(accounts.bob));

            let result = token.transfer(accounts.bob, 100);
            assert_eq!(result, Err(Error::Blacklisted));
        }

        #[ink::test]
        fn batch_transfer_works() {
            let mut token = Token::new(1000);
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            let recipients = vec![
                (accounts.bob, 100),
                (accounts.charlie, 200),
            ];

            assert!(token.batch_transfer(recipients).is_ok());
            assert_eq!(token.balance_of(accounts.alice), 700);
            assert_eq!(token.balance_of(accounts.bob), 100);
            assert_eq!(token.balance_of(accounts.charlie), 200);
        }

        #[ink::test]
        fn only_owner_can_pause() {
            let mut token = Token::new(1000);
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.bob);
            let result = token.pause();
            assert_eq!(result, Err(Error::Unauthorized));
        }

        #[ink::test]
        fn only_owner_can_blacklist() {
            let mut token = Token::new(1000);
            let accounts = ink::env::test::default_accounts::<ink::env::DefaultEnvironment>();

            ink::env::test::set_caller::<ink::env::DefaultEnvironment>(accounts.bob);
            let result = token.blacklist_address(accounts.charlie);
            assert_eq!(result, Err(Error::Unauthorized));
        }
    }
}
