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
  },
  null,
  2
);

const RELATIVE_SW = `const CACHE_NAME = 'elder-leave-pwa-bundle-v1';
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
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
`;

const README_TXT = `長輩請假通知系統 — 完整 PWA 應用程式檔案包
============================================

包含檔案：
- index.html                主程式（已綁定 manifest、離線 Service Worker 與花栗鼠圖示）
- manifest.webmanifest      PWA 應用程式設定檔（支援 iOS / Android / 電腦安裝）
- sw.js                     離線快取 Service Worker
- pwa-192x192.png           標準 PWA 圖示（192×192）
- pwa-512x512.png           高解析度 PWA 圖示（512×512）
- pwa-maskable-512x512.png  Android 自適應安全邊距圖示（512×512）
- apple-touch-icon.png      iPhone / iPad 主畫面圖示（180×180）
- favicon.ico               Windows 桌面捷徑多尺寸圖示（16 / 32 / 48 / 256px）

安裝與使用方式：
1. 免費上傳即可手機/電腦安裝為 APP：
   解壓縮後，將整個資料夾拖曳至 Netlify Drop (https://app.netlify.com/drop)
   或上傳至 GitHub Pages / Vercel，以瀏覽器開啟網址即可點選「安裝 APP」或「加入主畫面」。
2. 本機測試 PWA 離線安裝：
   在解壓縮後的資料夾開啟終端機執行：npx serve .
   接著開啟 http://localhost:3000 即可安裝。
3. 直接單機使用（免網路伺服器）：
   直接雙擊 index.html 即可開啟使用；若要自訂 Windows 桌面捷徑圖示，
   對捷徑按右鍵 →「內容」→「變更圖示」→ 選擇資料夾內的 favicon.ico 即可。
`;

function prepareBundleIndexHtml(rawHtml: string): string {
  const staticHeadLinks = `  <link rel="manifest" href="./manifest.webmanifest">
  <link rel="icon" href="./favicon.ico" sizes="any">
  <link id="dynamicFavicon" rel="icon" type="image/png" sizes="192x192" href="./pwa-192x192.png">
  <link id="dynamicAppleIcon" rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">`;

  let html = rawHtml.replace(
    /<link id="dynamicManifest"[\s\S]*?<link id="dynamicAppleIcon"[^>]*>/,
    staticHeadLinks
  );

  // Use real ./sw.js when hosted on http(s)/localhost instead of a blob URL (which Chromium rejects for SW registration)
  const swRegistrationSnippet = `      if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
        navigator.serviceWorker.register('./sw.js', { scope: './' }).then(() => {
          const badge = document.getElementById('pwaStatusBadge');
          if (badge && !window.matchMedia('(display-mode: standalone)').matches) {
            badge.textContent = '⚡ PWA 離線就緒';
          }
        }).catch(() => {});
      }`;

  html = html.replace(
    /if \('serviceWorker' in navigator[\s\S]*?console\.warn\('Service Worker 註冊略過:', err\);\s*\}\s*\}/,
    swRegistrationSnippet
  );

  // Keep the static manifest link when loaded over HTTP(S)/localhost instead of overriding it with a blob URL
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

  const folder = '長輩請假通知系統_PWA/';
  const entries: ZipEntryInput[] = [
    { name: `${folder}index.html`, data: encoder.encode(prepareBundleIndexHtml(rawHtml)) },
    { name: `${folder}manifest.webmanifest`, data: encoder.encode(RELATIVE_MANIFEST) },
    { name: `${folder}sw.js`, data: encoder.encode(RELATIVE_SW) },
    { name: `${folder}pwa-192x192.png`, data: icon192 },
    { name: `${folder}pwa-512x512.png`, data: icon512 },
    { name: `${folder}pwa-maskable-512x512.png`, data: iconMaskable },
    { name: `${folder}apple-touch-icon.png`, data: appleIcon },
    { name: `${folder}favicon.ico`, data: faviconIco },
    { name: `${folder}使用說明.txt`, data: encoder.encode(README_TXT) },
  ];

  const zipBlob = buildZipBlob(entries);
  const url = URL.createObjectURL(zipBlob);
  triggerFileDownload(url, '長輩請假通知系統_PWA完整包.zip', true);
}
