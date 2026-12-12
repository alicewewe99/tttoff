import { Download, FileArchive, FileCode2, Sparkles, X } from 'lucide-react';
import { GOUACHE_ICON_FALLBACK, GOUACHE_ICON_SRC } from '../utils/iconExport';

interface PwaToolkitBarProps {
  isInstallable: boolean;
  isInstalled: boolean;
  showGuide: boolean;
  isExportingZip: boolean;
  onCloseGuide: () => void;
  onTriggerInstall: () => void;
  onOpenIconStudio: () => void;
  onDownloadPwaZip: () => void;
  onDownloadStandaloneHtml: () => void;
}

export function PwaToolkitBar({
  isInstallable,
  isInstalled,
  showGuide,
  isExportingZip,
  onCloseGuide,
  onTriggerInstall,
  onOpenIconStudio,
  onDownloadPwaZip,
  onDownloadStandaloneHtml,
}: PwaToolkitBarProps) {
  return (
    <div className="space-y-4">
      {showGuide && (
        <section
          aria-label="PWA 安裝說明"
          className="bg-amber-50 rounded-2xl p-5 pixel-box-framed"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-black text-red-700 text-base md:text-lg mb-2">
                如何將「長輩請假通知」安裝到手機或電腦桌面？
              </h2>
              <ul className="text-sm text-gray-800 space-y-1.5 font-medium list-disc pl-5 leading-relaxed">
                <li>
                  <strong className="text-blue-800">iPhone / iPad (Safari)：</strong>
                  點擊下方工具列的「分享」圖示，往下滑選擇「加入主畫面」，再點選「新增」。
                </li>
                <li>
                  <strong className="text-green-800">Android 手機 (Chrome)：</strong>
                  點擊右上角選單（⋮），選擇「安裝應用程式」或「加到主畫面」。
                </li>
                <li>
                  <strong className="text-amber-800">電腦版 (Chrome / Edge)：</strong>
                  點擊網址列右側的「安裝」圖示，即可像獨立應用程式一樣開啟。
                </li>
                <li>
                  <strong className="text-gray-900">部署自己的網路 PWA 網站：</strong>
                  點擊「網路 PWA 檔案 (.zip)」解壓縮後，將資料夾拖曳上傳至 Netlify Drop、GitHub Pages、Vercel 或任何網頁伺服器，即可讓大家以網址開啟並安裝 APP（亦提供「單機檔 (.html)」可免伺服器直接開啟）。
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={onCloseGuide}
              aria-label="關閉安裝說明"
              className="pixel-btn pixel-btn-red min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      <section className="bg-white rounded-2xl p-4 pixel-box-framed flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={onOpenIconStudio}
            title="點擊開啟桌面圖示製作與下載"
            className="shrink-0 rounded-xl border-2 border-gray-900 shadow-[2px_2px_0_#111827] overflow-hidden bg-[#f8f2e4] cursor-pointer hover:scale-[1.03] transition-transform"
          >
            <img
              src={GOUACHE_ICON_SRC}
              onError={(e) => {
                e.currentTarget.src = GOUACHE_ICON_FALLBACK;
              }}
              alt="聖誕花栗鼠仙女棒桌面圖示"
              referrerPolicy="no-referrer"
              className="w-14 h-14 object-cover block"
            />
          </button>
          <div className="min-w-0">
            <p className="font-black text-gray-900 text-sm md:text-base leading-snug">
              網路 PWA 應用程式 · 已綁定聖誕花栗鼠仙女棒圖示
            </p>
            <p className="text-xs md:text-sm text-gray-600 mt-0.5">
              可直接使用網址安裝至桌面並離線操作，或下載「網路 PWA 檔案 (.zip)」上傳部署。
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isExportingZip}
            onClick={onDownloadPwaZip}
            className="pixel-btn pixel-btn-blue min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm whitespace-nowrap shrink-0 flex items-center gap-1.5 disabled:opacity-60"
          >
            <FileArchive className="w-4 h-4" />
            <span>{isExportingZip ? '打包中...' : '網路 PWA 檔案 (.zip)'}</span>
          </button>
          <button
            type="button"
            onClick={onDownloadStandaloneHtml}
            className="pixel-btn pixel-btn-green min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <FileCode2 className="w-4 h-4" />
            <span>單機檔 (.html)</span>
          </button>
          <button
            type="button"
            onClick={onOpenIconStudio}
            className="pixel-btn pixel-btn-yellow min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>桌面圖示</span>
          </button>
          {!isInstalled && (
            <button
              type="button"
              onClick={onTriggerInstall}
              className="pixel-btn pixel-btn-red min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>{isInstallable ? '一鍵安裝 APP' : '安裝教學'}</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
