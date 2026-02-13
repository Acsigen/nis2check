<script>
  import { LABELS } from '../../constants/i18n.js';

  let { currentPath, navigate } = $props();

  const navItems = [
    { path: '/dashboard', label: LABELS.dashboard },
    { path: '/list', label: LABELS.listView },
    { path: '/kanban', label: LABELS.kanban }
  ];

  function handleNav(e, path) {
    e.preventDefault();
    navigate(path);
  }
</script>

<nav class="nav" aria-label="Navigare principală">
  {#each navItems as item}
    <a
      href={item.path}
      class="nav-link"
      class:active={currentPath === item.path}
      onclick={(e) => handleNav(e, item.path)}
    >
      {item.label}
    </a>
  {/each}
</nav>

<style>
  .nav {
    display: flex;
    gap: var(--space-xs);
  }

  .nav-link {
    padding: var(--space-xs) var(--space-md);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
    font-weight: 500;
    color: var(--color-gray-800);
    text-decoration: none;
    transition: var(--transition-color);
    white-space: nowrap;
    letter-spacing: 0.25px;
    position: relative;
  }

  .nav-link::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: var(--space-md);
    right: var(--space-md);
    height: 2px;
    background: var(--color-black);
    transform: scaleX(0);
    transition: transform 200ms cubic-bezier(0.4, 0.0, 0.2, 1);
  }

  .nav-link:hover {
    background: var(--color-gray-100);
    color: var(--color-black);
    text-decoration: none;
  }

  .nav-link.active {
    color: var(--color-black);
    background: var(--color-gray-100);
    font-weight: 600;
  }

  .nav-link.active::after {
    transform: scaleX(1);
  }

  @media (max-width: 767px) {
    .nav {
      display: none;
    }
  }
</style>
