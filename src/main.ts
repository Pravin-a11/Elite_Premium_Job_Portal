import './index.css';
import { store } from './store';
import { UI } from './ui';
import { JOBS } from './data';

document.addEventListener('DOMContentLoaded', () => {
  const ui = new UI();
  (window as any).ui = ui;

  // Theme Toggle
  const themeToggle = document.getElementById('theme-toggle')!;
  const sunIcon = document.getElementById('sun-icon')!;
  const moonIcon = document.getElementById('moon-icon')!;

  const updateThemeUI = (isDark: boolean) => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      sunIcon.classList.remove('hidden');
      moonIcon.classList.add('hidden');
    } else {
      document.documentElement.classList.remove('dark');
      sunIcon.classList.add('hidden');
      moonIcon.classList.remove('hidden');
    }
  };

  // Initial theme
  const isDark = localStorage.getItem('theme') === 'dark' || 
                (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  updateThemeUI(isDark);

  themeToggle.addEventListener('click', () => {
    const isNowDark = !document.documentElement.classList.contains('dark');
    updateThemeUI(isNowDark);
    localStorage.setItem('theme', isNowDark ? 'dark' : 'light');
  });

  // Join Now
  const joinNowBtn = document.getElementById('join-now-btn')!;
  joinNowBtn.addEventListener('click', () => ui.openJoinModal());

  const joinModalOverlay = document.getElementById('join-modal-overlay')!;
  joinModalOverlay.addEventListener('click', (e) => {
    if (e.target === joinModalOverlay) ui.closeJoinModal();
  });

  // Search & Filter Events
  const searchInput = document.getElementById('search-input') as HTMLInputElement;
  const locationFilter = document.getElementById('location-filter') as HTMLSelectElement;
  const typeFilter = document.getElementById('type-filter') as HTMLSelectElement;
  const moodFilter = document.getElementById('mood-filter') as HTMLSelectElement;
  const sortBy = document.getElementById('sort-by') as HTMLSelectElement;
  const resetBtn = document.getElementById('reset-filters')!;
  const clearSearchBtn = document.getElementById('clear-search')!;

  searchInput.addEventListener('input', (e) => {
    const value = (e.target as HTMLInputElement).value;
    store.updateFilters({ search: value });
    ui.switchView('browse');
    ui.renderJobs();

    // Suggestions
    if (value.length > 1) {
      const suggestions = Array.from(new Set([
        ...JOBS.map(j => j.title),
        ...JOBS.map(j => j.company),
        ...JOBS.flatMap(j => j.skills)
      ])).filter(s => s.toLowerCase().includes(value.toLowerCase())).slice(0, 5);
      ui.updateSuggestions(suggestions);
    } else {
      ui.updateSuggestions([]);
    }
  });

  locationFilter.addEventListener('change', (e) => {
    store.updateFilters({ location: (e.target as HTMLSelectElement).value });
    ui.switchView('browse');
    ui.renderJobs();
  });

  typeFilter.addEventListener('change', (e) => {
    store.updateFilters({ type: (e.target as HTMLSelectElement).value });
    ui.switchView('browse');
    ui.renderJobs();
  });

  moodFilter.addEventListener('change', (e) => {
    store.updateFilters({ mood: (e.target as HTMLSelectElement).value as any });
    ui.switchView('browse');
    ui.renderJobs();
  });

  sortBy.addEventListener('change', (e) => {
    store.updateSort((e.target as HTMLSelectElement).value as any);
    ui.switchView('browse');
    ui.renderJobs();
  });

  resetBtn.addEventListener('click', () => {
    store.resetFilters();
    ui.resetFiltersUI();
    ui.switchView('browse');
    ui.renderJobs();
  });

  clearSearchBtn.addEventListener('click', () => {
    store.resetFilters();
    ui.resetFiltersUI();
    ui.switchView('browse');
    ui.renderJobs();
  });

  // Quick Filters
  document.querySelectorAll('.quick-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = (btn as HTMLElement).dataset.filter;
      if (filter) {
        store.updateFilters({ search: filter });
        searchInput.value = filter;
        ui.switchView('browse');
        ui.renderJobs();
        document.getElementById('job-grid')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Saved Jobs Panel
  const savedToggle = document.getElementById('saved-jobs-toggle')!;
  const closeSaved = document.getElementById('close-saved')!;
  const savedOverlay = document.getElementById('saved-panel-overlay')!;

  savedToggle.addEventListener('click', () => ui.openSavedPanel());
  closeSaved.addEventListener('click', () => ui.closeSavedPanel());
  savedOverlay.addEventListener('click', () => ui.closeSavedPanel());

  // Slide Panel Events
  const closePanel = document.getElementById('close-panel')!;
  const panelSaveBtn = document.getElementById('panel-save-btn')!;
  const panelApplyBtn = document.getElementById('panel-apply-btn')!;

  closePanel.addEventListener('click', () => ui.closeJobDetails());
  
  panelSaveBtn.addEventListener('click', () => {
    const currentJob = store.getRecentlyViewed()[0];
    if (currentJob) {
      store.toggleSaveJob(currentJob.id);
      ui.openJobDetails(currentJob); // Refresh panel UI
      ui.renderJobs();
      ui.updateSavedUI();
      ui.showToast(store.isJobSaved(currentJob.id) ? 'Job saved to your profile' : 'Job removed from saved');
    }
  });

  panelApplyBtn.addEventListener('click', () => {
    const originalText = panelApplyBtn.textContent;
    panelApplyBtn.textContent = 'Applying...';
    panelApplyBtn.setAttribute('disabled', 'true');
    panelApplyBtn.classList.add('opacity-50', 'cursor-not-allowed');

    setTimeout(() => {
      ui.showToast('Application submitted successfully!');
      panelApplyBtn.textContent = 'Applied';
      
      // Optionally close the panel after a longer delay
      setTimeout(() => {
        ui.closeJobDetails();
        // Reset button for next job
        setTimeout(() => {
          panelApplyBtn.textContent = originalText;
          panelApplyBtn.removeAttribute('disabled');
          panelApplyBtn.classList.remove('opacity-50', 'cursor-not-allowed');
        }, 300);
      }, 1500);
    }, 1000);
  });

  // AI Match Logic
  const aiMatchTrigger = document.getElementById('ai-match-trigger')!;
  const aiModalOverlay = document.getElementById('ai-modal-overlay')!;
  const aiLoader = document.getElementById('ai-loader')!;
  const aiResults = document.getElementById('ai-results')!;
  const aiStatus = document.getElementById('ai-status')!;
  const aiSubstatus = document.getElementById('ai-substatus')!;
  const viewMatchesBtn = document.getElementById('view-matches-btn')!;

  aiMatchTrigger.addEventListener('click', () => {
    aiModalOverlay.classList.remove('hidden');
    aiModalOverlay.classList.add('flex');
    setTimeout(() => aiModalOverlay.classList.remove('opacity-0'), 10);
    
    // Simulate AI Analysis
    aiLoader.classList.remove('hidden');
    aiResults.classList.add('hidden');
    aiStatus.textContent = "Analyzing Profile...";
    aiSubstatus.textContent = "Scanning 10,000+ global opportunities";

    setTimeout(() => {
      aiStatus.textContent = "Matching Expertise...";
      aiSubstatus.textContent = "Comparing skills with top-tier companies";
    }, 1500);

    setTimeout(() => {
      aiLoader.classList.add('hidden');
      aiResults.classList.remove('hidden');
      aiStatus.textContent = "Analysis Complete";
      aiSubstatus.textContent = "We found your perfect fit";
    }, 3000);
  });

  viewMatchesBtn.addEventListener('click', () => {
    aiModalOverlay.classList.add('opacity-0');
    setTimeout(() => {
      aiModalOverlay.classList.add('hidden');
      aiModalOverlay.classList.remove('flex');
      // Sort by match score
      store.updateSort('match');
      sortBy.value = 'match';
      ui.renderJobs();
      document.getElementById('job-grid')?.scrollIntoView({ behavior: 'smooth' });
    }, 500);
  });

  aiModalOverlay.addEventListener('click', (e) => {
    if (e.target === aiModalOverlay) {
      aiModalOverlay.classList.add('opacity-0');
      setTimeout(() => {
        aiModalOverlay.classList.add('hidden');
        aiModalOverlay.classList.remove('flex');
      }, 500);
    }
  });

  // Handle escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      ui.closeJobDetails();
      ui.closeSavedPanel();
      ui.closeJoinModal();
      ui.closeSpotlight();
      aiModalOverlay.classList.add('opacity-0');
      setTimeout(() => {
        aiModalOverlay.classList.add('hidden');
        aiModalOverlay.classList.remove('flex');
      }, 500);
    }
  });
});
