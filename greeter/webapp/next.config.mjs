/** @type {import('next').NextConfig} */
const nextConfig = {
  // Turbopack 기본 사용. 충돌 방지를 위해 명시
  turbopack: {},
  // webpack 커스텀 사용 중이면 일단 주석 처리 (Turbopack과 충돌)
  // webpack: (config) => config,
};

export default nextConfig;
