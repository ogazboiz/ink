import type { FixedSizeBinary, ResultPayload, FixedSizeArray, Enum, Binary } from 'polkadot-api';
import type { InkDescriptors } from 'polkadot-api/ink';
type AnonymousEnum<T extends {}> = T & {
    __anonymous: true;
};
type MyTuple<T> = [T, ...T[]];
type SeparateUndefined<T> = undefined extends T ? undefined | Exclude<T, undefined> : T;
type Anonymize<T> = SeparateUndefined<T extends FixedSizeBinary<infer L> ? number extends L ? Binary : FixedSizeBinary<L> : T extends string | number | bigint | boolean | void | undefined | null | symbol | Uint8Array | Enum<any> ? T : T extends AnonymousEnum<infer V> ? Enum<V> : T extends MyTuple<any> ? {
    [K in keyof T]: T[K];
} : T extends [] ? [] : T extends FixedSizeArray<infer L, infer T> ? number extends L ? Array<T> : FixedSizeArray<L, T> : {
    [K in keyof T & string]: T[K];
}>;
type T3 = Array<string>;
type T6 = {
    "id": number;
    "title": string;
    "description": string;
    "proposal_type": Anonymize<T1>;
    "governance_params": Anonymize<T2>;
    "voting_options": Anonymize<T3>;
    "proposer": FixedSizeBinary<20>;
    "created_at": number;
    "voting_end": number;
    "execution_time": number;
    "status": Enum<{
        "Active": undefined;
        "Passed": undefined;
        "Rejected": undefined;
        "Executed": undefined;
        "Expired": undefined;
    }>;
    "vote_counts": Array<bigint>;
    "total_voters": number;
};
type T1 = Enum<{
    "Treasury": undefined;
    "Governance": undefined;
    "Technical": undefined;
    "Other": undefined;
}>;
type T2 = {
    "voting_period": Enum<{
        "ThreeDays": undefined;
        "SevenDays": undefined;
        "FourteenDays": undefined;
        "ThirtyDays": undefined;
    }>;
    "quorum_threshold": Enum<{
        "Five": undefined;
        "Ten": undefined;
        "Twenty": undefined;
        "TwentyFive": undefined;
    }>;
    "execution_delay": Enum<{
        "Immediately": undefined;
        "OneDay": undefined;
        "TwoDays": undefined;
        "SevenDays": undefined;
    }>;
};
type T7 = Array<number>;
type T8 = {
    "voter": FixedSizeBinary<20>;
    "choice": {
        "option_index": number;
        "option_text": string;
    };
    "timestamp": number;
    "weight": bigint;
};
type T0 = Enum<{
    "CouldNotReadInput": undefined;
}>;
type T4 = Enum<{
    "ProposalNotFound": undefined;
    "ProposalNotActive": undefined;
    "VotingPeriodEnded": undefined;
    "AlreadyVoted": undefined;
    "InvalidOptionIndex": undefined;
    "ProposalNotPassed": undefined;
    "ExecutionDelayNotMet": undefined;
    "InvalidVotingOptions": undefined;
    "Unauthorized": undefined;
    "QuorumNotReached": undefined;
    "TieDetected": undefined;
}>;
type T5 = ResultPayload<ResultPayload<undefined, Anonymize<T4>>, Anonymize<T0>>;
type StorageDescriptor = {
    "proposals": {
        "key": number;
        "value": Anonymize<T6>;
    };
    "votes": {
        "key": [number, FixedSizeBinary<20>];
        "value": Anonymize<T8>;
    };
    "voters": {
        "key": FixedSizeBinary<20>;
        "value": boolean;
    };
    "": {
        "key": undefined;
        "value": {
            "owner": FixedSizeBinary<20>;
            "next_proposal_id": number;
            "proposal_ids": Anonymize<T7>;
            "total_voters": number;
        };
    };
};
type MessagesDescriptor = {
    /**
     * Create a new proposal
     */
    "create_proposal": {
        "message": {
            "title": string;
            "description": string;
            "proposal_type": Anonymize<T1>;
            "governance_parameters": Anonymize<T2>;
            "voting_options": Anonymize<T3>;
        };
        "response": ResultPayload<ResultPayload<number, Anonymize<T4>>, Anonymize<T0>>;
        "mutates": true;
    };
    /**
     * Vote on a proposal
     */
    "vote": {
        "message": {
            "proposal_id": number;
            "option_index": number;
        };
        "response": Anonymize<T5>;
        "mutates": true;
    };
    /**
     * Update proposal status when voting period ends
     */
    "update_proposal_status": {
        "message": {
            "proposal_id": number;
        };
        "response": Anonymize<T5>;
        "mutates": true;
    };
    /**
     * Execute a passed proposal
     */
    "execute_proposal": {
        "message": {
            "proposal_id": number;
        };
        "response": Anonymize<T5>;
        "mutates": true;
    };
    /**
     * Register as a voter
     */
    "register_voter": {
        "message": {};
        "response": Anonymize<T5>;
        "mutates": true;
    };
    /**
     * Get a specific proposal by ID
     */
    "get_proposal": {
        "message": {
            "proposal_id": number;
        };
        "response": ResultPayload<(Anonymize<T6>) | undefined, Anonymize<T0>>;
    };
    /**
     * Get all proposal IDs
     */
    "get_all_proposal_ids": {
        "message": {};
        "response": ResultPayload<Anonymize<T7>, Anonymize<T0>>;
    };
    /**
     * Get user's vote on a specific proposal
     */
    "get_user_vote": {
        "message": {
            "proposal_id": number;
            "user": FixedSizeBinary<20>;
        };
        "response": ResultPayload<(Anonymize<T8>) | undefined, Anonymize<T0>>;
    };
    /**
     * Get contract statistics
     */
    "get_stats": {
        "message": {};
        "response": ResultPayload<FixedSizeArray<3, number>, Anonymize<T0>>;
    };
    /**
     * Get total number of registered voters
     */
    "get_total_voters": {
        "message": {};
        "response": ResultPayload<number, Anonymize<T0>>;
    };
    /**
     * Check if a proposal has reached quorum
     */
    "has_reached_quorum": {
        "message": {
            "proposal_id": number;
        };
        "response": ResultPayload<(boolean) | undefined, Anonymize<T0>>;
    };
    /**
     * Get detailed voting results for a proposal
     */
    "get_detailed_results": {
        "message": {
            "proposal_id": number;
        };
        "response": ResultPayload<(Array<[string, bigint]>) | undefined, Anonymize<T0>>;
    };
    /**
     * Get voting options for a proposal
     */
    "get_voting_options": {
        "message": {
            "proposal_id": number;
        };
        "response": ResultPayload<(Anonymize<T3>) | undefined, Anonymize<T0>>;
    };
    /**
     * Get the winning option for a proposal
     */
    "get_winning_option": {
        "message": {
            "proposal_id": number;
        };
        "response": ResultPayload<(string) | undefined, Anonymize<T0>>;
    };
    /**
     * Get contract owner
     */
    "get_owner": {
        "message": {};
        "response": ResultPayload<FixedSizeBinary<20>, Anonymize<T0>>;
    };
    /**
     * Check if an account is a registered voter
     */
    "is_voter": {
        "message": {
            "account": FixedSizeBinary<20>;
        };
        "response": ResultPayload<boolean, Anonymize<T0>>;
    };
};
type ConstructorsDescriptor = {
    /**
     * Constructor that initializes the contract with the caller as owner
     */
    "new": {
        "message": {};
        "response": ResultPayload<undefined, Anonymize<T0>>;
    };
};
type EventDescriptor = Enum<{
    /**
     * Event emitted when a new proposal is created
     */
    "ProposalCreated": {
        "proposal_id": number;
        "proposer": FixedSizeBinary<20>;
        "title": string;
        "proposal_type": Anonymize<T1>;
    };
    /**
     * Event emitted when a user casts a vote
     */
    "VoteCast": {
        "proposal_id": number;
        "voter": FixedSizeBinary<20>;
        "option_index": number;
        "option_text": string;
        "weight": bigint;
    };
    /**
     * Event emitted when a proposal status is updated
     */
    "ProposalStatusUpdated": {
        "proposal_id": number;
        "old_status": string;
        "new_status": string;
    };
    /**
     * Event emitted when a proposal is executed
     */
    "ProposalExecuted": {
        "proposal_id": number;
        "status": Enum<{
            "Active": undefined;
            "Passed": undefined;
            "Rejected": undefined;
            "Executed": undefined;
            "Expired": undefined;
        }>;
    };
    /**
     * Event emitted when a voter is registered
     */
    "VoterRegistered": {
        "voter": FixedSizeBinary<20>;
    };
}>;
export declare const descriptor: InkDescriptors<StorageDescriptor, MessagesDescriptor, ConstructorsDescriptor, EventDescriptor>;
export {};
