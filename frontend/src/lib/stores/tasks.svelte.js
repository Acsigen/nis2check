import * as repository from '../repository/storage.js';
import { TASK_STATUS } from '../constants/statuses.js';
import { nowISO } from '../utils/date.js';

// Core state - source of truth
let tasks = $state(repository.loadTasks());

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

function persistTasks() {
  repository.saveTasks(tasks);
}

// Actions
function updateTaskStatus(taskId, newStatus) {
  const task = tasks.find(t => t.id === taskId);
  if (task) {
    const oldStatus = task.status;
    task.status = newStatus;
    task.updated_at = nowISO();
    persistTasks();
    console.log(`Task ${taskId}: ${oldStatus} -> ${newStatus}`);
  }
}

function updateTaskNotes(taskId, notes) {
  const task = tasks.find(t => t.id === taskId);
  if (task) {
    task.notes = notes;
    task.updated_at = nowISO();
    persistTasks();
  }
}

function getTask(taskId) {
  return tasks.find(t => t.id === taskId) || null;
}

function setTasks(newTasks) {
  tasks.length = 0;
  tasks.push(...newTasks);
  persistTasks();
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
