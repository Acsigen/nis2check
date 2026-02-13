import './app.css';
import { mount } from 'svelte';
import App from './App.svelte';

// Finding #8: Global error handler for uncaught errors
window.addEventListener('error', (event) => {
  console.error('Uncaught error:', event.error);

  // Show user-friendly error message
  const toast = document.createElement('div');
  toast.className = 'error-toast';
  toast.textContent = 'A apărut o eroare neașteptată. Vă rugăm reîmprospătați pagina.';
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'assertive');
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 5000);
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);

  const toast = document.createElement('div');
  toast.className = 'error-toast';
  toast.textContent = 'Operațiunea a eșuat. Vă rugăm încercați din nou.';
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'assertive');
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 5000);
});

const app = mount(App, {
  target: document.getElementById('app')
});

export default app;
