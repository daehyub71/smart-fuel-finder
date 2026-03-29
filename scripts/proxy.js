/**
 * 개발용 CORS 프록시 서버
 * 브라우저에서 오피넷/카카오 API 직접 호출 시 CORS 차단 우회
 *
 * 실행: node scripts/proxy.js
 * 포트: 3001
 */
const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = 3001;

// 모든 origin 허용 (개발 전용)
app.use(cors());

// 오피넷 API 프록시
app.use('/opinet', createProxyMiddleware({
  target: 'https://www.opinet.co.kr',
  changeOrigin: true,
  pathRewrite: { '^/opinet': '/api' },
}));

// 카카오 모빌리티 API 프록시
app.use('/kakao', createProxyMiddleware({
  target: 'https://apis-navi.kakaomobility.com',
  changeOrigin: true,
  pathRewrite: { '^/kakao': '' },
}));

app.listen(PORT, () => {
  console.log(`🔀 CORS 프록시 서버 실행 중: http://localhost:${PORT}`);
  console.log(`   /opinet → https://www.opinet.co.kr/api`);
  console.log(`   /kakao  → https://apis-navi.kakaomobility.com`);
});
