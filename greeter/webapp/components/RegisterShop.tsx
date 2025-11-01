'use client';

import { useState } from 'react';
import { useAccount, useChainId, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, keccak256, toBytes } from 'viem';
import type { Address } from 'viem';
import abis from '@/lib/abis.json';
import { getAddresses } from '@/lib/addresses';

export function RegisterShop() {
  const chainId = useChainId();
  const { address } = useAccount();
  const { shop } = getAddresses(chainId);
  const [shopName, setShopName] = useState('');
  const [limit, setLimit] = useState('');
  const [merchantAddress, setMerchantAddress] = useState('');
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !shopName || !limit || !merchantAddress) return;

    try {
      // Generate shopId from shop name
      const shopId = keccak256(toBytes(shopName));

      writeContract({
        address: shop as Address,
        abi: abis.shopRegistry,
        functionName: 'registerShop',
        args: [shopId, parseEther(limit), merchantAddress as Address],
      });
    } catch (error) {
      console.error('Register error:', error);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">상점 등록</h2>
      <p className="text-gray-600 mb-4">
        새로운 상점을 등록합니다. 컨트랙트 소유자만 실행할 수 있습니다.
      </p>

      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            상점 이름
          </label>
          <input
            type="text"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="예: coffee-shop-01"
            required
          />
          <p className="mt-1 text-xs text-gray-500">
            상점 이름은 고유 ID로 변환됩니다
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            월별 결제 한도 (sUSD)
          </label>
          <input
            type="number"
            step="0.01"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="예: 1000"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            상점 주인 주소
          </label>
          <input
            type="text"
            value={merchantAddress}
            onChange={(e) => setMerchantAddress(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0x..."
            required
          />
          <p className="mt-1 text-xs text-gray-500">
            결제 금액을 받을 지갑 주소
          </p>
        </div>

        <button
          type="submit"
          disabled={!address || isPending || isConfirming}
          className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {isPending || isConfirming ? '처리 중...' : '상점 등록'}
        </button>
      </form>

      {isSuccess && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
          <p className="text-green-700">✓ 상점이 성공적으로 등록되었습니다!</p>
        </div>
      )}
    </div>
  );
}
