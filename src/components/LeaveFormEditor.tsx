import { Copy, Image, Plus, Trash2, Users } from 'lucide-react';
import {
  ATTENDANCE_BATCH_OPTIONS,
  ATTENDANCE_OPTIONS,
  BUS_OPTIONS,
  MEAL_OPTIONS,
  type AttendanceStatus,
  type BusStatus,
  type LeaveFormState,
  type MealType,
} from '../types/leave';
import { formatLeaveDate, getOffsetDateIso } from '../utils/leaveCard';

interface LeaveFormEditorProps {
  form: LeaveFormState;
  hasNamedAttendance: boolean;
  onChangeDate: (dateIso: string) => void;
  onChangeCaseName: (caseName: string) => void;
  onAddAttendance: () => void;
  onUpdateAttendance: (
    id: string,
    patch: { name?: string; status?: AttendanceStatus; note?: string }
  ) => void;
  onRemoveAttendance: (id: string) => void;
  onBatchAttendance: (status: AttendanceStatus) => void;
  onAddBus: () => void;
  onUpdateBus: (id: string, patch: { name?: string; status?: BusStatus }) => void;
  onRemoveBus: (id: string) => void;
  onBatchBus: (status: BusStatus) => void;
  onSyncNamesToBus: () => void;
  onAddMeal: () => void;
  onUpdateMeal: (id: string, patch: { name?: string; type?: MealType; custom?: string }) => void;
  onRemoveMeal: (id: string) => void;
  onSyncNamesToMeal: () => void;
  onAddNote: () => void;
  onUpdateNote: (id: string, patch: { name?: string; reason?: string }) => void;
  onRemoveNote: (id: string) => void;
  onGenerateText: () => void;
  onGenerateImage: () => void;
}

const DATE_SHORTCUTS = [
  { label: '昨天', offset: -1 },
  { label: '今天', offset: 0 },
  { label: '明天', offset: 1 },
];

export function LeaveFormEditor({
  form,
  hasNamedAttendance,
  onChangeDate,
  onChangeCaseName,
  onAddAttendance,
  onUpdateAttendance,
  onRemoveAttendance,
  onBatchAttendance,
  onAddBus,
  onUpdateBus,
  onRemoveBus,
  onBatchBus,
  onSyncNamesToBus,
  onAddMeal,
  onUpdateMeal,
  onRemoveMeal,
  onSyncNamesToMeal,
  onAddNote,
  onUpdateNote,
  onRemoveNote,
  onGenerateText,
  onGenerateImage,
}: LeaveFormEditorProps) {
  const formattedDate = formatLeaveDate(form.dateIso);

  return (
    <div className="space-y-6">
      {/* Basic info */}
      <section className="bg-white rounded-2xl p-5 sm:p-6 pixel-box-framed">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-lg sm:text-xl font-black text-red-700">
            基本資訊與個案
          </h2>
          <div className="flex items-center gap-1.5">
            {DATE_SHORTCUTS.map((shortcut) => {
              const targetIso = getOffsetDateIso(shortcut.offset);
              const active = form.dateIso === targetIso;
              return (
                <button
                  key={shortcut.label}
                  type="button"
                  onClick={() => onChangeDate(targetIso)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg border-2 border-gray-900 text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-red-600 text-white'
                      : 'bg-yellow-50 text-gray-900 hover:bg-yellow-200'
                  }`}
                >
                  {shortcut.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="leaveDatePicker"
              className="block text-sm font-bold text-gray-800 mb-1.5"
            >
              請假日期
            </label>
            <input
              id="leaveDatePicker"
              type="date"
              value={form.dateIso}
              onChange={(e) => onChangeDate(e.target.value)}
              className="w-full min-h-[44px] border-2 border-gray-900 rounded-xl px-3 py-2 font-bold bg-yellow-50 text-gray-900 focus:outline-none focus:ring-3 focus:ring-yellow-400 cursor-pointer tabular-nums"
            />
            <p className="mt-1.5 text-sm font-black text-red-700 tabular-nums">
              {formattedDate ? `顯示格式：${formattedDate}` : '請選擇日期'}
            </p>
          </div>

          <div>
            <label
              htmlFor="caseNameInput"
              className="block text-sm font-bold text-gray-800 mb-1.5"
            >
              個案（選填）
            </label>
            <input
              id="caseNameInput"
              type="text"
              value={form.caseName}
              onChange={(e) => onChangeCaseName(e.target.value)}
              placeholder="例如：王小明 阿公"
              className="w-full min-h-[44px] border-2 border-gray-900 rounded-xl px-3 py-2 font-bold bg-white text-gray-900 placeholder:font-normal placeholder:text-gray-400 focus:outline-none focus:ring-3 focus:ring-yellow-400"
            />
          </div>
        </div>
      </section>

      {/* 1. Attendance */}
      <section className="bg-yellow-100 rounded-2xl p-5 sm:p-6 pixel-box">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h2 className="text-lg sm:text-xl font-black text-amber-900">
            1. 出席狀態
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {ATTENDANCE_BATCH_OPTIONS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => onBatchAttendance(status)}
                className={`pixel-btn min-h-[36px] text-xs px-2.5 py-1 rounded-lg whitespace-nowrap ${
                  status === '整天請假' ? 'pixel-btn-red' : 'pixel-btn-yellow'
                }`}
              >
                全選：{status}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {form.attendance.map((row, index) => (
            <div
              key={row.id}
              className="bg-white p-2.5 sm:p-3 rounded-xl border-2 border-gray-900 flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                aria-label={`出席姓名 ${index + 1}`}
                placeholder="姓名（選填）"
                value={row.name}
                onChange={(e) => onUpdateAttendance(row.id, { name: e.target.value })}
                className="border-2 border-gray-400 focus:border-gray-900 focus:outline-none px-3 py-2 min-h-[44px] rounded-lg flex-1 min-w-[120px] font-bold text-gray-900 placeholder:font-normal"
              />
              <select
                aria-label={`出席狀態 ${index + 1}`}
                value={row.status}
                onChange={(e) =>
                  onUpdateAttendance(row.id, { status: e.target.value as AttendanceStatus })
                }
                className="border-2 border-gray-400 focus:border-gray-900 focus:outline-none px-3 py-2 min-h-[44px] rounded-lg font-bold bg-yellow-50 text-gray-900 cursor-pointer"
              >
                {ATTENDANCE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                aria-label={`出席補充文字 ${index + 1}`}
                placeholder={row.status === '自訂' ? '請輸入出席說明（選填）' : '文字輸入（選填）'}
                value={row.note ?? ''}
                onChange={(e) => onUpdateAttendance(row.id, { note: e.target.value })}
                className="border-2 border-gray-400 focus:border-gray-900 focus:outline-none px-3 py-2 min-h-[44px] rounded-lg flex-1 min-w-[150px] font-bold text-gray-900 placeholder:font-normal"
              />
              <button
                type="button"
                onClick={() => onRemoveAttendance(row.id)}
                aria-label={`刪除出席列 ${index + 1}`}
                title="刪除此列"
                className="min-h-[44px] min-w-[44px] rounded-lg border-2 border-gray-900 bg-red-600 hover:bg-red-700 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onAddAttendance}
          className="mt-4 w-full min-h-[46px] pixel-btn pixel-btn-green rounded-xl py-2.5 px-4 text-sm sm:text-base flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span>新增出席名單</span>
        </button>
      </section>

      {/* 2. Transportation bus */}
      <section className="bg-blue-100 rounded-2xl p-5 sm:p-6 pixel-box">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg sm:text-xl font-black text-blue-900">
              2. 交通車接送
            </h2>
            {hasNamedAttendance && (
              <button
                type="button"
                onClick={onSyncNamesToBus}
                className="text-xs font-bold text-blue-900 underline underline-offset-4 hover:text-blue-700 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Users className="w-3.5 h-3.5" />
                <span>帶入出席姓名</span>
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {BUS_OPTIONS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => onBatchBus(status)}
                className={`pixel-btn min-h-[36px] text-xs px-2.5 py-1 rounded-lg whitespace-nowrap ${
                  status === '整天不用載' ? 'pixel-btn-red' : 'pixel-btn-blue'
                }`}
              >
                全選：{status}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {form.bus.map((row, index) => (
            <div
              key={row.id}
              className="bg-white p-2.5 sm:p-3 rounded-xl border-2 border-gray-900 flex flex-wrap sm:flex-nowrap items-center gap-2"
            >
              <input
                type="text"
                aria-label={`交通車姓名 ${index + 1}`}
                placeholder="姓名（選填）"
                value={row.name}
                onChange={(e) => onUpdateBus(row.id, { name: e.target.value })}
                className="border-2 border-gray-400 focus:border-gray-900 focus:outline-none px-3 py-2 min-h-[44px] rounded-lg flex-1 min-w-[140px] font-bold text-gray-900 placeholder:font-normal"
              />
              <select
                aria-label={`交通車狀態 ${index + 1}`}
                value={row.status}
                onChange={(e) =>
                  onUpdateBus(row.id, { status: e.target.value as BusStatus })
                }
                className="border-2 border-gray-400 focus:border-gray-900 focus:outline-none px-3 py-2 min-h-[44px] rounded-lg font-bold bg-blue-50 text-gray-900 cursor-pointer"
              >
                {BUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onRemoveBus(row.id)}
                aria-label={`刪除交通車列 ${index + 1}`}
                title="刪除此列"
                className="min-h-[44px] min-w-[44px] rounded-lg border-2 border-gray-900 bg-red-600 hover:bg-red-700 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onAddBus}
          className="mt-4 w-full min-h-[46px] pixel-btn pixel-btn-blue rounded-xl py-2.5 px-4 text-sm sm:text-base flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span>新增交通車名單</span>
        </button>
      </section>

      {/* 3. Meal preferences */}
      <section className="bg-green-100 rounded-2xl p-5 sm:p-6 pixel-box">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg sm:text-xl font-black text-green-900">
              3. 伙食需求
            </h2>
            {hasNamedAttendance && (
              <button
                type="button"
                onClick={onSyncNamesToMeal}
                className="text-xs font-bold text-green-900 underline underline-offset-4 hover:text-green-700 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Users className="w-3.5 h-3.5" />
                <span>帶入出席姓名</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-3">
          {form.meal.map((row, index) => (
            <div
              key={row.id}
              className="bg-white p-2.5 sm:p-3 rounded-xl border-2 border-gray-900 flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                aria-label={`伙食姓名 ${index + 1}`}
                placeholder="姓名（選填）"
                value={row.name}
                onChange={(e) => onUpdateMeal(row.id, { name: e.target.value })}
                className="border-2 border-gray-400 focus:border-gray-900 focus:outline-none px-3 py-2 min-h-[44px] rounded-lg flex-1 min-w-[120px] font-bold text-gray-900 placeholder:font-normal"
              />
              <select
                aria-label={`伙食類型 ${index + 1}`}
                value={row.type}
                onChange={(e) =>
                  onUpdateMeal(row.id, { type: e.target.value as MealType })
                }
                className="border-2 border-gray-400 focus:border-gray-900 focus:outline-none px-3 py-2 min-h-[44px] rounded-lg font-bold bg-green-50 text-gray-900 cursor-pointer"
              >
                {MEAL_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {row.type === '自訂' && (
                <input
                  type="text"
                  autoFocus
                  aria-label={`自訂伙食說明 ${index + 1}`}
                  placeholder="自由填寫說明"
                  value={row.custom}
                  onChange={(e) => onUpdateMeal(row.id, { custom: e.target.value })}
                  className="border-2 border-gray-400 focus:border-gray-900 focus:outline-none px-3 py-2 min-h-[44px] rounded-lg flex-1 min-w-[150px] font-bold text-gray-900 placeholder:font-normal"
                />
              )}
              <button
                type="button"
                onClick={() => onRemoveMeal(row.id)}
                aria-label={`刪除伙食列 ${index + 1}`}
                title="刪除此列"
                className="min-h-[44px] min-w-[44px] rounded-lg border-2 border-gray-900 bg-red-600 hover:bg-red-700 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onAddMeal}
          className="mt-4 w-full min-h-[46px] pixel-btn pixel-btn-green rounded-xl py-2.5 px-4 text-sm sm:text-base flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span>新增伙食名單</span>
        </button>
      </section>

      {/* 4. Notes & reasons */}
      <section className="bg-pink-100 rounded-2xl p-5 sm:p-6 pixel-box">
        <h2 className="text-lg sm:text-xl font-black text-pink-900 mb-4">
          4. 備註與原因
        </h2>

        <div className="space-y-3">
          {form.notes.map((row, index) => (
            <div
              key={row.id}
              className="bg-white p-2.5 sm:p-3 rounded-xl border-2 border-gray-900 flex flex-wrap sm:flex-nowrap items-center gap-2"
            >
              <input
                type="text"
                aria-label={`備註姓名 ${index + 1}`}
                placeholder="姓名（選填）"
                value={row.name}
                onChange={(e) => onUpdateNote(row.id, { name: e.target.value })}
                className="border-2 border-gray-400 focus:border-gray-900 focus:outline-none px-3 py-2 min-h-[44px] rounded-lg w-full sm:w-36 font-bold text-gray-900 placeholder:font-normal shrink-0"
              />
              <input
                type="text"
                aria-label={`原因備註 ${index + 1}`}
                placeholder="原因備註（例如：回診、家屬接送）"
                value={row.reason}
                onChange={(e) => onUpdateNote(row.id, { reason: e.target.value })}
                className="border-2 border-gray-400 focus:border-gray-900 focus:outline-none px-3 py-2 min-h-[44px] rounded-lg flex-1 min-w-[160px] font-bold text-gray-900 placeholder:font-normal"
              />
              <button
                type="button"
                onClick={() => onRemoveNote(row.id)}
                aria-label={`刪除備註列 ${index + 1}`}
                title="刪除此列"
                className="min-h-[44px] min-w-[44px] rounded-lg border-2 border-gray-900 bg-red-600 hover:bg-red-700 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onAddNote}
          className="mt-4 w-full min-h-[46px] pixel-btn bg-pink-600 hover:bg-pink-700 text-white rounded-xl py-2.5 px-4 text-sm sm:text-base flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span>新增備註</span>
        </button>
      </section>

      {/* Primary generation CTA row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <button
          type="button"
          onClick={onGenerateText}
          className="pixel-btn pixel-btn-yellow min-h-[56px] py-3.5 px-5 rounded-2xl text-base sm:text-lg font-black flex items-center justify-center gap-2"
        >
          <Copy className="w-5 h-5" />
          <span>產生文字並複製</span>
        </button>
        <button
          type="button"
          onClick={onGenerateImage}
          className="pixel-btn pixel-btn-red min-h-[56px] py-3.5 px-5 rounded-2xl text-base sm:text-lg font-black flex items-center justify-center gap-2"
        >
          <Image className="w-5 h-5" />
          <span>產生瑪利歐圖卡</span>
        </button>
      </div>
    </div>
  );
}
