#![cfg_attr(not(feature = "std"), no_std, no_main)]

#[ink::contract]
mod psp_coin {
    use ink::storage::Mapping;
    use ink::prelude::string::String;
    use ink::prelude::vec::Vec;

    #[derive(Debug, PartialEq, Eq, scale::Encode, scale::Decode)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo))]
    #[allow(clippy::cast_possible_truncation)]
    pub enum PSP22Error {
        InsufficientBalance,
        InsufficientAllowance,
        Custom(String),
    }

    #[ink::trait_definition]
    pub trait PSP22 {
        #[ink(message)]
        fn total_supply(&self) -> Balance;

        #[ink(message)]
        fn balance_of(&self, owner: AccountId) -> Balance;

        #[ink(message)]
        fn allowance(&self, owner: AccountId, spender: AccountId) -> Balance;

        #[ink(message)]
        fn transfer(&mut self, to: AccountId, value: Balance, data: Vec<u8>) -> Result<(), PSP22Error>;

        #[ink(message)]
        fn transfer_from(&mut self, from: AccountId, to: AccountId, value: Balance, data: Vec<u8>) -> Result<(), PSP22Error>;

        #[ink(message)]
        fn approve(&mut self, spender: AccountId, value: Balance) -> Result<(), PSP22Error>;

        #[ink(message)]
        fn increase_allowance(&mut self, spender: AccountId, delta_value: Balance) -> Result<(), PSP22Error>;

        #[ink(message)]
        fn decrease_allowance(&mut self, spender: AccountId, delta_value: Balance) -> Result<(), PSP22Error>;
    }

    #[ink::trait_definition]
    pub trait PSP22Metadata {
        #[ink(message)]
        fn name(&self) -> Option<String>;

        #[ink(message)]
        fn symbol(&self) -> Option<String>;

        #[ink(message)]
        fn decimals(&self) -> u8;
    }

    #[ink::trait_definition]
    pub trait PSP22Burnable {
        #[ink(message)]
        fn burn(&mut self, value: Balance) -> Result<(), PSP22Error>;
    }

    #[ink::trait_definition]
    pub trait PSP22Mintable {
        #[ink(message)]
        fn mint(&mut self, value: Balance) -> Result<(), PSP22Error>;
    }

    /// Defines the storage of your contract.
    /// Add new fields to the below struct in order
    /// to add new static storage fields to your contract.
    #[ink(storage)]
    pub struct PspCoin {
        total_supply: Balance,
        balances: Mapping<AccountId, Balance>,
        allowances: Mapping<(AccountId, AccountId), Balance>, // (owner, spender) -> allowance
        metadata: (String, String, u8),
    }

    impl PspCoin {
        /// Constructor that initializes the `bool` value to the given `init_value`.
        #[ink(constructor)]
        pub fn new() -> Self {
            todo!()
        }

        #[ink(constructor)]
        pub fn new_with_supply(total_supply: Balance) -> Self {
            todo!()
        }
    }

    impl PSP22 for PspCoin {
        #[ink(message)]
        fn total_supply(&self) -> Balance {
            self.total_supply
        }

        #[ink(message)]
        fn balance_of(&self, owner: AccountId) -> Balance {
            self.balances.get(owner).unwrap_or(0)
        }

        #[ink(message)]
        fn allowance(&self, owner: AccountId, spender: AccountId) -> Balance {
            self.allowances.get((owner, spender)).unwrap_or(0)
        }

        #[ink(message)]
        fn transfer(&mut self, to: AccountId, value: Balance, _data: Vec<u8>) -> Result<(), PSP22Error> {
            let caller = self.env().caller();

            let from_balance = self.balance_of(caller);
            let new_from_balance = from_balance.checked_sub(value)
                .ok_or(PSP22Error::InsufficientBalance)?;

            let to_balance = self.balance_of(to);
            let new_to_balance = to_balance.checked_add(value)
                .ok_or(PSP22Error::Custom(String::from("Overflow")))?;

            self.balances.insert(caller, &new_from_balance);
            self.balances.insert(to, &new_to_balance);

            Ok(())
        }

        #[ink(message)]
        fn transfer_from(&mut self, from: AccountId, to: AccountId, value: Balance, _data: Vec<u8>) -> Result<(), PSP22Error> {
            let caller = self.env().caller();

            let from_balance = self.balance_of(from);
            let new_from_balance = from_balance.checked_sub(value)
                .ok_or(PSP22Error::InsufficientBalance)?;

            if from != caller {
                let current_allowance = self.allowance(from, caller);
                let new_allowance = current_allowance.checked_sub(value)
                    .ok_or(PSP22Error::InsufficientAllowance)?;
                self.allowances.insert((from, caller), &new_allowance);
            }

            let to_balance = self.balance_of(to);
            let new_to_balance = to_balance.checked_add(value)
                .ok_or(PSP22Error::Custom(String::from("Overflow")))?;

            self.balances.insert(from, &new_from_balance);
            self.balances.insert(to, &new_to_balance);

            Ok(())
        }

        #[ink(message)]
        fn approve(&mut self, spender: AccountId, value: Balance) -> Result<(), PSP22Error> {
            let caller = self.env().caller();
            self.allowances.insert((caller, spender), &value);
            Ok(())
        }

        #[ink(message)]
        fn increase_allowance(&mut self, spender: AccountId, delta_value: Balance) -> Result<(), PSP22Error> {
            let caller = self.env().caller();
            let current_allowance = self.allowance(caller, spender);
            let new_allowance = current_allowance.checked_add(delta_value)
                .ok_or(PSP22Error::Custom(String::from("Allowance overflow")))?;
            self.allowances.insert((caller, spender), &new_allowance);
            Ok(())
        }

        #[ink(message)]
        fn decrease_allowance(&mut self, spender: AccountId, delta_value: Balance) -> Result<(), PSP22Error> {
            let caller = self.env().caller();
            let current_allowance = self.allowance(caller, spender);
            let new_allowance = current_allowance.checked_sub(delta_value)
                .ok_or(PSP22Error::InsufficientAllowance)?;
            self.allowances.insert((caller, spender), &new_allowance);
            Ok(())
        }
    }

    impl PSP22Metadata for PspCoin {
        #[ink(message)]
        fn name(&self) -> Option<String> {
            Some(self.metadata.0.clone())
        }

        #[ink(message)]
        fn symbol(&self) -> Option<String> {
            Some(self.metadata.1.clone())
        }

        #[ink(message)]
        fn decimals(&self) -> u8 {
            self.metadata.2
        }
    }

    impl PSP22Mintable for PspCoin {
        #[ink(message)]
        fn mint(&mut self, value: Balance) -> Result<(), PSP22Error> {
            let caller = self.env().caller();

            let new_supply = self.total_supply.checked_add(value)
                .ok_or(PSP22Error::Custom(String::from("Max supply exceeded")))?;

            self.total_supply = new_supply;
            let balance = self.balance_of(caller);
            let new_balance = balance.checked_add(value)
                .ok_or(PSP22Error::Custom(String::from("Balance overflow")))?;
            self.balances.insert(caller, &new_balance);

            Ok(())
        }
    }

    impl PSP22Burnable for PspCoin {
        #[ink(message)]
        fn burn(&mut self, value: Balance) -> Result<(), PSP22Error> {
            let caller = self.env().caller();

            let balance = self.balance_of(caller);
            let new_balance = balance.checked_sub(value)
                .ok_or(PSP22Error::InsufficientBalance)?;

            let new_supply = self.total_supply.checked_sub(value)
                .ok_or(PSP22Error::Custom(String::from("Supply underflow")))?;

            self.total_supply = new_supply;
            self.balances.insert(caller, &new_balance);

            Ok(())
        }
    }
}
