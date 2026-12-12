import { useEffect, useState } from 'react';
import { Download, Monitor, Smartphone, X } from 'lucide-react';
import {
  downloadCustomIcoIcon,
  downloadCustomPngIcon,
  renderIconCanvas,
  type IconShapeId,
  type IconStyleId,
} from '../utils/iconExport';

interface DesktopIconModalProps {
  open: boolean;
  onClose: () => void;
  onNotify: (message: string) => void;
  isInstallable: boolean;
  isInstalled: boolean;
  onTriggerInstall: () => void;
}

const STYLE_OPTIONS: { id: IconStyleId; label: string; desc: string }[] = [
  { id: 'gouache', label: '聖誕花栗鼠仙女棒版', desc: '聖誕帽圍巾大頭上半身與星星仙女棒' },
  { id: 'classic', label: '經典民俗童話版', desc: '手繪水粉花框花栗鼠圖示' },
];

const LABEL_PRESETS = ['', '請假通知', '每日請假'];

export function DesktopIconModal({
  open,
  onClose,
  onNotify,
  isInstallable,
  isInstalled,
  onTriggerInstall,
}: DesktopIconModalProps) {
  const [style, setStyle] = useState<IconStyleId>('gouache');
  const [shape, setShape] = useState<IconShapeId>('rounded');
  const [label, setLabel] = useState('');
  const [previewUrls, setPreviewUrls] = useState<{
    rounded: string;
    square: string;
    circle: string;
  }>({ rounded: '', square: '', circle: '' });
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    Promise.all([
      renderIconCanvas({ style, shape: 'rounded', size: 256, label }),
      renderIconCanvas({ style, shape: 'square', size: 256, label }),
      renderIconCanvas({ style, shape: 'circle', size: 256, label }),
    ])
      .then(([rounded, square, circle]) => {
        if (cancelled) return;
        setPreviewUrls({
          rounded: rounded.toDataURL('image/png'),
          square: square.toDataURL('image/png'),
          circle: circle.toDataURL('image/png'),
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [open, style, label]);

  if (!open) return null;

  const baseName = `長輩請假通知_${style === 'gouache' ? '聖誕花栗鼠' : '經典花栗鼠'}`;

  const handleDownloadIco = async () => {
    setExporting(true);
    try {
      await downloadCustomIcoIcon({ style, shape, label }, `${baseName}_桌面圖示.ico`);
      onNotify('已下載 Windows 桌面圖示 (.ico，含 16–256px)！');
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadPng = async (size: number, tag: string) => {
    setExporting(true);
    try {
      await downloadCustomPngIcon(
        { style, shape, size, label },
        `${baseName}_${tag}_${size}x${size}.png`
      );
      onNotify(`已下載 ${size}×${size} PNG 圖示！`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="桌面圖示製作與下載"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl pixel-box"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-red-600 text-white px-5 py-4 border-b-4 border-gray-900 flex items-center justify-between gap-3 sticky top-0 z-10">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-yellow-300">
              桌面圖示製作與下載
            </h2>
            <p className="text-xs text-white/90">
              聖誕可愛卡通花栗鼠仙女棒（大頭上半身）· 支援 Windows、Mac、iPhone 與 Android
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉桌面圖示視窗"
            className="pixel-btn pixel-btn-yellow min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* Style switcher */}
          <div>
            <p className="text-sm font-black text-gray-900 mb-2">1. 選擇圖示風格</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STYLE_OPTIONS.map((opt) => {
                const active = style === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStyle(opt.id)}
                    className={`text-left p-3 rounded-xl border-3 border-gray-900 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#fbd000] shadow-[0_3px_0_#111827]'
                        : 'bg-gray-50 hover:bg-amber-50'
                    }`}
                  >
                    <p className="font-black text-sm text-gray-900">{opt.label}</p>
                    <p className="text-xs text-gray-700 mt-0.5">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Multi-platform live preview + shape selection */}
          <div>
            <p className="text-sm font-black text-gray-900 mb-2">
              2. 預覽並選擇匯出裁切形狀
            </p>
            <div className="grid grid-cols-3 gap-3 bg-sky-100 p-4 rounded-2xl border-2 border-gray-900">
              {(
                [
                  { id: 'rounded', title: '圓角方形', sub: 'iOS / macOS / Win' },
                  { id: 'square', title: '經典方形', sub: '完整邊框' },
                  { id: 'circle', title: '圓形圖示', sub: 'Android 桌面' },
                ] as const
              ).map((item) => {
                const active = shape === item.id;
                const url = previewUrls[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setShape(item.id)}
                    className={`flex flex-col items-center p-3 rounded-xl border-2 cursor-pointer transition-colors ${
                      active
                        ? 'bg-white border-gray-900 shadow-[0_3px_0_#111827]'
                        : 'bg-white/60 border-transparent hover:bg-white'
                    }`}
                  >
                    <div className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center mb-2">
                      {url ? (
                        <img
                          src={url}
                          alt={`${item.title}圖示預覽`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain drop-shadow-[0_3px_4px_rgba(0,0,0,0.22)]"
                        />
                      ) : (
                        <div className="w-full h-full rounded-2xl bg-[#f8f2e4] border border-amber-200" />
                      )}
                    </div>
                    <span className="text-xs sm:text-sm font-black text-gray-900">
                      {item.title}
                    </span>
                    <span className="text-[11px] text-gray-600 mt-0.5">{item.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional label ribbon */}
          <div>
            <label
              htmlFor="iconLabelInput"
              className="block text-sm font-black text-gray-900 mb-2"
            >
              3. 圖示底部標題（選填）
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="iconLabelInput"
                type="text"
                maxLength={8}
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="留空為純插畫圖示"
                className="flex-1 min-w-[160px] min-h-[42px] border-2 border-gray-900 rounded-xl px-3 py-1.5 text-sm font-bold text-gray-900 bg-white placeholder:font-normal focus:outline-none focus:ring-3 focus:ring-yellow-400"
              />
              {LABEL_PRESETS.map((preset) => (
                <button
                  key={preset || 'none'}
                  type="button"
                  onClick={() => setLabel(preset)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl border-2 border-gray-900 text-xs font-bold cursor-pointer whitespace-nowrap ${
                    label === preset
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 text-gray-900 hover:bg-yellow-100'
                  }`}
                >
                  {preset || '純插畫'}
                </button>
              ))}
            </div>
          </div>

          {/* Download buttons */}
          <div className="space-y-3">
            <p className="text-sm font-black text-gray-900">4. 下載對應裝置圖示</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={exporting}
                onClick={handleDownloadIco}
                className="pixel-btn pixel-btn-red min-h-[48px] px-4 py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Monitor className="w-4 h-4 shrink-0" />
                <span>Windows 捷徑圖示 (.ico)</span>
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={() => handleDownloadPng(512, '高清')}
                className="pixel-btn pixel-btn-yellow min-h-[48px] px-4 py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>高解析度 PNG (512×512)</span>
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={() => handleDownloadPng(180, 'iPhone')}
                className="pixel-btn pixel-btn-white min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Smartphone className="w-4 h-4 shrink-0" />
                <span>iPhone / Mac PNG (180×180)</span>
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={() => handleDownloadPng(192, 'Android')}
                className="pixel-btn pixel-btn-white min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Smartphone className="w-4 h-4 shrink-0" />
                <span>Android PNG (192×192)</span>
              </button>
            </div>

            {!isInstalled && isInstallable && (
              <button
                type="button"
                onClick={onTriggerInstall}
                className="w-full pixel-btn pixel-btn-green min-h-[46px] px-4 py-2.5 rounded-xl text-sm flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>直接安裝到桌面（自動套用此圖示）</span>
              </button>
            )}
          </div>

          {/* Setup guide */}
          <div className="bg-amber-50 rounded-xl border-2 border-gray-900 p-4 text-xs sm:text-sm text-gray-800 space-y-1.5 leading-relaxed">
            <p className="font-black text-gray-900 mb-1">如何套用到桌面捷徑？</p>
            <p>
              <strong>Windows 電腦：</strong>下載 <code>.ico</code> 後，在桌面捷徑按右鍵 →「內容」→「變更圖示」→「瀏覽」選擇檔案即可。
            </p>
            <p>
              <strong>Mac 電腦：</strong>用預覽程式打開 512×512 PNG 按 <code>⌘C</code> 複製，在檔案「取得資訊 (⌘I)」點左上角小圖示按 <code>⌘V</code> 貼上。
            </p>
            <p>
              <strong>手機主畫面：</strong>此系統已自動綁定高解析度花栗鼠圖示，使用 Safari「加入主畫面」或 Chrome「安裝應用程式」即會直接顯示。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
