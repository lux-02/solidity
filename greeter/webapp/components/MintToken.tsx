'use client';

import { useState } from 'react';
import { useAccount, useChainId, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import type { Address } from 'viem';
import abis from '@/lib/abis.json';
import { getAddresses } from '@/lib/addresses';

export function MintToken() {
  const chainId = useChainId();
  const { address } = useAccount();
  const { stable } = getAddresses(chainId);
  const [amount, setAmount] = useState('');
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  // Read token balance
  const { data: balance } = useReadContract({
    address: stable as Address,
    abi: abis.stableToken,
    functionName: 'balanceOf',
    args: [address],
  });

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !amount) return;

    try {
      writeContract({
        address: stable as Address,
        abi: abis.stableToken,
        functionName: 'mint',
        args: [address, parseEther(amount)],
      });
    } catch (error) {
      console.error('Mint error:', error);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">스테이블 토큰 민트</h2>
      <p className="text-gray-600 mb-4">
        테스트용 sUSD 토큰을 받으세요. 이 토큰으로 상점에서 결제할 수 있습니다.
      </p>

      {address && balance !== undefined && (
        <div className="mb-4 p-3 bg-blue-50 rounded">
          <p className="text-sm text-gray-700">
            현재 잔액: <span className="font-semibold">{formatEther(balance as bigint)} sUSD</span>
          </p>
        </div>
      )}

      <form onSubmit={handleMint} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            민트할 수량
          </label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="예: 100"
            required
          />
        </div>

        <button
          type="submit"
          disabled={!address || isPending || isConfirming}
          className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {isPending || isConfirming ? '처리 중...' : '민트하기'}
        </button>
      </form>

      {isSuccess && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
          <p className="text-green-700">✓ 토큰이 성공적으로 민트되었습니다!</p>
        </div>
      )}
    </div>
  );
}
