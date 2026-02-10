import escrowAbi from './escrow-abi.json';

/**
 * CheckmateArenaEscrow Contract
 * Deployed on Base Sepolia Testnet
 * Network: Base Sepolia (Chain ID: 84532)
 * Verified on Basescan: https://sepolia.basescan.org/address/0x4AB3B2F79c0b1d2e6B01264Fc5e8B3971d40C763
 */
export const ESCROW_CONTRACT = {
  address: '0x4AB3B2F79c0b1d2e6B01264Fc5e8B3971d40C763' as `0x${string}`,
  abi: escrowAbi,
} as const;

/**
 * USDC Token Contract
 * Base Sepolia Testnet USDC
 */
export const USDC_CONTRACT = {
  address: '0x036CbD53842c5426634e7929541eC2318f3dCF7e' as `0x${string}`,
  abi: [
    // ERC20 Standard ABI (minimal for approve + allowance)
    {
      type: 'function',
      name: 'approve',
      inputs: [
        { name: 'spender', type: 'address' },
        { name: 'amount', type: 'uint256' },
      ],
      outputs: [{ name: '', type: 'bool' }],
      stateMutability: 'nonpayable',
    },
    {
      type: 'function',
      name: 'allowance',
      inputs: [
        { name: 'owner', type: 'address' },
        { name: 'spender', type: 'address' },
      ],
      outputs: [{ name: '', type: 'uint256' }],
      stateMutability: 'view',
    },
    {
      type: 'function',
      name: 'balanceOf',
      inputs: [{ name: 'account', type: 'address' }],
      outputs: [{ name: '', type: 'uint256' }],
      stateMutability: 'view',
    },
    {
      type: 'function',
      name: 'decimals',
      inputs: [],
      outputs: [{ name: '', type: 'uint8' }],
      stateMutability: 'view',
    },
  ] as const,
} as const;

/**
 * Contract function names for type-safe calls
 */
export const ESCROW_FUNCTIONS = {
  DEPOSIT_USDC: 'depositUSDC',
  WITHDRAW_USDC: 'withdrawUSDC',
  GET_BALANCE: 'getBalance',
  DISTRIBUTE_PRIZE: 'distributePrize',
} as const;
