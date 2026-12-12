import type { RefObject } from 'react';
import { BookmarkPlus, Check, Copy, Download, FileText } from 'lucide-react';
import type { CollectedLeaveData } from '../types/leave';

export type PreviewTab = 'text' | 'image';

interface NoticePreviewPanelProps {
  sectionRef: RefObject<HTMLElement | null>;
  activeTab: PreviewTab;
  onChangeTab: (tab: PreviewTab) => void;
  collected: CollectedLeaveData;
  noticeText: string;
  cardImageUrl: string;
  justCopied: boolean;
  onCopyText: () => void;
  onDownloadText: () => void;
  onDownloadImage: () => void;
  onSaveSnapshot: () => void;
}

export function NoticePreviewPanel({
  sectionRef,
  activeTab,
  onChangeTab,
  collected,
  noticeText,
  cardImageUrl,
  justCopied,
  onCopyText,
  onDownloadText,
  onDownloadImage,
  onSaveSnapshot,
}: NoticePreviewPanelProps) {
  return (
    <section
      ref={sectionRef}
      aria-label="即時輸出預覽"
      className="bg-white rounded-2xl p-5 sm:p-6 pixel-box-framed"
    >
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="text-lg font-black text-gray-900">即時通知預覽</h2>
        <button
          type="button"
          onClick={onSaveSnapshot}
          className="text-xs font-bold text-gray-700 hover:text-gray-950 underline underline-offset-4 flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <BookmarkPlus className="w-3.5 h-3.5" />
          <span>儲存紀錄</span>
        </button>
      </div>

      <p className="text-xs text-gray-600 font-medium mb-4 tabular-nums">
        出席 {collected.attendance.length}
        <span aria-hidden="true" className="mx-1.5">·</span>
        交通車 {collected.bus.length}
        <span aria-hidden="true" className="mx-1.5">·</span>
        伙食 {collected.meal.length}
        <span aria-hidden="true" className="mx-1.5">·</span>
        備註 {collected.notes.length}
      </p>

      {/* Segmented switch */}
      <div
        role="tablist"
        aria-label="預覽格式切換"
        className="grid grid-cols-2 gap-1.5 p-1.5 bg-gray-100 rounded-xl border-2 border-gray-900 mb-4"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'text'}
          onClick={() => onChangeTab('text')}
          className={`min-h-[40px] rounded-lg text-sm font-black transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'text'
              ? 'bg-[#fbd000] text-gray-900 border-2 border-gray-900 shadow-[0_2px_0_#111827]'
              : 'text-gray-700 hover:text-gray-900'
          }`}
        >
          文字格式
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'image'}
          onClick={() => onChangeTab('image')}
          className={`min-h-[40px] rounded-lg text-sm font-black transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'image'
              ? 'bg-red-600 text-white border-2 border-gray-900 shadow-[0_2px_0_#111827]'
              : 'text-gray-700 hover:text-gray-900'
          }`}
        >
          瑪利歐圖卡
        </button>
      </div>

      {activeTab === 'text' ? (
        <div role="tabpanel" className="space-y-3">
          <textarea
            aria-label="產生的請假通知文字"
            value={noticeText}
            readOnly
            rows={13}
            className="w-full border-2 border-gray-900 rounded-xl p-3.5 font-mono text-sm leading-relaxed bg-gray-50 text-gray-900 focus:outline-none resize-y"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onCopyText}
              className="pixel-btn pixel-btn-yellow min-h-[44px] px-3 py-2 rounded-xl text-sm flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              {justCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{justCopied ? '已複製' : '複製文字'}</span>
            </button>
            <button
              type="button"
              onClick={onDownloadText}
              className="pixel-btn pixel-btn-blue min-h-[44px] px-3 py-2 rounded-xl text-sm flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <FileText className="w-4 h-4" />
              <span>下載 TXT</span>
            </button>
          </div>
        </div>
      ) : (
        <div role="tabpanel" className="space-y-3">
          <div className="rounded-xl border-2 border-gray-900 bg-sky-100 p-2 flex justify-center overflow-hidden">
            {cardImageUrl ? (
              <img
                src={cardImageUrl}
                alt="瑪利歐風格長輩請假通知圖卡預覽"
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-lg block"
              />
            ) : (
              <div className="py-16 text-sm font-bold text-gray-600">
                正在繪製圖卡預覽...
              </div>
            )}
          </div>
          <p className="text-xs text-gray-600 text-center">
            2 倍高解析度輸出並支援自動換行；手機可直接長按圖片儲存或分享。
          </p>
          <button
            type="button"
            onClick={onDownloadImage}
            className="w-full pixel-btn pixel-btn-green min-h-[46px] px-4 py-2.5 rounded-xl text-sm sm:text-base flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>下載 PNG 圖卡</span>
          </button>
        </div>
      )}
    </section>
  );
}
