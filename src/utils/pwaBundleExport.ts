import { triggerFileDownload } from './leaveCard';
import { buildZipBlob, type ZipEntryInput } from './zipBuilder';

const RELATIVE_MANIFEST = JSON.stringify(
  {
    id: './',
    lang: 'zh-TW',
    name: '長輩請假通知系統 - 蘑菇冒險隊',
    short_name: '長輩請假通知',
    description: '瑪利歐蘑菇冒險風格每日長輩請假通知產生器，支援文字複製、高解析度圖卡與離線使用。',
    start_url: './index.html',
    scope: './',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    orientation: 'portrait-primary',
    background_color: '#5c94fc',
    theme_color: '#dc2626',
    categories: ['utilities', 'productivity'],
    icons: [
      {
        src: './pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: './pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: './pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: '新增今日請假通知',
        short_name: '今日請假',
        url: './index.html',
        icons: [
          {
            src: './pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
        ],
      },
    ],
  },
  null,
  2
);

const RELATIVE_SW = `const CACHE_NAME = 'elder-leave-web-pwa-v2';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.ico',
  './pwa-192x192.png',
  './pwa-512x512.png',
  './pwa-maskable-512x512.png',
  './apple-touch-icon.png',
];

const CACHEABLE_EXTERNAL_HOSTS = new Set([
  'cdn.tailwindcss.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
]);

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isExternalRuntime = CACHEABLE_EXTERNAL_HOSTS.has(url.hostname);

  if (!isSameOrigin && !isExternalRuntime) return;

  if (isExternalRuntime) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request)
            .then((response) => {
              if (response && (response.status === 200 || response.type === 'opaque')) {
                const clone = response.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(request, clone)).catch(() => {});
              }
              return response;
            })
            .catch(() => new Response('', { status: 503 }))
      )
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone)).catch(() => {});
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((cached) => {
          if (cached) return cached;
          if (request.mode === 'navigate') {
            return caches.match('./index.html') || caches.match('./');
          }
          return new Response('', { status: 503 });
        })
      )
  );
});
`;

const README_TXT = `長輩請假通知系統 — 網路 PWA 應用程式部署檔案包
==================================================

包含檔案：
- index.html                網路 PWA 主程式（支援離線、安裝 APP 與專屬桌面圖示）
- manifest.webmanifest      標準 Web App Manifest（支援 iOS / Android / 電腦安裝）
- sw.js                     網路 PWA 離線快取 Service Worker（含字型與樣式快取）
- .nojekyll                 確保上傳至 GitHub Pages 時完整提供所有靜態檔案
- pwa-192x192.png           標準 PWA 圖示（192×192）
- pwa-512x512.png           高解析度 PWA 圖示（512×512）
- pwa-maskable-512x512.png  Android 自適應安全邊距圖示（512×512）
- apple-touch-icon.png      iPhone / iPad 主畫面圖示（180×180）
- favicon.ico               Windows 桌面捷徑與瀏覽器多尺寸圖示（16 / 32 / 48 / 256px）

一、快速部署為網路 PWA（免費，手機與電腦皆可開啟安裝）：
1. 解壓縮此檔案包後，將整個資料夾拖曳至：
   - Netlify Drop：https://app.netlify.com/drop
   - Cloudflare Pages / Vercel / GitHub Pages
   - 或公司／單位自己的 HTTPS 網頁伺服器（支援放在根目錄或子資料夾）
2. 取得網址後，用手機 Safari（「分享」→「加入主畫面」）或 Chrome（「安裝應用程式」）
   即可把「長輩請假通知」安裝到桌面，無網路時也可離線使用。

二、本機電腦測試網路 PWA：
   在解壓縮後的資料夾開啟終端機執行：npx serve .
   接著開啟 http://localhost:3000 即可測試離線快取與安裝 APP。

三、純單機直接開啟（免上傳伺服器）：
   直接雙擊資料夾內的 index.html 即可在瀏覽器離線使用。
`;

export function prepareBundleIndexHtml(rawHtml: string): string {
  const staticHeadLinks = `  <link id="dynamicManifest" rel="manifest" href="./manifest.webmanifest">
  <link rel="icon" href="./favicon.ico" sizes="any">
  <link id="dynamicFavicon" rel="icon" type="image/png" sizes="192x192" href="./pwa-192x192.png">
  <link id="dynamicAppleIcon" rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">`;

  let html = rawHtml.replace(
    /<link id="dynamicManifest"[\s\S]*?<link id="dynamicAppleIcon"[^>]*>/,
    staticHeadLinks
  );

  const swRegistrationSnippet = `if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
        navigator.serviceWorker.register('./sw.js', { scope: './' }).then(() => {
          const badge = document.getElementById('pwaStatusBadge');
          if (badge && !window.matchMedia('(display-mode: standalone)').matches) {
            badge.textContent = '⚡ 網路 PWA 離線就緒';
          }
        }).catch(() => {});
      }`;

  html = html.replace(
    /if \('serviceWorker' in navigator[\s\S]*?console\.warn\('Service Worker 註冊略過:', err\);\s*\}\s*\}/,
    swRegistrationSnippet
  );

  html = html.replace(
    /const manifestLink = document\.getElementById\('dynamicManifest'\);\s*if \(manifestLink\) manifestLink\.href = manifestUrl;/,
    `const manifestLink = document.getElementById('dynamicManifest');
        if (manifestLink && window.location.protocol === 'file:') manifestLink.href = manifestUrl;`
  );

  return html;
}

async function fetchBytes(url: string): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`無法讀取檔案：${url}`);
  }
  const buffer = await response.arrayBuffer();
  return new Uint8Array(buffer);
}

export async function downloadStandalonePwaHtml(): Promise<void> {
  const response = await fetch('/standalone-leave-system.html');
  if (!response.ok) {
    throw new Error('無法讀取單機版 HTML 檔案');
  }
  const htmlText = await response.text();
  const blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerFileDownload(url, '長輩請假通知系統_PWA單機版.html', true);
}

export async function downloadCompletePwaZip(): Promise<void> {
  const encoder = new TextEncoder();
  const [
    rawHtml,
    icon192,
    icon512,
    iconMaskable,
    appleIcon,
    faviconIco,
  ] = await Promise.all([
    fetch('/standalone-leave-system.html').then((r) => {
      if (!r.ok) throw new Error('missing standalone html');
      return r.text();
    }),
    fetchBytes('/pwa-192x192.png'),
    fetchBytes('/pwa-512x512.png'),
    fetchBytes('/pwa-maskable-512x512.png'),
    fetchBytes('/apple-touch-icon.png'),
    fetchBytes('/favicon.ico'),
  ]);

  const folder = '長輩請假通知系統_網路PWA/';
  const entries: ZipEntryInput[] = [
    { name: `${folder}index.html`, data: encoder.encode(prepareBundleIndexHtml(rawHtml)) },
    { name: `${folder}manifest.webmanifest`, data: encoder.encode(RELATIVE_MANIFEST) },
    { name: `${folder}sw.js`, data: encoder.encode(RELATIVE_SW) },
    { name: `${folder}.nojekyll`, data: encoder.encode('') },
    { name: `${folder}pwa-192x192.png`, data: icon192 },
    { name: `${folder}pwa-512x512.png`, data: icon512 },
    { name: `${folder}pwa-maskable-512x512.png`, data: iconMaskable },
    { name: `${folder}apple-touch-icon.png`, data: appleIcon },
    { name: `${folder}favicon.ico`, data: faviconIco },
    { name: `${folder}使用說明.txt`, data: encoder.encode(README_TXT) },
  ];

  const zipBlob = buildZipBlob(entries);
  const url = URL.createObjectURL(zipBlob);
  triggerFileDownload(url, '長輩請假通知系統_網路PWA檔案.zip', true);
}
