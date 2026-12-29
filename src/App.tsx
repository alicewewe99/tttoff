import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, History, RotateCcw, WifiOff } from 'lucide-react';
import { DesktopIconModal } from './components/DesktopIconModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { LeaveFormEditor } from './components/LeaveFormEditor';
import { NoticePreviewPanel, type PreviewTab } from './components/NoticePreviewPanel';
import { PwaToolkitBar } from './components/PwaToolkitBar';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import type {
  AttendanceStatus,
  BusStatus,
  LeaveFormState,
  MealType,
  SavedNoticeRecord,
} from './types/leave';
import {
  collectLeaveData,
  copyTextToClipboard,
  formatLeaveNoticeText,
  renderMarioLeaveCard,
  summarizeLeaveData,
  triggerFileDownload,
} from './utils/leaveCard';
import {
  downloadCompletePwaZip,
  downloadStandalonePwaHtml,
} from './utils/pwaBundleExport';
import {
  clearDraft,
  createEmptyForm,
  createRowId,
  deleteHistoryRecord,
  loadDraft,
  loadHistory,
  normalizeFormState,
  saveDraft,
  saveHistoryRecord,
} from './utils/storage';

export default function App() {
  const [form, setForm] = useState<LeaveFormState>(() => loadDraft());
  const [history, setHistory] = useState<SavedNoticeRecord[]>(() => loadHistory());
  const [activeTab, setActiveTab] = useState<PreviewTab>('text');
  const [showGuide, setShowGuide] = useState(false);
  const [showIconModal, setShowIconModal] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [justCopied, setJustCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [cardImageUrl, setCardImageUrl] = useState('');

  const previewRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  const handleInstalled = useCallback(() => {
    setShowGuide(false);
    setShowIconModal(false);
    showToast('長輩請假通知 APP 已成功安裝至桌面！');
  }, [showToast]);

  const { isInstallable, isInstalled, promptInstall } = usePWAInstall(handleInstalled);
  const isOnline = useOnlineStatus();

  useEffect(() => {
    saveDraft(form);
  }, [form]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const collected = useMemo(() => collectLeaveData(form), [form]);
  const noticeText = useMemo(() => formatLeaveNoticeText(collected), [collected]);
  const hasNamedAttendance = useMemo(
    () => form.attendance.some((row) => row.name.trim().length > 0),
    [form.attendance]
  );

  useEffect(() => {
    const dataUrl = renderMarioLeaveCard(collected);
    setCardImageUrl(dataUrl);
  }, [collected]);

  const recordCurrentNotice = useCallback(
    (notifyIfSaved: boolean) => {
      const hasAnyEntry =
        Boolean(collected.caseName) ||
        collected.attendance.length > 0 ||
        collected.bus.length > 0 ||
        collected.meal.length > 0 ||
        collected.notes.length > 0;

      if (!hasAnyEntry) {
        if (notifyIfSaved) showToast('請先填寫個案或任一項名單再儲存。');
        return;
      }

      const now = new Date();
      const savedAt = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(
        now.getDate()
      ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      const snapshot: SavedNoticeRecord = {
        id: createRowId(),
        savedAt,
        dateLabel: collected.dateLabel,
        summary: summarizeLeaveData(collected),
        form: JSON.parse(JSON.stringify(form)) as LeaveFormState,
      };
      setHistory(saveHistoryRecord(snapshot));
      if (notifyIfSaved) showToast('已儲存至本機請假紀錄！');
    },
    [collected, form, showToast]
  );

  const handleCopyText = useCallback(
    async (withSave = false) => {
      const copied = await copyTextToClipboard(noticeText);
      if (withSave) {
        recordCurrentNotice(false);
      }
      if (copied) {
        setJustCopied(true);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setJustCopied(false), 2400);
        showToast('請假通知文字已複製到剪貼簿！');
      } else {
        showToast('無法自動複製，請直接長按預覽框選取複製。');
      }
    },
    [noticeText, recordCurrentNotice, showToast]
  );

  const scrollToPreviewOnMobile = useCallback(() => {
    if (window.innerWidth < 1024 && previewRef.current) {
      previewRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleGenerateText = useCallback(() => {
    setActiveTab('text');
    void handleCopyText(true);
    scrollToPreviewOnMobile();
  }, [handleCopyText, scrollToPreviewOnMobile]);

  const handleGenerateImage = useCallback(() => {
    const fresh = renderMarioLeaveCard(collected);
    setCardImageUrl(fresh);
    setActiveTab('image');
    recordCurrentNotice(false);
    showToast('已更新瑪利歐風格圖卡預覽！');
    scrollToPreviewOnMobile();
  }, [collected, recordCurrentNotice, scrollToPreviewOnMobile, showToast]);

  const handleDownloadText = useCallback(() => {
    const fileDate = form.dateIso || '請假通知';
    const blob = new Blob([noticeText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    triggerFileDownload(url, `長輩請假通知_${fileDate}.txt`, true);
    showToast('已下載 TXT 文字檔！');
  }, [form.dateIso, noticeText, showToast]);

  const handleDownloadImage = useCallback(() => {
    const dataUrl = cardImageUrl || renderMarioLeaveCard(collected);
    if (!dataUrl) return;
    const fileDate = form.dateIso || '請假通知';
    triggerFileDownload(dataUrl, `長輩請假通知_${fileDate}.png`);
    showToast('已下載高解析度 PNG 瑪利歐圖卡！');
  }, [cardImageUrl, collected, form.dateIso, showToast]);

  const handleDownloadStandaloneHtml = useCallback(async () => {
    try {
      await downloadStandalonePwaHtml();
      showToast('已下載單機 PWA 系統檔 (.html，含專屬桌面圖示)！');
    } catch {
      showToast('下載單機檔案失敗，請稍後再試。');
    }
  }, [showToast]);

  const handleDownloadPwaZip = useCallback(async () => {
    setIsExportingZip(true);
    try {
      await downloadCompletePwaZip();
      showToast('已下載網路 PWA 檔案包 (.zip，含 index.html、manifest、sw.js 與圖示)！');
    } catch {
      showToast('打包 PWA 檔案失敗，請稍後再試。');
    } finally {
      setIsExportingZip(false);
    }
  }, [showToast]);

  const handleTriggerInstall = useCallback(async () => {
    const outcome = await promptInstall();
    if (outcome === 'accepted') {
      showToast('正在為您安裝長輩請假通知 APP...');
    } else if (outcome === 'unavailable') {
      if (isInstalled) {
        showToast('目前已於獨立 APP 模式中執行。');
      } else {
        setShowIconModal(false);
        setShowGuide(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [isInstalled, promptInstall, showToast]);

  const handleResetAll = useCallback(() => {
    clearDraft();
    setForm(createEmptyForm());
    setJustCopied(false);
    showToast('已清空所有欄位並重設為今日日期。');
  }, [showToast]);

  const handleSyncNamesToBus = useCallback(() => {
    const names = form.attendance.map((r) => r.name.trim()).filter(Boolean);
    if (names.length === 0) return;
    setForm((prev) => {
      const existingNames = new Set(prev.bus.map((r) => r.name.trim()).filter(Boolean));
      const kept = prev.bus.filter((r) => r.name.trim().length > 0);
      const added = names
        .filter((name) => !existingNames.has(name))
        .map((name) => ({ id: createRowId(), name, status: '整天不用載' as BusStatus }));
      return {
        ...prev,
        bus: [...kept, ...added],
      };
    });
    showToast('已將出席姓名帶入交通車接送名單。');
  }, [form.attendance, showToast]);

  const handleSyncNamesToMeal = useCallback(() => {
    const names = form.attendance.map((r) => r.name.trim()).filter(Boolean);
    if (names.length === 0) return;
    setForm((prev) => {
      const existingNames = new Set(prev.meal.map((r) => r.name.trim()).filter(Boolean));
      const kept = prev.meal.filter((r) => r.name.trim().length > 0);
      const added = names
        .filter((name) => !existingNames.has(name))
        .map((name) => ({
          id: createRowId(),
          name,
          type: '吃稀飯' as MealType,
          custom: '',
        }));
      return {
        ...prev,
        meal: [...kept, ...added],
      };
    });
    showToast('已將出席姓名帶入伙食需求名單。');
  }, [form.attendance, showToast]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top toast banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] pointer-events-none px-4 w-full max-w-md flex justify-center"
        >
          <div className="bg-[#fbd000] text-gray-900 font-black px-5 py-2.5 rounded-xl border-4 border-gray-900 shadow-[0_5px_0_#111827] text-sm text-center">
            {toastMessage}
          </div>
        </div>
      )}

      {/* Header bar */}
      <header className="bg-red-600 border-b-8 border-gray-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <img
              src="/pwa-192x192.png"
              alt="長輩請假通知圖示"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-xl border-2 border-gray-900 shadow-[2px_2px_0_#111827] object-cover bg-[#2d3c66] shrink-0"
            />
            <h1 className="text-xl sm:text-2xl font-black tracking-wide text-yellow-300 drop-shadow-[0_3px_0_#111827] whitespace-nowrap">
              長輩請假通知
            </h1>
          </div>

          <nav
            aria-label="主要操作"
            className="flex flex-wrap items-center gap-2 shrink-0"
          >
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              className="pixel-btn pixel-btn-white min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm whitespace-nowrap shrink-0 flex items-center gap-1.5 tabular-nums"
            >
              <History className="w-4 h-4" />
              <span>{history.length > 0 ? `紀錄 (${history.length})` : '本機紀錄'}</span>
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              className="pixel-btn pixel-btn-gray min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>清空重填</span>
            </button>
            {!isInstalled && (
              <button
                type="button"
                onClick={handleTriggerInstall}
                className="pixel-btn pixel-btn-yellow min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>安裝 APP</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 space-y-6">
        <PwaToolkitBar
          isInstallable={isInstallable}
          isInstalled={isInstalled}
          showGuide={showGuide}
          isExportingZip={isExportingZip}
          onCloseGuide={() => setShowGuide(false)}
          onTriggerInstall={handleTriggerInstall}
          onOpenIconStudio={() => setShowIconModal(true)}
          onDownloadPwaZip={() => void handleDownloadPwaZip()}
          onDownloadStandaloneHtml={() => void handleDownloadStandaloneHtml()}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <LeaveFormEditor
              form={form}
              hasNamedAttendance={hasNamedAttendance}
              onChangeDate={(dateIso) => setForm((prev) => ({ ...prev, dateIso }))}
              onChangeCaseName={(caseName) => setForm((prev) => ({ ...prev, caseName }))}
              onAddAttendance={() =>
                setForm((prev) => ({
                  ...prev,
                  attendance: [
                    ...prev.attendance,
                    { id: createRowId(), name: '', status: '整天請假', note: '' },
                  ],
                }))
              }
              onUpdateAttendance={(id, patch) =>
                setForm((prev) => ({
                  ...prev,
                  attendance: prev.attendance.map((row) =>
                    row.id === id ? { ...row, ...patch } : row
                  ),
                }))
              }
              onRemoveAttendance={(id) =>
                setForm((prev) => ({
                  ...prev,
                  attendance: prev.attendance.filter((row) => row.id !== id),
                }))
              }
              onBatchAttendance={(status: AttendanceStatus) => {
                setForm((prev) => ({
                  ...prev,
                  attendance:
                    prev.attendance.length === 0
                      ? [{ id: createRowId(), name: '', status, note: '' }]
                      : prev.attendance.map((row) => ({ ...row, status })),
                }));
                showToast(`出席狀態已全部設為「${status}」`);
              }}
              onAddBus={() =>
                setForm((prev) => ({
                  ...prev,
                  bus: [...prev.bus, { id: createRowId(), name: '', status: '整天不用載' }],
                }))
              }
              onUpdateBus={(id, patch) =>
                setForm((prev) => ({
                  ...prev,
                  bus: prev.bus.map((row) => (row.id === id ? { ...row, ...patch } : row)),
                }))
              }
              onRemoveBus={(id) =>
                setForm((prev) => ({
                  ...prev,
                  bus: prev.bus.filter((row) => row.id !== id),
                }))
              }
              onBatchBus={(status: BusStatus) => {
                setForm((prev) => ({
                  ...prev,
                  bus:
                    prev.bus.length === 0
                      ? [{ id: createRowId(), name: '', status }]
                      : prev.bus.map((row) => ({ ...row, status })),
                }));
                showToast(`交通車狀態已全部設為「${status}」`);
              }}
              onSyncNamesToBus={handleSyncNamesToBus}
              onAddMeal={() =>
                setForm((prev) => ({
                  ...prev,
                  meal: [
                    ...prev.meal,
                    { id: createRowId(), name: '', type: '吃稀飯', custom: '' },
                  ],
                }))
              }
              onUpdateMeal={(id, patch) =>
                setForm((prev) => ({
                  ...prev,
                  meal: prev.meal.map((row) => (row.id === id ? { ...row, ...patch } : row)),
                }))
              }
              onRemoveMeal={(id) =>
                setForm((prev) => ({
                  ...prev,
                  meal: prev.meal.filter((row) => row.id !== id),
                }))
              }
              onSyncNamesToMeal={handleSyncNamesToMeal}
              onAddNote={() =>
                setForm((prev) => ({
                  ...prev,
                  notes: [...prev.notes, { id: createRowId(), name: '', reason: '' }],
                }))
              }
              onUpdateNote={(id, patch) =>
                setForm((prev) => ({
                  ...prev,
                  notes: prev.notes.map((row) => (row.id === id ? { ...row, ...patch } : row)),
                }))
              }
              onRemoveNote={(id) =>
                setForm((prev) => ({
                  ...prev,
                  notes: prev.notes.filter((row) => row.id !== id),
                }))
              }
              onGenerateText={handleGenerateText}
              onGenerateImage={handleGenerateImage}
            />
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-6">
            <NoticePreviewPanel
              sectionRef={previewRef}
              activeTab={activeTab}
              onChangeTab={setActiveTab}
              collected={collected}
              noticeText={noticeText}
              cardImageUrl={cardImageUrl}
              justCopied={justCopied}
              onCopyText={() => void handleCopyText(false)}
              onDownloadText={handleDownloadText}
              onDownloadImage={handleDownloadImage}
              onSaveSnapshot={() => recordCurrentNotice(true)}
            />
          </div>
        </div>
      </main>

      {/* Mario green grass footer */}
      <footer className="mt-8 bg-green-600 border-t-4 border-gray-900 py-3.5 px-4 text-center text-white text-xs font-bold">
        長輩請假通知系統 · 蘑菇冒險隊
      </footer>

      {/* Offline indicator shown only when disconnected */}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-400 text-gray-900 border-3 border-gray-900 px-3.5 py-2 text-xs font-black shadow-[0_3px_0_#111827]"
        >
          <WifiOff className="w-4 h-4" />
          <span>離線模式 — 目前使用本機快取</span>
        </div>
      )}

      {/* Desktop Icon Maker & Download Modal */}
      <DesktopIconModal
        open={showIconModal}
        onClose={() => setShowIconModal(false)}
        onNotify={showToast}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        onTriggerInstall={handleTriggerInstall}
      />

      {/* Local History Drawer */}
      <HistoryDrawer
        open={showHistory}
        records={history}
        onClose={() => setShowHistory(false)}
        onLoadRecord={(record) => {
          setForm(normalizeFormState(record.form));
          setShowHistory(false);
          showToast(`已載入 ${record.dateLabel || '先前'} 的請假紀錄。`);
        }}
        onDeleteRecord={(id) => {
          setHistory(deleteHistoryRecord(id));
          showToast('已刪除該筆本機紀錄。');
        }}
      />
    </div>
  );
}
