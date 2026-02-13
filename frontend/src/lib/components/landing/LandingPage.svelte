<script>
  import { getInitStore } from '../../stores/init.svelte.js';
  import { getTaskStore } from '../../stores/tasks.svelte.js';
  import { getSectionStore } from '../../stores/sections.svelte.js';
  import { fetchTemplate, enrichTemplate } from '../../services/template.js';
  import { LABELS, MESSAGES } from '../../constants/i18n.js';
  import * as repository from '../../repository/storage.js';
  import { nowISO } from '../../utils/date.js';

  let { navigate } = $props();

  const initStore = getInitStore();
  const taskStore = getTaskStore();
  const sectionStore = getSectionStore();

  async function handleStart() {
    initStore.setLoading(true);
    initStore.setError(null);

    try {
      const template = await fetchTemplate();
      const { sections, subsections, tasks } = enrichTemplate(template);

      sectionStore.setSections(sections);
      sectionStore.setSubsections(subsections);
      taskStore.setTasks(tasks);

      const metadata = {
        initialized_at: nowISO(),
        last_updated: nowISO(),
        total_tasks: tasks.length,
        completed_tasks: 0,
        template_version: '1.0.0',
        app_version: '1.0.0'
      };
      repository.saveMetadata(metadata);
      repository.saveTemplateVersion('1.0.0');

      initStore.setInitialized(true);
      navigate('/dashboard');
    } catch (e) {
      console.error('Initialization failed:', e);
      initStore.setError(MESSAGES.templateLoadError);
    } finally {
      initStore.setLoading(false);
    }
  }
</script>

<main class="landing">
  <div class="landing-container">
    <!-- Hero Section -->
    <div class="hero-section">
      <div class="logo-mark">
        <div class="logo-square"></div>
        <div class="logo-square"></div>
        <div class="logo-square"></div>
        <div class="logo-square"></div>
      </div>

      <h1 class="hero-title">{LABELS.appTitle}</h1>
      <p class="hero-subtitle">Platformă de audit pentru conformitate NIS2</p>

      <div class="description-card">
        <p>{MESSAGES.welcomeDescription}</p>
      </div>

      {#if initStore.error}
        <div class="error-message" role="alert">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM11 15H9V13H11V15ZM11 11H9V5H11V11Z" fill="currentColor"/>
          </svg>
          {initStore.error}
        </div>
      {/if}

      <button
        class="cta-button"
        onclick={handleStart}
        disabled={initStore.loading}
      >
        {#if initStore.loading}
          <span class="button-loader"></span>
          <span>Se inițializează...</span>
        {:else}
          <span>{LABELS.start}</span>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M4 10H16M16 10L11 5M16 10L11 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        {/if}
      </button>
    </div>

    <!-- Privacy Section -->
    <div class="privacy-section">
      <div class="section-header">
        <svg class="shield-icon" width="32" height="32" viewBox="0 0 32 32" fill="none">
          <path d="M16 2L4 8V14C4 21.2 9.6 27.84 16 30C22.4 27.84 28 21.2 28 14V8L16 2ZM16 15.92H26C25.36 21.52 21.52 26.48 16 28.48V16H6V9.32L16 4.56V15.92Z" fill="currentColor"/>
        </svg>
        <h2>{MESSAGES.privacyTitle}</h2>
      </div>

      <p class="privacy-intro">{MESSAGES.privacyDescription}</p>

      <ul class="privacy-features">
        <li>
          <div class="feature-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z" fill="currentColor"/>
            </svg>
          </div>
          <span>{MESSAGES.privacyPoint1}</span>
        </li>
        <li>
          <div class="feature-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z" fill="currentColor"/>
            </svg>
          </div>
          <span>{MESSAGES.privacyPoint2}</span>
        </li>
        <li>
          <div class="feature-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z" fill="currentColor"/>
            </svg>
          </div>
          <span>{MESSAGES.privacyPoint3}</span>
        </li>
      </ul>

      <div class="local-storage-badge">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="7" stroke="currentColor" stroke-width="2"/>
          <path d="M5 8L7 10L11 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>Stocare LocalStorage</span>
      </div>
    </div>
  </div>

  <!-- Disclaimer -->
  <footer class="disclaimer">
    <div class="disclaimer-content">
      <h3>{MESSAGES.disclaimerTitle}</h3>
      <p>{MESSAGES.disclaimerText}</p>
    </div>

    <div class="credits-section">
      <div class="credits-content">
        <div class="credits-text">
          <span class="credits-label">{MESSAGES.builtBy}</span>
          <a
            href="https://www.linkedin.com/in/daniel-acsinte/"
            target="_blank"
            rel="noopener noreferrer"
            class="credits-link"
          >
            <svg class="linkedin-icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" fill="currentColor"/>
            </svg>
            <span>Daniel Acsinte</span>
            <svg class="external-icon" width="12" height="12" viewBox="0 0 24 24" fill="none">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </a>
        </div>
        <p class="credits-subtitle">{MESSAGES.contactForIssues}</p>
      </div>
    </div>
  </footer>
</main>

<style>
  .landing {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background: linear-gradient(180deg, var(--color-white) 0%, var(--color-gray-50) 100%);
  }

  .landing-container {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-2xl);
    max-width: 1400px;
    margin: 0 auto;
    padding: var(--space-2xl);
    width: 100%;
    animation: fade-in 600ms ease-out;
  }

  @keyframes fade-in {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* Hero Section */
  .hero-section {
    display: flex;
    flex-direction: column;
    justify-content: center;
    animation: slide-in-left 700ms cubic-bezier(0.2, 0.0, 0, 1);
  }

  @keyframes slide-in-left {
    from {
      opacity: 0;
      transform: translateX(-40px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  .logo-mark {
    display: grid;
    grid-template-columns: repeat(2, 12px);
    gap: 4px;
    width: fit-content;
    margin-bottom: var(--space-xl);
    animation: logo-appear 800ms cubic-bezier(0.2, 0.0, 0, 1) 200ms backwards;
  }

  @keyframes logo-appear {
    from {
      opacity: 0;
      transform: scale(0.8) rotate(-5deg);
    }
    to {
      opacity: 1;
      transform: scale(1) rotate(0deg);
    }
  }

  .logo-square {
    width: 12px;
    height: 12px;
    background: var(--color-black);
    animation: square-pop 400ms cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
  }

  .logo-square:nth-child(1) { animation-delay: 300ms; }
  .logo-square:nth-child(2) { animation-delay: 350ms; }
  .logo-square:nth-child(3) { animation-delay: 400ms; }
  .logo-square:nth-child(4) { animation-delay: 450ms; }

  @keyframes square-pop {
    from {
      transform: scale(0);
    }
    to {
      transform: scale(1);
    }
  }

  .hero-title {
    font-size: 64px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -2px;
    margin-bottom: var(--space-sm);
    animation: slide-up 700ms cubic-bezier(0.2, 0.0, 0, 1) 400ms backwards;
  }

  .hero-subtitle {
    font-size: 20px;
    font-weight: 500;
    color: var(--color-gray-700);
    margin-bottom: var(--space-xl);
    letter-spacing: 0.25px;
    animation: slide-up 700ms cubic-bezier(0.2, 0.0, 0, 1) 500ms backwards;
  }

  @keyframes slide-up {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .description-card {
    background: var(--color-white);
    border: 1px solid var(--color-gray-100);
    border-radius: var(--radius-md);
    padding: var(--space-lg);
    margin-bottom: var(--space-xl);
    box-shadow: var(--elevation-2);
    animation: slide-up 700ms cubic-bezier(0.2, 0.0, 0, 1) 600ms backwards;
  }

  .description-card p {
    color: var(--color-gray-800);
    line-height: 1.65;
    margin: 0;
  }

  .error-message {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    padding: var(--space-md);
    background: #FFF3E0;
    border: 1px solid #FFB74D;
    border-radius: var(--radius-sm);
    color: #E65100;
    font-size: var(--font-size-sm);
    margin-bottom: var(--space-lg);
    animation: shake 400ms ease;
  }

  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-8px); }
    75% { transform: translateX(8px); }
  }

  .cta-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-sm);
    padding: 0 var(--space-xl);
    height: 56px;
    background: var(--color-black);
    color: var(--color-white);
    border: none;
    border-radius: var(--radius-sm);
    font-family: var(--font-family);
    font-size: 18px;
    font-weight: 600;
    letter-spacing: 0.5px;
    cursor: pointer;
    box-shadow: var(--elevation-3);
    transition: all var(--transition-emphasized);
    position: relative;
    overflow: hidden;
    animation: slide-up 700ms cubic-bezier(0.2, 0.0, 0, 1) 700ms backwards;
  }

  .cta-button::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 50%;
    transform: translate(-50%, -50%);
    transition: width 600ms ease, height 600ms ease;
  }

  .cta-button:hover:not(:disabled)::before {
    width: 300px;
    height: 300px;
  }

  .cta-button:hover:not(:disabled) {
    box-shadow: var(--elevation-5);
    transform: translateY(-2px);
  }

  .cta-button:active:not(:disabled) {
    transform: translateY(0);
    box-shadow: var(--elevation-2);
  }

  .cta-button:disabled {
    background: var(--color-gray-200);
    color: var(--color-gray-400);
    cursor: not-allowed;
    box-shadow: none;
  }

  .button-loader {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top-color: var(--color-white);
    border-radius: 50%;
    animation: spin 600ms linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  /* Privacy Section */
  .privacy-section {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: var(--space-xl);
    background: var(--color-white);
    border: 1px solid var(--color-gray-100);
    border-radius: var(--radius-lg);
    box-shadow: var(--elevation-3);
    animation: slide-in-right 700ms cubic-bezier(0.2, 0.0, 0, 1);
  }

  @keyframes slide-in-right {
    from {
      opacity: 0;
      transform: translateX(40px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  .section-header {
    display: flex;
    align-items: center;
    gap: var(--space-md);
    margin-bottom: var(--space-lg);
  }

  .shield-icon {
    color: var(--color-black);
    animation: shield-bounce 1000ms ease 800ms backwards;
  }

  @keyframes shield-bounce {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.1); }
  }

  .section-header h2 {
    font-size: 28px;
    font-weight: 700;
    letter-spacing: -0.5px;
    margin: 0;
  }

  .privacy-intro {
    color: var(--color-gray-800);
    line-height: 1.65;
    margin-bottom: var(--space-lg);
    padding-bottom: var(--space-lg);
    border-bottom: 1px solid var(--color-gray-100);
  }

  .privacy-features {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-md);
    margin-bottom: var(--space-xl);
  }

  .privacy-features li {
    display: flex;
    align-items: center;
    gap: var(--space-md);
    padding: var(--space-md);
    background: var(--color-gray-50);
    border-radius: var(--radius-sm);
    transition: all var(--transition-normal);
    animation: feature-appear 500ms ease backwards;
  }

  .privacy-features li:nth-child(1) { animation-delay: 900ms; }
  .privacy-features li:nth-child(2) { animation-delay: 1000ms; }
  .privacy-features li:nth-child(3) { animation-delay: 1100ms; }

  @keyframes feature-appear {
    from {
      opacity: 0;
      transform: translateX(20px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  .privacy-features li:hover {
    background: var(--color-white);
    box-shadow: var(--elevation-2);
    transform: translateX(4px);
  }

  .feature-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: var(--color-black);
    color: var(--color-white);
    border-radius: 50%;
    flex-shrink: 0;
  }

  .privacy-features span {
    font-weight: 500;
    letter-spacing: 0.25px;
  }

  .local-storage-badge {
    display: inline-flex;
    align-items: center;
    gap: var(--space-sm);
    padding: var(--space-sm) var(--space-md);
    background: var(--color-gray-900);
    color: var(--color-white);
    border-radius: 100px;
    font-size: var(--font-size-sm);
    font-weight: 500;
    letter-spacing: 0.5px;
    width: fit-content;
    animation: badge-appear 600ms ease 1200ms backwards;
  }

  @keyframes badge-appear {
    from {
      opacity: 0;
      transform: scale(0.9);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  /* Disclaimer */
  .disclaimer {
    border-top: 1px solid var(--color-gray-100);
    background: var(--color-white);
    padding: var(--space-xl) var(--space-2xl);
    animation: fade-in 800ms ease 1300ms backwards;
  }

  .disclaimer-content {
    max-width: 1400px;
    margin: 0 auto;
  }

  .disclaimer-content h3 {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: var(--space-sm);
    letter-spacing: 0.5px;
    text-transform: uppercase;
    color: var(--color-gray-700);
  }

  .disclaimer-content p {
    font-size: var(--font-size-sm);
    line-height: 1.6;
    color: var(--color-gray-700);
    margin: 0;
  }

  /* Credits Section */
  .credits-section {
    border-top: 1px solid var(--color-gray-100);
    padding: var(--space-lg) 0 0;
    margin-top: var(--space-lg);
    animation: fade-in 800ms ease 1400ms backwards;
  }

  .credits-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-xs);
  }

  .credits-text {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    flex-wrap: wrap;
    justify-content: center;
  }

  .credits-label {
    font-size: var(--font-size-sm);
    color: var(--color-gray-600);
    font-weight: 500;
  }

  .credits-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    background: var(--color-white);
    border: 1px solid var(--color-gray-200);
    border-radius: var(--radius-sm);
    color: var(--color-black);
    text-decoration: none;
    font-size: var(--font-size-sm);
    font-weight: 600;
    transition: all var(--transition-normal);
    position: relative;
    overflow: hidden;
  }

  .credits-link::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(34, 34, 34, 0.03), transparent);
    transition: left 400ms ease;
  }

  .credits-link:hover {
    background: var(--color-black);
    color: var(--color-white);
    border-color: var(--color-black);
    box-shadow: var(--elevation-2);
    transform: translateY(-1px);
  }

  .credits-link:hover::before {
    left: 100%;
  }

  .credits-link:active {
    transform: translateY(0);
    box-shadow: none;
  }

  .linkedin-icon {
    flex-shrink: 0;
  }

  .external-icon {
    flex-shrink: 0;
    opacity: 0.5;
    transition: opacity var(--transition-normal);
  }

  .credits-link:hover .external-icon {
    opacity: 1;
  }

  .credits-subtitle {
    font-size: 12px;
    color: var(--color-gray-500);
    text-align: center;
    margin: 0;
  }

  /* Responsive Design */
  @media (max-width: 1024px) {
    .landing-container {
      grid-template-columns: 1fr;
      gap: var(--space-xl);
      padding: var(--space-xl);
    }

    .hero-title {
      font-size: 48px;
    }

    .privacy-section {
      order: -1;
    }
  }

  @media (max-width: 767px) {
    .landing-container {
      padding: var(--space-lg);
    }

    .hero-title {
      font-size: 36px;
      letter-spacing: -1px;
    }

    .hero-subtitle {
      font-size: 18px;
    }

    .description-card {
      padding: var(--space-md);
    }

    .privacy-section {
      padding: var(--space-lg);
    }

    .section-header h2 {
      font-size: 24px;
    }

    .cta-button {
      width: 100%;
      height: 52px;
      font-size: 16px;
    }

    .disclaimer {
      padding: var(--space-lg);
    }
  }
</style>
