import type {
  AttendanceRow,
  AttendanceStatus,
  LeaveFormState,
  SavedNoticeRecord,
} from '../types/leave';
import { getOffsetDateIso } from './leaveCard';

const DRAFT_KEY = 'elder-leave-draft-v1';
const HISTORY_KEY = 'elder-leave-history-v1';
const MAX_HISTORY = 15;

export function createRowId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createEmptyForm(): LeaveFormState {
  return {
    dateIso: getOffsetDateIso(0),
    caseName: '',
    attendance: [{ id: createRowId(), name: '', status: '整天請假', note: '' }],
    bus: [{ id: createRowId(), name: '', status: '整天不用載' }],
    meal: [{ id: createRowId(), name: '', type: '吃稀飯', custom: '' }],
    notes: [{ id: createRowId(), name: '', reason: '' }],
  };
}

function normalizeAttendanceStatus(raw: unknown): AttendanceStatus {
  if (raw === '上午上課' || raw === '下午上課' || raw === '自訂' || raw === '整天請假') {
    return raw;
  }
  return '整天請假';
}

export function normalizeFormState(raw: Partial<LeaveFormState> | null | undefined): LeaveFormState {
  const empty = createEmptyForm();
  if (!raw || typeof raw !== 'object') return empty;

  const attendance: AttendanceRow[] = Array.isArray(raw.attendance)
    ? raw.attendance.map((row) => ({
        id: typeof row?.id === 'string' && row.id ? row.id : createRowId(),
        name: typeof row?.name === 'string' ? row.name : '',
        status: normalizeAttendanceStatus(row?.status),
        note: typeof row?.note === 'string' ? row.note : '',
      }))
    : empty.attendance;

  return {
    dateIso: typeof raw.dateIso === 'string' && raw.dateIso ? raw.dateIso : getOffsetDateIso(0),
    caseName: typeof raw.caseName === 'string' ? raw.caseName : '',
    attendance,
    bus: Array.isArray(raw.bus) ? raw.bus : empty.bus,
    meal: Array.isArray(raw.meal) ? raw.meal : empty.meal,
    notes: Array.isArray(raw.notes) ? raw.notes : empty.notes,
  };
}

export function loadDraft(): LeaveFormState {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return createEmptyForm();
    const parsed = JSON.parse(raw) as Partial<LeaveFormState>;
    return normalizeFormState(parsed);
  } catch {
    return createEmptyForm();
  }
}

export function saveDraft(form: LeaveFormState): void {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadHistory(): SavedNoticeRecord[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as SavedNoticeRecord[]).map((item) => ({
      ...item,
      form: normalizeFormState(item.form),
    }));
  } catch {
    return [];
  }
}

export function saveHistoryRecord(record: SavedNoticeRecord): SavedNoticeRecord[] {
  const existing = loadHistory();
  const next = [record, ...existing.filter((item) => item.id !== record.id)].slice(0, MAX_HISTORY);
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function deleteHistoryRecord(id: string): SavedNoticeRecord[] {
  const next = loadHistory().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}
