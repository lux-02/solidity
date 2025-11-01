'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useState } from 'react';
import { MintToken } from '@/components/MintToken';
import { RegisterShop } from '@/components/RegisterShop';
import { PayShop } from '@/components/PayShop';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'mint' | 'register' | 'pay'>('mint');

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Shop Payment DApp</h1>
          <ConnectButton />
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex space-x-4 mb-6 border-b">
            <button
              onClick={() => setActiveTab('mint')}
              className={`pb-2 px-4 ${
                activeTab === 'mint'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500'
              }`}
            >
              민트 토큰
            </button>
            <button
              onClick={() => setActiveTab('register')}
              className={`pb-2 px-4 ${
                activeTab === 'register'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500'
              }`}
            >
              상점 등록
            </button>
            <button
              onClick={() => setActiveTab('pay')}
              className={`pb-2 px-4 ${
                activeTab === 'pay'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500'
              }`}
            >
              결제하기
            </button>
          </div>

          <div>
            {activeTab === 'mint' && <MintToken />}
            {activeTab === 'register' && <RegisterShop />}
            {activeTab === 'pay' && <PayShop />}
          </div>
        </div>

        <div className="mt-6 text-sm text-gray-500 text-center">
          <p>Sepolia 테스트넷에 연결되어 있는지 확인하세요</p>
          <p className="mt-2">
            테스트 ETH 필요:
            <a
              href="https://sepoliafaucet.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline ml-1"
            >
              Sepolia Faucet
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
