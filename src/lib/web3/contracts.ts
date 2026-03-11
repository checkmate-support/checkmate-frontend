import escrowAbi from './escrow-abi.json';

/**
 * CheckmateArenaEscrow Contract
 *
 * IMPORTANT: These are fallback addresses only. In production, contract addresses
 * should be fetched dynamically from the backend using useNetworkConfig() hook
 * to support network switching between mainnet and testnet.
 *
 * Usage:
 * const { data: networkConfig } = useNetworkConfig();
 * const contractAddress = networkConfig?.contractAddress;
 */
export const ESCROW_CONTRACT = {
  address: (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0x0088B015f6eBE496DaF72Cc886E58d99DB1549A3') as `0x${string}`,
  abi: escrowAbi,
} as const;

/**
 * USDC Token Contract
 *
 * IMPORTANT: This address is for Base Mainnet only. For dynamic network support,
 * use useUsdcAddress() hook to get the correct USDC address for the active network.
 */
export const USDC_CONTRACT = {
  address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' as `0x${string}`,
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
  TRANSFER_PRIZE: 'transferPrize',
} as const;
