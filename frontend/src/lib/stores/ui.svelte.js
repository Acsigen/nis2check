// UI state
let activeTaskId = $state(null);
let mobileMenuOpen = $state(false);
let searchQuery = $state('');
let confirmDialog = $state(null);
let toastMessage = $state(null);
let isLoading = $state(false); // Finding #19: Loading state for imports

// Actions
function openTaskDetail(taskId) {
  activeTaskId = taskId;
}

function closeTaskDetail() {
  activeTaskId = null;
}

function toggleMobileMenu() {
  mobileMenuOpen = !mobileMenuOpen;
}

function closeMobileMenu() {
  mobileMenuOpen = false;
}

function setSearchQuery(query) {
  searchQuery = query;
}

function showConfirmDialog(config) {
  confirmDialog = config;
}

function closeConfirmDialog() {
  confirmDialog = null;
}

function showToast(message, duration = 3000) {
  toastMessage = message;
  setTimeout(() => {
    toastMessage = null;
  }, duration);
}

function setLoading(loading) {
  isLoading = loading;
}

export function getUIStore() {
  return {
    get activeTaskId() { return activeTaskId; },
    get mobileMenuOpen() { return mobileMenuOpen; },
    get searchQuery() { return searchQuery; },
    get confirmDialog() { return confirmDialog; },
    get toastMessage() { return toastMessage; },
    get isLoading() { return isLoading; },
    openTaskDetail,
    closeTaskDetail,
    toggleMobileMenu,
    closeMobileMenu,
    setSearchQuery,
    showConfirmDialog,
    closeConfirmDialog,
    showToast,
    setLoading
  };
}
