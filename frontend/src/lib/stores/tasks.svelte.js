import * as repository from '../repository/storage.js';
import { TASK_STATUS } from '../constants/statuses.js';
import { nowISO } from '../utils/date.js';

// Core state - source of truth, initialized with empty array
let tasks = $state([]);

// Initialize data on module load
(async () => {
  tasks = await repository.loadTasks();
})();

// Derived computations
let tasksByStatus = $derived({
  [TASK_STATUS.TO_DO]: tasks.filter(t => t.status === TASK_STATUS.TO_DO),
  [TASK_STATUS.IN_PROGRESS]: tasks.filter(t => t.status === TASK_STATUS.IN_PROGRESS),
  [TASK_STATUS.TO_BE_REVIEWED]: tasks.filter(t => t.status === TASK_STATUS.TO_BE_REVIEWED),
  [TASK_STATUS.DONE]: tasks.filter(t => t.status === TASK_STATUS.DONE)
});

let stats = $derived({
  total: tasks.length,
  completed: tasks.filter(t => t.status === TASK_STATUS.DONE).length,
  percentage: tasks.length > 0
    ? Math.round(tasks.filter(t => t.status === TASK_STATUS.DONE).length / tasks.length * 100)
    : 0
});

let recentlyCompleted = $derived(
  tasks
    .filter(t => t.status === TASK_STATUS.DONE)
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 5)
);

async function persistTasks() {
  await repository.saveTasks(tasks);
}

// Finding #7: Optimistic locking with version counter
async function updateTaskStatus(taskId, newStatus) {
  const task = tasks.find(t => t.id === taskId);
  if (!task) {
    throw new Error('TASK_NOT_FOUND');
  }

  const oldStatus = task.status;
  const oldVersion = task.version || 0;
  const oldUpdatedAt = task.updated_at;

  task.status = newStatus;
  task.updated_at = nowISO();
  task.version = oldVersion + 1;

  try {
    await persistTasks();
    console.log(`Task ${taskId}: ${oldStatus} -> ${newStatus} (v${task.version})`);
  } catch (e) {
    // Rollback on failure
    task.status = oldStatus;
    task.version = oldVersion;
    task.updated_at = oldUpdatedAt;
    console.error('Failed to update task status, rolling back:', e);
    throw e;
  }
}

async function updateTaskNotes(taskId, notes) {
  const task = tasks.find(t => t.id === taskId);
  if (!task) {
    throw new Error('TASK_NOT_FOUND');
  }

  const oldNotes = task.notes;
  const oldVersion = task.version || 0;
  const oldUpdatedAt = task.updated_at;

  task.notes = notes;
  task.updated_at = nowISO();
  task.version = oldVersion + 1;

  try {
    await persistTasks();
  } catch (e) {
    // Rollback on failure
    task.notes = oldNotes;
    task.version = oldVersion;
    task.updated_at = oldUpdatedAt;
    console.error('Failed to update task notes, rolling back:', e);
    throw e;
  }
}

function getTask(taskId) {
  return tasks.find(t => t.id === taskId) || null;
}

async function setTasks(newTasks) {
  tasks.length = 0;
  tasks.push(...newTasks);
  await persistTasks();
}

export function getTaskStore() {
  return {
    get tasks() { return tasks; },
    get tasksByStatus() { return tasksByStatus; },
    get stats() { return stats; },
    get recentlyCompleted() { return recentlyCompleted; },
    updateTaskStatus,
    updateTaskNotes,
    getTask,
    setTasks
  };
}
