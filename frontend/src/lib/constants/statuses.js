import { STATUS_LABELS } from './i18n.js';

export const TASK_STATUS = {
  TO_DO: 'to_do',
  IN_PROGRESS: 'in_progress',
  TO_BE_REVIEWED: 'to_be_reviewed',
  DONE: 'done'
};

// Re-export STATUS_LABELS from i18n.js
export { STATUS_LABELS };

export const STATUS_ORDER = [
  TASK_STATUS.TO_DO,
  TASK_STATUS.IN_PROGRESS,
  TASK_STATUS.TO_BE_REVIEWED,
  TASK_STATUS.DONE
];

export const STATUS_COLORS = {
  [TASK_STATUS.TO_DO]: '#90A4AE',
  [TASK_STATUS.IN_PROGRESS]: '#42A5F5',
  [TASK_STATUS.TO_BE_REVIEWED]: '#FFA726',
  [TASK_STATUS.DONE]: '#66BB6A'
};

export const VALID_STATUSES = new Set(Object.values(TASK_STATUS));
