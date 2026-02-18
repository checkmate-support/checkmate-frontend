import escrowAbi from './escrow-abi.json';

/**
 * CheckmateArenaEscrow Contract
 * Deployed on Base Sepolia Testnet
 * Network: Base Sepolia (Chain ID: 84532)
 * Address is read from NEXT_PUBLIC_CONTRACT_ADDRESS environment variable
 */
export const ESCROW_CONTRACT = {
  address: (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0x941f66D8B47d7A6B2ccfC64671fF55E0cD0Bc6C7') as `0x${string}`,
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
