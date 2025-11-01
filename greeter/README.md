# Shop Payment DApp

Sepolia 테스트넷에서 스테이블 토큰을 사용한 간단한 상점 결제 시스템입니다.

## 프로젝트 구조

```
greeter/
├── contracts/          # Solidity 스마트 컨트랙트
│   ├── StableTokenMock.sol   # 테스트용 스테이블 토큰 (sUSD)
│   └── ShopPayment.sol       # 상점 결제 시스템 (ShopRegistry)
├── scripts/            # 배포 스크립트
│   └── deploy.ts       # Sepolia 배포 스크립트
└── webapp/            # Next.js 웹 애플리케이션
    ├── app/            # Next.js 앱 라우터
    ├── components/     # React 컴포넌트
    └── lib/            # 유틸리티 및 설정
```

## 시작하기

### 1. 환경 변수 설정

`.env` 파일을 프로젝트 루트에 생성하세요:

```bash
# Sepolia RPC URL (Infura, Alchemy 등에서 발급)
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID

# MetaMask 개인 키 (0x 접두사 없이)
SEPOLIA_PRIVATE_KEY=your_private_key_here
```

### 2. 의존성 설치

```bash
# Hardhat 의존성
npm install

# Next.js 웹앱 의존성
cd webapp
npm install
cd ..
```

### 3. 컨트랙트 배포

```bash
# Sepolia 테스트넷에 배포
npx hardhat run scripts/deploy.ts --network sepolia
```

배포가 완료되면 `webapp/lib/contracts.json` 파일에 컨트랙트 주소가 자동으로 저장됩니다.

### 4. 웹앱 실행

`webapp/lib/wagmi.ts` 파일을 열어 WalletConnect Project ID를 설정하세요:
- https://cloud.walletconnect.com 에서 프로젝트를 생성하고 ID를 발급받으세요

그 다음 개발 서버를 실행하세요:

```bash
cd webapp
npm run dev
```

브라우저에서 http://localhost:3000 을 열어주세요.

## 사용 방법

### 1. 지갑 연결
- MetaMask를 Sepolia 네트워크로 전환
- 우측 상단의 "Connect Wallet" 버튼 클릭
- Sepolia 테스트 ETH 필요 (https://sepoliafaucet.com)

### 2. 토큰 민트
- "민트 토큰" 탭 선택
- 원하는 수량 입력 (예: 1000)
- "민트하기" 버튼 클릭
- 트랜잭션 승인

### 3. 상점 등록 (컨트랙트 소유자만 가능)
- "상점 등록" 탭 선택
- 상점 이름 입력 (예: "coffee-shop-01")
- 월별 결제 한도 설정 (예: 1000)
- 상점 주인의 지갑 주소 입력
- "상점 등록" 버튼 클릭

### 4. 결제하기
- "결제하기" 탭 선택
- 상점 이름 입력
- 결제 금액 입력
- **1단계**: "토큰 승인" 버튼 클릭 (컨트랙트가 토큰을 사용할 수 있도록 승인)
- **2단계**: "결제하기" 버튼 클릭 (실제 결제 실행)

## 컨트랙트 기능

### StableTokenMock (sUSD)
- `mint(address to, uint256 amount)`: 토큰 발행 (누구나 호출 가능)
- `balanceOf(address account)`: 잔액 조회
- `approve(address spender, uint256 amount)`: 토큰 사용 승인

### ShopRegistry
- `registerShop(bytes32 shopId, uint256 limit, address merchant)`: 상점 등록 (onlyOwner)
- `setLimit(bytes32 shopId, uint256 newLimit)`: 한도 변경 (onlyOwner)
- `pay(bytes32 shopId, uint256 amount)`: 결제 실행
- `getShop(bytes32 shopId)`: 상점 정보 조회

## 기술 스택

- **Smart Contracts**: Solidity 0.8.24, OpenZeppelin
- **Development**: Hardhat
- **Frontend**: Next.js 16, React 19
- **Web3**: wagmi, viem, RainbowKit
- **Styling**: TailwindCSS

## 참고사항

- 이 프로젝트는 교육 목적으로 만들어졌습니다
- Sepolia 테스트넷에서만 사용하세요
- 실제 자금을 사용하지 마세요
- 개인 키는 절대 공개하지 마세요

## 트러블슈팅

### "INVALID_MERCHANT" 오류
- 상점 주인 주소가 유효한 이더리움 주소인지 확인하세요

### "SHOP_NOT_FOUND" 오류
- 상점이 등록되어 있는지 확인하세요
- 상점 이름 철자가 정확한지 확인하세요

### "LIMIT_EXCEEDED" 오류
- 상점의 월별 한도를 초과했습니다
- 컨트랙트 소유자가 `setLimit`으로 한도를 늘려야 합니다

### "TRANSFER_FAIL" 오류
- 토큰 잔액이 충분한지 확인하세요
- 토큰 승인(approve)을 먼저 했는지 확인하세요
