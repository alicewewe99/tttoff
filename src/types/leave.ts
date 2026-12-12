export type AttendanceStatus = '整天請假' | '上午上課' | '下午上課' | '自訂';
export type BusStatus = '早上不用載' | '下午不用載' | '整天不用載';
export type MealType = '初一 十五吃素' | '吃稀飯' | '吃乾飯' | '自訂';

export const ATTENDANCE_OPTIONS: { value: AttendanceStatus; label: string }[] = [
  { value: '整天請假', label: '整天請假' },
  { value: '上午上課', label: '上午上課' },
  { value: '下午上課', label: '下午上課' },
  { value: '自訂', label: '自由填寫' },
];

export const ATTENDANCE_BATCH_OPTIONS: AttendanceStatus[] = [
  '整天請假',
  '上午上課',
  '下午上課',
];

export const BUS_OPTIONS: BusStatus[] = [
  '早上不用載',
  '下午不用載',
  '整天不用載',
];

export const MEAL_OPTIONS: { value: MealType; label: string }[] = [
  { value: '初一 十五吃素', label: '初一 十五吃素' },
  { value: '吃稀飯', label: '吃稀飯' },
  { value: '吃乾飯', label: '吃乾飯' },
  { value: '自訂', label: '自由填寫' },
];

export interface AttendanceRow {
  id: string;
  name: string;
  status: AttendanceStatus;
  note: string;
}

export interface BusRow {
  id: string;
  name: string;
  status: BusStatus;
}

export interface MealRow {
  id: string;
  name: string;
  type: MealType;
  custom: string;
}

export interface NoteRow {
  id: string;
  name: string;
  reason: string;
}

export interface LeaveFormState {
  dateIso: string;
  caseName: string;
  attendance: AttendanceRow[];
  bus: BusRow[];
  meal: MealRow[];
  notes: NoteRow[];
}

export interface CollectedLeaveData {
  dateIso: string;
  dateLabel: string;
  caseName: string;
  attendance: { name: string; status: string }[];
  bus: { name: string; status: BusStatus }[];
  meal: { name: string; status: string }[];
  notes: { name: string; reason: string }[];
}

export interface SavedNoticeRecord {
  id: string;
  savedAt: string;
  dateLabel: string;
  summary: string;
  form: LeaveFormState;
}
