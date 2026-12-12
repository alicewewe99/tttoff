import type { LeaveFormState, SavedNoticeRecord } from '../types/leave';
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
    attendance: [{ id: createRowId(), name: '', status: '整天休息' }],
    bus: [{ id: createRowId(), name: '', status: '整天不用載' }],
    meal: [{ id: createRowId(), name: '', type: '吃稀飯', custom: '' }],
    notes: [{ id: createRowId(), name: '', reason: '' }],
  };
}

export function loadDraft(): LeaveFormState {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return createEmptyForm();
    const parsed = JSON.parse(raw) as Partial<LeaveFormState>;
    if (!parsed || typeof parsed !== 'object') return createEmptyForm();

    return {
      dateIso: typeof parsed.dateIso === 'string' && parsed.dateIso ? parsed.dateIso : getOffsetDateIso(0),
      caseName: typeof parsed.caseName === 'string' ? parsed.caseName : '',
      attendance: Array.isArray(parsed.attendance) ? parsed.attendance : createEmptyForm().attendance,
      bus: Array.isArray(parsed.bus) ? parsed.bus : createEmptyForm().bus,
      meal: Array.isArray(parsed.meal) ? parsed.meal : createEmptyForm().meal,
      notes: Array.isArray(parsed.notes) ? parsed.notes : createEmptyForm().notes,
    };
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
    return Array.isArray(parsed) ? (parsed as SavedNoticeRecord[]) : [];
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
