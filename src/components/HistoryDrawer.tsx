import { RotateCcw, Trash2, X } from 'lucide-react';
import type { SavedNoticeRecord } from '../types/leave';

interface HistoryDrawerProps {
  open: boolean;
  records: SavedNoticeRecord[];
  onClose: () => void;
  onLoadRecord: (record: SavedNoticeRecord) => void;
  onDeleteRecord: (id: string) => void;
}

export function HistoryDrawer({
  open,
  records,
  onClose,
  onLoadRecord,
  onDeleteRecord,
}: HistoryDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="本機請假通知紀錄"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full border-l-4 border-gray-900 flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-red-600 text-white px-5 py-4 border-b-4 border-gray-900 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-yellow-300">本機請假紀錄</h2>
            <p className="text-xs text-white/90">僅儲存在此裝置瀏覽器（最多保留 15 筆）</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉本機紀錄"
            className="pixel-btn pixel-btn-yellow min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-sky-50">
          {records.length === 0 ? (
            <div className="bg-white rounded-2xl border-2 border-gray-900 p-8 text-center">
              <p className="font-bold text-gray-800">目前還沒有儲存的紀錄</p>
              <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                點選「產生文字並複製」、「產生瑪利歐圖卡」或「儲存紀錄」後，就會自動保存在這裡方便日後載入修改。
              </p>
            </div>
          ) : (
            records.map((record) => (
              <article
                key={record.id}
                className="bg-white rounded-xl border-2 border-gray-900 p-4 space-y-2.5 shadow-[0_3px_0_#111827]"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-black text-gray-900 text-base tabular-nums">
                    {record.dateLabel || '未指定日期'}
                  </h3>
                  <span className="text-xs text-gray-500 tabular-nums shrink-0">
                    {record.savedAt}
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-snug">{record.summary}</p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onLoadRecord(record)}
                    className="pixel-btn pixel-btn-yellow flex-1 min-h-[40px] px-3 py-1.5 rounded-lg text-xs flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>載入編輯</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRecord(record.id)}
                    aria-label="刪除此筆紀錄"
                    className="min-h-[40px] min-w-[40px] rounded-lg border-2 border-gray-900 bg-red-600 hover:bg-red-700 text-white flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
