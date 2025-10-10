import { ContractDeployment, passetHub } from 'typink';
import flipper from './artifacts/flipper/flipper.json';
import governance from './artifacts/governance/governance.json';

export enum ContractId {
  FLIPPER = 'flipper',
  GOVERNANCE = 'governance',
}

export const deployments: ContractDeployment[] = [
  {
    id: ContractId.FLIPPER,
    metadata: flipper,
    network: passetHub.id,
    address: '0xad70e3fa83a3d8340e87226c54f1ac6171cd0d85',
  },
  {
    id: ContractId.GOVERNANCE,
    metadata: governance,
    network: passetHub.id,
    address: '0x0000000000000000000000000000000000000000', // Update with actual address when deployed
  },
];
