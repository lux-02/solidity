'use client';

import { useState } from 'react';
import { useAccount, useChainId, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi';
import { parseEther, formatEther, keccak256, toBytes, maxUint256 } from 'viem';
import type { Address } from 'viem';
import abis from '@/lib/abis.json';
import { getAddresses } from '@/lib/addresses';

export function PayShop() {
  const chainId = useChainId();
  const { address } = useAccount();
  const { stable, shop } = getAddresses(chainId);
  const [shopName, setShopName] = useState('');
  const [amount, setAmount] = useState('');
  const [step, setStep] = useState<'approve' | 'pay'>('approve');
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
    onSuccess: () => {
      if (step === 'approve') {
        setStep('pay');
      }
    }
  });

  const shopId = shopName ? keccak256(toBytes(shopName)) : '0x0';

  // Read shop info
  const { data: shopInfo } = useReadContract({
    address: shop as Address,
    abi: abis.shopRegistry,
    functionName: 'getShop',
    args: [shopId],
    query: {
      enabled: shopName.length > 0,
    },
  });

  // Read token balance
  const { data: balance } = useReadContract({
    address: stable as Address,
    abi: abis.stableToken,
    functionName: 'balanceOf',
    args: [address],
  });

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) return;

    try {
      writeContract({
        address: stable as Address,
        abi: abis.stableToken,
        functionName: 'approve',
        args: [shop as Address, maxUint256],
      });
    } catch (error) {
      console.error('Approve error:', error);
    }
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !amount || !shopName) return;

    try {
      const shopId = keccak256(toBytes(shopName));

      writeContract({
        address: shop as Address,
        abi: abis.shopRegistry,
        functionName: 'pay',
        args: [shopId, parseEther(amount)],
      });
    } catch (error) {
      console.error('Pay error:', error);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">상점 결제</h2>
      <p className="text-gray-600 mb-4">
        등록된 상점에 sUSD 토큰으로 결제합니다.
      </p>

      {address && balance !== undefined && (
        <div className="mb-4 p-3 bg-blue-50 rounded">
          <p className="text-sm text-gray-700">
            현재 잔액: <span className="font-semibold">{formatEther(balance as bigint)} sUSD</span>
          </p>
        </div>
      )}

      <form onSubmit={step === 'approve' ? handleApprove : handlePay} className="space-y-4">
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
        </div>

        {shopInfo && (
          <div className="p-3 bg-gray-50 rounded space-y-1 text-sm">
            <p><span className="text-gray-600">결제 한도:</span> <span className="font-medium">{formatEther((shopInfo as any)[0])} sUSD</span></p>
            <p><span className="text-gray-600">사용 금액:</span> <span className="font-medium">{formatEther((shopInfo as any)[1])} sUSD</span></p>
            <p><span className="text-gray-600">잔여 한도:</span> <span className="font-medium text-green-600">{formatEther((shopInfo as any)[0] - (shopInfo as any)[1])} sUSD</span></p>
            <p className="text-xs text-gray-500 pt-1">상점 주인: {(shopInfo as any)[2]}</p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            결제 금액 (sUSD)
          </label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="예: 10"
            required
          />
        </div>

        {step === 'approve' && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-sm text-yellow-800">
              먼저 컨트랙트가 토큰을 사용할 수 있도록 승인해야 합니다.
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={!address || isPending || isConfirming}
          className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {isPending || isConfirming
            ? '처리 중...'
            : step === 'approve'
              ? '1단계: 토큰 승인'
              : '2단계: 결제하기'}
        </button>
      </form>

      {isSuccess && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
          <p className="text-green-700">
            {step === 'pay'
              ? '✓ 결제가 성공적으로 완료되었습니다!'
              : '✓ 승인이 완료되었습니다! 이제 결제할 수 있습니다.'}
          </p>
        </div>
      )}
    </div>
  );
}
