import contracts from '@/lib/contracts.json';
import type { Address } from 'viem';

type Entry = { StableTokenMock: Address; ShopPayment: Address };

export function getAddresses(chainId?: number): { stable: Address; shop: Address } {
  const key =
    chainId === 11155111 ? 'sepolia' :
    chainId === 31337    ? 'localhost' :
    'sepolia'; // 기본값

  const entry = (contracts as Record<string, Entry>)[key];
  return {
    stable: entry?.StableTokenMock ?? ('0x0000000000000000000000000000000000000000' as Address),
    shop:   entry?.ShopPayment     ?? ('0x0000000000000000000000000000000000000000' as Address),
  };
}
