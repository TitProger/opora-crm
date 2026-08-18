export type LeadStatus = 'NEW' | 'IN_PROGRESS' | 'SUCCESS' | 'REJECTED';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  comment: string | null;
  source: string;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PageInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T, C = unknown> {
  status: 'success' | 'error';
  message: string;
  data: T | null;
  page?: PageInfo;
  count?: C;
}

export interface ListLeadsQuery {
  page?: number;
  limit?: number;
  offset?: number;
  sort?: string;
  name?: string;
  phone?: string;
  comment?: string;
  source?: string;
  status?: LeadStatus | '';
}

export interface CreateLeadRequest {
  name: string;
  phone: string;
  comment?: string | null;
  source: string;
  status?: LeadStatus;
}

export type UpdateLeadRequest = Partial<CreateLeadRequest>;

export const STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: 'Новая',
  IN_PROGRESS: 'В работе',
  SUCCESS: 'Успешно',
  REJECTED: 'Отказ',
};

export const STATUS_FILTERS: Array<{ key: LeadStatus | ''; label: string; countKey: string }> = [
  { key: '', label: 'Все', countKey: 'total' },
  { key: 'NEW', label: 'Новые', countKey: 'NEW' },
  { key: 'IN_PROGRESS', label: 'В работе', countKey: 'IN_PROGRESS' },
  { key: 'SUCCESS', label: 'Успешно', countKey: 'SUCCESS' },
  { key: 'REJECTED', label: 'Отказ', countKey: 'REJECTED' },
];
