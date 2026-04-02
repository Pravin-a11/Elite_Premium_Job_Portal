import { Job, AppView } from './types';
import { store } from './store';

export class UI {
  private jobGrid = document.getElementById('job-grid')!;
  private noResults = document.getElementById('no-results')!;
  private savedList = document.getElementById('saved-list')!;
  private emptySaved = document.getElementById('empty-saved')!;
  private savedCount = document.getElementById('saved-count')!;
  private locationFilter = document.getElementById('location-filter') as HTMLSelectElement;
  private typeFilter = document.getElementById('type-filter') as HTMLSelectElement;
  private moodFilter = document.getElementById('mood-filter') as HTMLSelectElement;
  private searchInput = document.getElementById('search-input') as HTMLInputElement;
  private sortBy = document.getElementById('sort-by') as HTMLSelectElement;
  private searchSuggestions = document.getElementById('search-suggestions')!;
  
  private detailsPanel = document.getElementById('details-panel')!;
  private panelContent = document.getElementById('panel-content')!;
  
  private savedPanel = document.getElementById('saved-panel')!;
  private savedPanelOverlay = document.getElementById('saved-panel-overlay')!;

  private joinModalOverlay = document.getElementById('join-modal-overlay')!;
  private closeJoinModalBtn = document.getElementById('close-join-modal')!;

  private viewBrowse = document.getElementById('view-browse')!;
  private spotlightOverlay = document.getElementById('spotlight-overlay')!;
  private spotlightInput = document.getElementById('spotlight-input') as HTMLInputElement;
  private spotlightResults = document.getElementById('spotlight-results')!;

  private sidebar = document.getElementById('main-sidebar')!;
  private sidebarToggle = document.getElementById('sidebar-toggle')!;
  private sidebarLinks = document.querySelectorAll('.sidebar-link');
  private focusModeToggle = document.getElementById('focus-mode-toggle')!;
  private header = document.querySelector('header')!;
  private isFocusMode = false;

  private compareBar = document.getElementById('compare-bar')!;
  private compareItems = document.getElementById('compare-items')!;
  private compareNowBtn = document.getElementById('compare-now-btn')!;
  private clearCompareBtn = document.getElementById('clear-compare-btn')!;
  private compareModalOverlay = document.getElementById('compare-modal-overlay')!;
  private compareGrid = document.getElementById('compare-grid')!;
  private closeCompareModalBtn = document.getElementById('close-compare-modal')!;

  private mobileFilterTrigger = document.getElementById('mobile-filter-trigger')!;
  private mobileFilterOverlay = document.getElementById('mobile-filter-overlay')!;
  private mobileFilterSheet = document.getElementById('mobile-filter-sheet')!;
  private mobileFilterContainer = document.getElementById('mobile-filter-container')!;
  private applyMobileFiltersBtn = document.getElementById('apply-mobile-filters')!;
  private desktopFilterBar = document.getElementById('desktop-filter-bar')!;

  private sidebarInsightSlider = document.getElementById('sidebar-insight-slider');
  private insightDots = document.getElementById('insight-dots');

  constructor() {
    this.init();
  }

  private init() {
    this.renderFilters();
    this.renderRecentlyViewed();
    this.initSpotlight();
    this.initMagneticButtons();
    this.initDynamicBackground();
    this.initSidebarSlider();
    this.initTrendingSkills();
    this.updateUserStats();
    // Simulate loading to show skeleton UI
    setTimeout(() => {
      this.renderJobs();
      this.updateSavedUI();
    }, 1200);

    this.closeJoinModalBtn.addEventListener('click', () => this.closeJoinModal());
    
    this.sidebarToggle.addEventListener('click', () => this.toggleSidebar());
    
    this.sidebarLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const view = (link as HTMLElement).dataset.view;
        if (view) {
          this.switchView(view);
          if (window.innerWidth < 1024) this.toggleSidebar();
        }
      });
    });

    this.focusModeToggle.addEventListener('click', () => this.toggleFocusMode());

    this.compareNowBtn.addEventListener('click', () => this.openCompareModal());
    this.clearCompareBtn.addEventListener('click', () => {
      store.clearCompare();
      this.renderJobs();
      this.renderCompareBar();
    });
    this.closeCompareModalBtn.addEventListener('click', () => this.closeCompareModal());
    this.compareModalOverlay.addEventListener('click', (e) => {
      if (e.target === this.compareModalOverlay) this.closeCompareModal();
    });

    this.mobileFilterTrigger.addEventListener('click', () => this.openMobileFilters());
    this.applyMobileFiltersBtn.addEventListener('click', () => this.closeMobileFilters());
    this.mobileFilterOverlay.addEventListener('click', (e) => {
      if (e.target === this.mobileFilterOverlay) this.closeMobileFilters();
    });
  }

  private toggleFocusMode() {
    this.isFocusMode = !this.isFocusMode;
    if (this.isFocusMode) {
      this.sidebar.classList.add('lg:hidden');
      this.header.classList.add('opacity-0', '-translate-y-full');
      document.body.classList.add('focus-mode');
      this.showToast('Focus Mode Enabled (Press ESC to exit)');
      
      // Add exit listener
      const exitFocus = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          this.toggleFocusMode();
          document.removeEventListener('keydown', exitFocus);
        }
      };
      document.addEventListener('keydown', exitFocus);
    } else {
      this.sidebar.classList.remove('lg:hidden');
      this.header.classList.remove('opacity-0', '-translate-y-full');
      document.body.classList.remove('focus-mode');
    }
  }

  public toggleSidebar() {
    this.sidebar.classList.toggle('-translate-x-full');
  }

  private initTrendingSkills() {
    const skills = document.querySelectorAll('.trending-skill');
    skills.forEach(skill => {
      skill.addEventListener('click', () => {
        const skillText = (skill.textContent || '').trim();
        const searchInput = document.getElementById('search-input') as HTMLInputElement;
        if (searchInput) {
          searchInput.value = skillText;
        }
        store.updateFilters({ search: skillText });
        this.switchView('browse');
        this.renderJobs();
        this.showToast(`Filtered by trending skill: ${skillText}`);
        
        // On mobile, close sidebar after clicking a skill
        if (window.innerWidth < 1024) {
          this.toggleSidebar();
        }
      });
    });
  }

  private initMagneticButtons() {
    const buttons = document.querySelectorAll('button, .sidebar-link, .btn-primary, #join-now-btn, #ai-match-trigger');
    buttons.forEach(btn => {
      const el = btn as HTMLElement;
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        el.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
      });
      
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  private initDynamicBackground() {
    const bg = document.createElement('div');
    bg.className = 'fixed inset-0 -z-50 pointer-events-none opacity-30 overflow-hidden';
    bg.innerHTML = `
      <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-accent/20 blur-[120px] animate-pulse"></div>
      <div class="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[150px] animate-pulse" style="animation-delay: 2s"></div>
    `;
    document.body.appendChild(bg);

    document.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth) * 20;
      const y = (e.clientY / window.innerHeight) * 20;
      bg.style.transform = `translate(${x}px, ${y}px)`;
    });
  }

  private initSpotlight() {
    if (!this.spotlightOverlay || !this.spotlightInput) return;

    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        this.openSpotlight();
      }
    });

    this.spotlightInput.addEventListener('input', () => {
      this.renderSpotlightResults();
    });
  }

  private openSpotlight() {
    this.spotlightOverlay.classList.remove('hidden');
    setTimeout(() => {
      this.spotlightOverlay.classList.remove('opacity-0');
      this.spotlightInput.focus();
    }, 10);
    this.renderSpotlightResults();
  }

  public closeSpotlight() {
    this.spotlightOverlay.classList.add('opacity-0');
    setTimeout(() => {
      this.spotlightOverlay.classList.add('hidden');
      this.spotlightInput.value = '';
    }, 300);
  }

  private renderSpotlightResults() {
    if (!this.spotlightResults || !this.spotlightInput) return;
    const query = this.spotlightInput.value.toLowerCase();
    const jobs = store.getJobs().filter(j => 
      j.title.toLowerCase().includes(query) || 
      j.company.toLowerCase().includes(query) ||
      j.skills.some(s => s.toLowerCase().includes(query))
    ).slice(0, 5);

    if (jobs.length === 0) {
      this.spotlightResults.innerHTML = `
        <div class="p-8 text-center text-muted font-bold">No results found for "${query}"</div>
      `;
      return;
    }

    this.spotlightResults.innerHTML = jobs.map(job => `
      <div class="spotlight-item p-6 rounded-3xl bg-card-bg/50 border border-border hover:border-accent hover:bg-accent/5 transition-all cursor-pointer flex items-center gap-6 group" data-id="${job.id}">
        <div class="w-12 h-12 rounded-xl bg-white p-2 border border-border flex-shrink-0">
          <img src="${job.logo}" alt="${job.company}" class="w-full h-full object-contain" referrerPolicy="no-referrer">
        </div>
        <div class="flex-1">
          <h4 class="font-black text-lg group-hover:text-accent transition-colors">${job.title}</h4>
          <p class="text-sm text-muted font-bold">${job.company} • ${job.location}</p>
        </div>
        <div class="text-right">
          <p class="text-xs font-black text-accent">${job.salaryRange}</p>
          <p class="text-[10px] font-bold text-muted uppercase tracking-widest">${job.type}</p>
        </div>
      </div>
    `).join('');

    this.spotlightResults.querySelectorAll('.spotlight-item').forEach(item => {
      item.addEventListener('click', () => {
        const id = (item as HTMLElement).dataset.id;
        const job = store.getJobs().find(j => j.id === id);
        if (job) {
          this.closeSpotlight();
          this.openJobDetails(job);
        }
      });
    });
  }

  public updateUserStats() {
    const userState = store.getUserState();
    const pointsEl = document.getElementById('user-points');
    const expBar = document.getElementById('user-exp-bar');
    const levelBadge = document.querySelector('#user-level-badge div');
    const totalJobs = document.getElementById('stat-total-jobs');
    const savedJobs = document.getElementById('stat-saved-jobs');
    const appliedJobs = document.getElementById('stat-applied-jobs');
    
    // Application view stats
    const appActive = document.getElementById('app-stat-active');
    const appInterviews = document.getElementById('app-stat-interviews');
    const appOffers = document.getElementById('app-stat-offers');

    if (pointsEl) pointsEl.textContent = `${userState.points} PTS`;
    if (expBar) expBar.style.width = `${userState.experience % 100}%`;
    if (levelBadge) levelBadge.textContent = `L${userState.level}`;
    
    if (totalJobs) totalJobs.textContent = store.getJobs().length.toString();
    if (savedJobs) savedJobs.textContent = store.getSavedCount().toString();
    
    // Simulated applied count
    const appliedCount = 2;
    if (appliedJobs) appliedJobs.textContent = appliedCount.toString();
    if (appActive) appActive.textContent = appliedCount.toString();
    if (appInterviews) appInterviews.textContent = "1";
    if (appOffers) appOffers.textContent = "0";
  }

  private renderFilters() {
    const locations = store.getLocations();
    locations.forEach(loc => {
      const option = document.createElement('option');
      option.value = loc;
      option.textContent = loc;
      this.locationFilter.appendChild(option);
    });

    const types = store.getTypes();
    types.forEach(type => {
      const option = document.createElement('option');
      option.value = type;
      option.textContent = type;
      this.typeFilter.appendChild(option);
    });

    const moods = store.getMoods();
    moods.forEach(mood => {
      const option = document.createElement('option');
      option.value = mood;
      option.textContent = mood;
      this.moodFilter.appendChild(option);
    });
  }

  public switchView(view: string) {
    store.setCurrentView(view as AppView);
    
    document.querySelectorAll('.view-container').forEach(container => {
      if (container.id === `view-${view}`) {
        container.classList.remove('hidden');
        container.classList.add('animate-fade-in');
      } else {
        container.classList.add('hidden');
        container.classList.remove('animate-fade-in');
      }
    });
    
    // Update sidebar links
    this.sidebarLinks.forEach(link => {
      const l = link as HTMLElement;
      if (l.dataset.view === view) {
        l.classList.add('active');
      } else {
        l.classList.remove('active');
      }
    });

    if (view === 'saved') this.renderSavedJobsView();
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  public openJoinModal() {
    this.joinModalOverlay.classList.remove('hidden');
    this.joinModalOverlay.classList.add('flex');
    setTimeout(() => this.joinModalOverlay.classList.remove('opacity-0'), 10);
    document.body.style.overflow = 'hidden';
  }

  public closeJoinModal() {
    this.joinModalOverlay.classList.add('opacity-0');
    setTimeout(() => {
      this.joinModalOverlay.classList.add('hidden');
      this.joinModalOverlay.classList.remove('flex');
      document.body.style.overflow = '';
    }, 300);
  }

  public renderJobs() {
    const jobs = store.getJobs();
    this.jobGrid.innerHTML = '';
    
    if (jobs.length === 0) {
      this.noResults.classList.remove('hidden');
    } else {
      this.noResults.classList.add('hidden');
      jobs.forEach((job, index) => {
        const card = this.createJobCard(job, index);
        this.jobGrid.appendChild(card);
      });
      this.initSwipeToSave();
    }
  }

  private createJobCard(job: Job, index: number): HTMLElement {
    const isSaved = store.isJobSaved(job.id);
    const isPinned = job.isPinned;
    const isComparing = store.isJobInCompare(job.id);
    const card = document.createElement('div');
    card.className = `job-card group p-8 rounded-[2rem] bg-card-bg border ${isPinned ? 'border-accent shadow-lg shadow-accent/5' : 'border-border'} ${isComparing ? 'ring-2 ring-accent' : ''} hover:border-accent/50 transition-all cursor-pointer relative overflow-hidden animate-fade-in`;
    card.style.animationDelay = `${index * 50}ms`;
    card.dataset.id = job.id;
    
    const salaryPercent = Math.min(100, (job.salary / 250000) * 100);
    const urgencyColors = {
      'New': 'bg-emerald-500',
      'Act Fast': 'bg-amber-500',
      'Closing Soon': 'bg-rose-500'
    };

    card.innerHTML = `
      ${isPinned ? '<div class="absolute top-0 right-0 bg-accent text-white px-4 py-1 rounded-bl-2xl text-[10px] font-black uppercase tracking-widest z-10">Pinned</div>' : ''}
      <div class="flex justify-between items-start mb-6">
        <div class="w-14 h-14 rounded-2xl bg-white p-2.5 border border-border flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
          <img src="${job.logo}" alt="${job.company}" class="w-full h-full object-contain" referrerPolicy="no-referrer">
        </div>
        <div class="flex flex-col items-end gap-2">
          <div class="flex gap-2">
            <button class="compare-btn p-2.5 rounded-xl hover:bg-border/50 transition-colors ${isComparing ? 'text-accent bg-accent/5' : 'text-muted'}" data-id="${job.id}" title="Compare Job">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M21 16v5h-5"/><path d="M3 16v5h5"/><path d="M4 12h16"/></svg>
            </button>
            <button class="pin-btn p-2.5 rounded-xl hover:bg-border/50 transition-colors ${isPinned ? 'text-accent bg-accent/5' : 'text-muted'}" data-id="${job.id}" title="Pin to top">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="${isPinned ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
            </button>
            <button class="save-btn p-2.5 rounded-xl hover:bg-border/50 transition-colors ${isSaved ? 'text-accent bg-accent/5' : 'text-muted'}" data-id="${job.id}">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            </button>
          </div>
          <span class="px-2 py-1 rounded-md ${urgencyColors[job.urgency]} text-[8px] font-black text-white uppercase tracking-widest animate-pulse">${job.urgency}</span>
        </div>
      </div>

      <div class="mb-6">
        <div class="flex items-center gap-2 mb-2">
          <span class="text-[10px] font-black uppercase tracking-[0.2em] text-accent">${job.category}</span>
          <span class="w-1 h-1 rounded-full bg-border"></span>
          <span class="text-[10px] font-bold uppercase tracking-widest text-muted">${job.type}</span>
          <span class="w-1 h-1 rounded-full bg-border"></span>
          <span class="text-[10px] font-bold uppercase tracking-widest text-emerald-500">${job.dna.balance}% Balance</span>
        </div>
        <h3 class="text-xl font-black mb-1 group-hover:text-accent transition-colors leading-tight">${job.title}</h3>
        <div class="flex items-center justify-between">
          <p class="text-muted font-bold text-sm">${job.company}</p>
          <div class="flex items-center gap-2 group/pop">
            <div class="flex flex-col items-end">
              <span class="text-[9px] font-black uppercase tracking-widest text-muted group-hover/pop:text-accent transition-colors">Popularity</span>
              <div class="w-16 h-1 bg-border/30 rounded-full overflow-hidden mt-1">
                <div class="bg-accent h-full rounded-full animate-grow-width" style="width: ${Math.floor(Math.random() * 40) + 60}%"></div>
              </div>
            </div>
            <span class="text-[10px] font-black text-accent">${Math.floor(Math.random() * 40) + 60}%</span>
          </div>
        </div>
      </div>

      <!-- Why this job Insight -->
      <div class="mb-6 p-3 rounded-2xl bg-accent/5 border border-accent/10">
        <p class="text-[9px] font-black uppercase tracking-widest text-accent mb-1 flex items-center gap-1">
          <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
          Why this job?
        </p>
        <p class="text-[10px] font-bold text-muted leading-tight">
          ${job.matchReason}
        </p>
      </div>

      <!-- Job DNA Visualization (Card) -->
      <div class="mb-6 space-y-2">
        <div class="flex justify-between items-center mb-1">
          <span class="text-[9px] font-black uppercase tracking-widest text-muted">Job DNA</span>
        </div>
        <div class="grid grid-cols-2 gap-x-4 gap-y-2">
          ${Object.entries(job.dna).map(([key, value], i) => `
            <div class="space-y-1">
              <div class="flex justify-between text-[8px] font-bold uppercase tracking-widest text-muted/70">
                <span class="capitalize">${key}</span>
                <span>${value}%</span>
              </div>
              <div class="w-full h-1 bg-border/30 rounded-full overflow-hidden">
                <div class="bg-accent h-full rounded-full animate-grow-width" style="width: ${value}%; animation-delay: ${i * 100}ms"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="flex flex-wrap gap-2 mb-4">
        ${job.tags.map(tag => `<span class="px-3 py-1 rounded-lg bg-border/30 text-[10px] font-black uppercase tracking-wider">${tag}</span>`).join('')}
      </div>

      <div class="flex flex-wrap gap-1.5 mb-8">
        ${job.skills.slice(0, 4).map(skill => {
          const isHot = skill.length % 2 === 0; // Mock logic for "hot" skills
          return `<span class="px-2 py-1 rounded-md ${isHot ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' : 'bg-accent/5 text-accent border-accent/10'} text-[9px] font-black uppercase tracking-widest border">${skill}${isHot ? ' 🔥' : ''}</span>`;
        }).join('')}
        ${job.skills.length > 4 ? `<span class="text-[9px] font-bold text-muted self-center ml-1">+${job.skills.length - 4}</span>` : ''}
      </div>

      <div class="mt-auto pt-6 border-t border-border flex items-center justify-between">
        <div>
          <p class="text-[10px] font-black uppercase tracking-widest text-muted mb-1">Estimated Salary</p>
          <div class="flex items-center gap-3">
            <span class="text-lg font-black">${job.salaryRange}</span>
            <div class="w-16 h-1.5 bg-border/30 rounded-full overflow-hidden hidden sm:block">
              <div class="bg-accent h-full rounded-full" style="width: ${salaryPercent}%"></div>
            </div>
          </div>
        </div>
        <div class="text-right">
          <p class="text-[10px] font-black uppercase tracking-widest text-muted mb-1">Match Score</p>
          <div class="flex items-center gap-2">
            <div class="w-12 h-1.5 bg-border/30 rounded-full overflow-hidden">
              <div class="bg-emerald-500 h-full rounded-full" style="width: ${job.matchScore}%"></div>
            </div>
            <span class="text-xs font-black text-emerald-500">${job.matchScore}%</span>
          </div>
        </div>
      </div>

      <!-- Hover Preview Overlay -->
      <div class="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
    `;

    card.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.closest('.save-btn')) {
        e.stopPropagation();
        this.handleSaveToggle(job.id);
      } else if (target.closest('.pin-btn')) {
        e.stopPropagation();
        this.handlePinToggle(job.id);
      } else if (target.closest('.compare-btn')) {
        e.stopPropagation();
        this.handleCompareToggle(job.id);
      } else {
        this.openJobDetails(job);
      }
    });

    return card;
  }

  public renderRecentlyViewed() {
    const section = document.getElementById('recently-viewed-section');
    const list = document.getElementById('recently-viewed-list');
    if (!section || !list) return;

    const recent = store.getRecentlyViewed();
    if (recent.length === 0) {
      section.classList.add('hidden');
      return;
    }

    section.classList.remove('hidden');
    list.innerHTML = '';

    recent.forEach(job => {
      const item = document.createElement('div');
      item.className = 'flex-shrink-0 w-64 p-5 rounded-2xl bg-card-bg border border-border hover:border-accent/30 transition-all cursor-pointer group';
      item.innerHTML = `
        <div class="flex items-center gap-3 mb-3">
          <div class="w-10 h-10 rounded-lg bg-white p-1.5 border border-border">
            <img src="${job.logo}" alt="${job.company}" class="w-full h-full object-contain" referrerPolicy="no-referrer">
          </div>
          <div class="overflow-hidden">
            <h4 class="font-bold text-sm truncate group-hover:text-accent transition-colors">${job.title}</h4>
            <p class="text-muted text-[11px] truncate">${job.company}</p>
          </div>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-black text-accent">${job.salary}</span>
          <span class="text-[10px] text-muted">${job.location}</span>
        </div>
      `;
      item.addEventListener('click', () => this.openJobDetails(job));
      list.appendChild(item);
    });
  }

  public openJobDetails(job: Job) {
    const title = document.getElementById('panel-title');
    const company = document.getElementById('panel-company');
    const logoContainer = document.getElementById('panel-logo-container');
    const saveBtn = document.getElementById('panel-save-btn');

    if (!this.detailsPanel || !this.panelContent || !title || !company || !logoContainer || !saveBtn) return;

    store.addToRecentlyViewed(job);
    this.renderRecentlyViewed();

    title.textContent = job.title;
    company.textContent = job.company;
    logoContainer.innerHTML = `<img src="${job.logo}" alt="${job.company}" class="w-full h-full object-contain" referrerPolicy="no-referrer">`;
    
    const isSaved = store.isJobSaved(job.id);
    (saveBtn as HTMLElement).dataset.id = job.id;
    saveBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
      ${isSaved ? 'Saved' : 'Save Job'}
    `;
    saveBtn.className = `flex-1 py-4 border border-border rounded-2xl font-bold hover:bg-border/30 transition-all flex items-center justify-center gap-2 ${isSaved ? 'text-accent border-accent/30 bg-accent/5' : ''}`;

    // Re-attach listener to avoid duplicates
    const newSaveBtn = saveBtn.cloneNode(true) as HTMLElement;
    saveBtn.parentNode?.replaceChild(newSaveBtn, saveBtn);
    newSaveBtn.addEventListener('click', () => this.handleSaveToggle(job.id));

    this.panelContent.innerHTML = `
      <!-- Career Path Visualizer -->
      <div>
        <h3 class="text-[10px] font-black uppercase tracking-[0.2em] text-muted mb-6">Career Path Roadmap</h3>
        <div class="relative flex items-center justify-between px-4">
          <div class="absolute top-1/2 left-0 right-0 h-[2px] bg-border -translate-y-1/2 -z-10"></div>
          ${job.careerPath.map((step, i) => `
            <div class="flex flex-col items-center gap-3 relative">
              <div class="w-4 h-4 rounded-full border-4 ${step.isCurrent ? 'bg-accent border-accent/20 scale-150 shadow-lg shadow-accent/40' : 'bg-card-bg border-border'} transition-all"></div>
              <span class="text-[9px] font-black uppercase tracking-widest text-center whitespace-nowrap absolute top-8 ${step.isCurrent ? 'text-accent' : 'text-muted'}">${step.role}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div class="p-5 rounded-2xl bg-bg border border-border">
          <p class="text-[10px] font-black uppercase tracking-widest text-muted mb-1">Location</p>
          <p class="font-bold">${job.location}</p>
        </div>
        <div class="p-5 rounded-2xl bg-bg border border-border">
          <p class="text-[10px] font-black uppercase tracking-widest text-muted mb-1">Job Type</p>
          <p class="font-bold">${job.type}</p>
        </div>
        <div class="p-5 rounded-2xl bg-bg border border-border">
          <p class="text-[10px] font-black uppercase tracking-widest text-muted mb-1">Salary Range</p>
          <p class="font-bold text-accent">${job.salary}</p>
        </div>
        <div class="p-5 rounded-2xl bg-bg border border-border">
          <p class="text-[10px] font-black uppercase tracking-widest text-muted mb-1">Match Score</p>
          <p class="font-bold text-emerald-500">${job.matchScore}% Match</p>
        </div>
      </div>

      <div>
        <h3 class="text-lg font-black mb-4">Skill Match Analysis</h3>
        <div class="space-y-4">
          ${job.skills.map((skill, index) => {
            const match = Math.floor(Math.random() * 30) + 70;
            return `
              <div class="flex items-center gap-4">
                <div class="flex-1">
                  <div class="flex justify-between text-[10px] font-black uppercase tracking-widest mb-1">
                    <span>${skill}</span>
                    <span class="text-accent">${match}% Match</span>
                  </div>
                  <div class="w-full h-1 bg-border/30 rounded-full overflow-hidden">
                    <div class="bg-accent h-full rounded-full animate-grow-width" style="width: ${match}%; animation-delay: ${index * 100}ms"></div>
                  </div>
                </div>
                <div class="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div>
        <h3 class="text-lg font-black mb-4">Job Description</h3>
        <p class="text-muted leading-relaxed font-medium">
          We are looking for an exceptional ${job.title} to join our world-class team at ${job.company}. 
          In this role, you will be responsible for driving innovation and delivering high-impact solutions 
          that shape the future of our industry. You'll work alongside some of the brightest minds in the 
          field in a collaborative, fast-paced environment.
        </p>
        <ul class="mt-6 space-y-3 text-muted font-medium">
          <li class="flex items-start gap-3">
            <svg class="mt-1 text-accent flex-shrink-0" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            Design and implement scalable systems and features.
          </li>
          <li class="flex items-start gap-3">
            <svg class="mt-1 text-accent flex-shrink-0" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            Collaborate with cross-functional teams to define requirements.
          </li>
          <li class="flex items-start gap-3">
            <svg class="mt-1 text-accent flex-shrink-0" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            Optimize performance and ensure high availability.
          </li>
        </ul>
      </div>

      <!-- Job DNA Visualization -->
      <div class="pt-8 border-t border-border">
        <h3 class="text-lg font-black mb-6">Job DNA Analysis</h3>
        <div class="grid grid-cols-2 gap-6">
          ${Object.entries(job.dna).map(([key, value], index) => `
            <div class="space-y-2">
              <div class="flex justify-between text-[9px] font-black uppercase tracking-widest">
                <span class="text-muted">${key}</span>
                <span class="text-accent">${value}%</span>
              </div>
              <div class="w-full h-1.5 bg-border/30 rounded-full overflow-hidden">
                <div class="bg-accent h-full rounded-full animate-grow-width" style="width: ${value}%; animation-delay: ${index * 100}ms"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    this.detailsPanel.classList.remove('hidden');
    this.detailsPanel.classList.add('flex');
    
    // Smooth scroll to top of panel
    this.panelContent.scrollTo({ top: 0, behavior: 'smooth' });
  }

  public closeJobDetails() {
    if (!this.detailsPanel) return;
    this.detailsPanel.classList.add('hidden');
    this.detailsPanel.classList.remove('flex');
  }

  public showToast(message: string) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'px-6 py-3 bg-primary text-white rounded-2xl font-bold shadow-2xl flex items-center gap-3 animate-slide-up pointer-events-auto';
    toast.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
      ${message}
    `;

    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-2');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  private handleSaveToggle(jobId: string) {
    const isSaving = !store.isJobSaved(jobId);
    store.toggleSaveJob(jobId);
    
    // Update all matching buttons in the grid (could be multiple if same job appears)
    const gridBtns = document.querySelectorAll(`.save-btn[data-id="${jobId}"]`);
    gridBtns.forEach(btn => {
      const isSaved = store.isJobSaved(jobId);
      const svg = btn.querySelector('svg');
      if (svg) {
        svg.setAttribute('fill', isSaved ? 'currentColor' : 'none');
      }
      btn.classList.toggle('text-accent', isSaved);
      btn.classList.toggle('bg-accent/5', isSaved);
      btn.classList.toggle('text-muted', !isSaved);
      
      if (isSaving) {
        btn.classList.add('saved-badge');
        setTimeout(() => btn.classList.remove('saved-badge'), 600);
      }
    });

    // Update panel button if it's the same job
    const panelSaveBtn = document.getElementById('panel-save-btn') as HTMLElement;
    if (panelSaveBtn && panelSaveBtn.dataset.id === jobId) {
      const isSaved = store.isJobSaved(jobId);
      panelSaveBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
        ${isSaved ? 'Saved' : 'Save Job'}
      `;
      panelSaveBtn.className = `flex-1 py-4 border border-border rounded-2xl font-bold hover:bg-border/30 transition-all flex items-center justify-center gap-2 ${isSaved ? 'text-accent border-accent/30 bg-accent/5' : ''}`;
      
      if (isSaving) {
        panelSaveBtn.classList.add('animate-bounce-subtle');
        setTimeout(() => panelSaveBtn.classList.remove('animate-bounce-subtle'), 400);
      }
    }

    this.updateSavedUI();
    this.updateUserStats();
    
    // If we're in the saved view, we DO need to re-render to remove the item
    if (store.getCurrentView() === 'saved') {
      this.renderSavedJobsView();
    }
  }

  private handlePinToggle(jobId: string) {
    store.togglePinJob(jobId);
    this.renderJobs();
    this.updateUserStats();
    this.showToast(store.isJobPinned(jobId) ? 'Job pinned to top' : 'Job unpinned');
  }

  public updateSavedUI() {
    const savedJobs = store.getSavedJobs();
    const count = store.getSavedCount();
    
    if (count > 0) {
      this.savedCount.textContent = count.toString();
      this.savedCount.classList.remove('hidden');
      this.emptySaved.classList.add('hidden');
    } else {
      this.savedCount.classList.add('hidden');
      this.emptySaved.classList.remove('hidden');
    }

    this.savedList.innerHTML = '';
    savedJobs.forEach(job => {
      const item = document.createElement('div');
      item.className = 'flex items-center gap-4 p-4 rounded-xl bg-bg border border-border group hover:border-primary transition-all cursor-pointer';
      item.innerHTML = `
        <div class="w-10 h-10 rounded-lg overflow-hidden border border-border bg-white p-1 flex-shrink-0">
          <img src="${job.logo}" alt="${job.company}" class="w-full h-full object-contain" referrerPolicy="no-referrer">
        </div>
        <div class="flex-1 min-w-0">
          <h4 class="font-bold text-sm truncate">${job.title}</h4>
          <p class="text-muted text-xs truncate">${job.company}</p>
        </div>
        <button class="remove-saved p-2 text-muted hover:text-accent transition-colors" data-id="${job.id}">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      `;
      
      item.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (target.closest('.remove-saved')) {
          e.stopPropagation();
          this.handleSaveToggle(job.id);
        } else {
          this.openJobDetails(job);
          this.closeSavedPanel();
        }
      });
      
      this.savedList.appendChild(item);
    });
  }

  public openSavedPanel() {
    this.savedPanelOverlay.classList.remove('hidden');
    setTimeout(() => {
      this.savedPanelOverlay.classList.remove('opacity-0');
      this.savedPanel.classList.remove('translate-x-full');
    }, 10);
    document.body.style.overflow = 'hidden';
  }

  public closeSavedPanel() {
    this.savedPanelOverlay.classList.add('opacity-0');
    this.savedPanel.classList.add('translate-x-full');
    setTimeout(() => {
      this.savedPanelOverlay.classList.add('hidden');
      document.body.style.overflow = '';
    }, 300);
  }

  public updateSuggestions(suggestions: string[]) {
    if (suggestions.length === 0) {
      this.searchSuggestions.classList.add('hidden');
      return;
    }

    this.searchSuggestions.innerHTML = '';
    suggestions.forEach(text => {
      const div = document.createElement('div');
      div.className = 'px-4 py-3 hover:bg-border/30 cursor-pointer transition-colors text-sm';
      div.textContent = text;
      div.addEventListener('click', () => {
        this.searchInput.value = text;
        this.searchSuggestions.classList.add('hidden');
        store.updateFilters({ search: text });
        this.switchView('browse');
        this.renderJobs();
      });
      this.searchSuggestions.appendChild(div);
    });
    this.searchSuggestions.classList.remove('hidden');
  }

  public resetFiltersUI() {
    this.searchInput.value = '';
    this.locationFilter.value = '';
    this.typeFilter.value = '';
    this.moodFilter.value = '';
    this.sortBy.value = 'latest';
    this.searchSuggestions.classList.add('hidden');
  }

  private handleCompareToggle(jobId: string) {
    try {
      store.toggleCompareJob(jobId);
      this.renderJobs();
      this.renderCompareBar();
    } catch (e) {
      this.showToast((e as Error).message);
    }
  }

  private renderCompareBar() {
    const compareList = store.getCompareList();
    if (compareList.length > 0) {
      this.compareBar.classList.remove('hidden');
      this.compareBar.classList.add('flex');
      this.compareItems.innerHTML = compareList.map(job => `
        <div class="w-10 h-10 rounded-xl bg-white p-1 border border-border overflow-hidden relative group">
          <img src="${job.logo}" alt="${job.company}" class="w-full h-full object-contain">
          <button class="absolute -top-1 -right-1 bg-rose-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity" onclick="event.stopPropagation(); window.ui.handleCompareToggle('${job.id}')">
            <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
      `).join('');
    } else {
      this.compareBar.classList.add('hidden');
      this.compareBar.classList.remove('flex');
    }
  }

  private openCompareModal() {
    const compareList = store.getCompareList();
    this.compareGrid.innerHTML = compareList.map(job => `
      <div class="flex flex-col gap-8 p-8 rounded-[2.5rem] bg-bg border border-border animate-fade-in">
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 rounded-2xl bg-white p-3 border border-border">
            <img src="${job.logo}" alt="${job.company}" class="w-full h-full object-contain">
          </div>
          <div>
            <h3 class="text-xl font-black">${job.title}</h3>
            <p class="text-muted font-bold">${job.company}</p>
          </div>
        </div>

        <div class="space-y-6">
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-muted mb-2">Compensation</p>
            <p class="text-2xl font-black text-accent">${job.salaryRange}</p>
          </div>
          
          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-muted mb-2">Job DNA</p>
            <div class="space-y-4">
              ${Object.entries(job.dna).map(([key, value]) => `
                <div class="space-y-1">
                  <div class="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                    <span class="capitalize">${key}</span>
                    <span>${value}%</span>
                  </div>
                  <div class="w-full h-2 bg-border/30 rounded-full overflow-hidden">
                    <div class="bg-accent h-full rounded-full" style="width: ${value}%"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-muted mb-2">Key Skills</p>
            <div class="flex flex-wrap gap-2">
              ${job.skills.map(skill => `<span class="px-3 py-1 rounded-lg bg-accent/5 text-accent border border-accent/10 text-[10px] font-black uppercase tracking-widest">${skill}</span>`).join('')}
            </div>
          </div>

          <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-muted mb-2">Match Score</p>
            <div class="flex items-center gap-3">
              <div class="flex-1 h-3 bg-border/30 rounded-full overflow-hidden">
                <div class="bg-emerald-500 h-full rounded-full" style="width: ${job.matchScore}%"></div>
              </div>
              <span class="text-lg font-black text-emerald-500">${job.matchScore}%</span>
            </div>
          </div>
        </div>

        <button class="w-full py-4 bg-primary text-white rounded-2xl font-bold mt-auto hover:bg-accent transition-colors" onclick="window.ui.openJobDetailsById('${job.id}'); window.ui.closeCompareModal()">View Details</button>
      </div>
    `).join('');

    this.compareModalOverlay.classList.remove('hidden');
    this.compareModalOverlay.classList.add('flex');
    setTimeout(() => {
      this.compareModalOverlay.classList.add('opacity-100');
    }, 10);
    document.body.style.overflow = 'hidden';
  }

  public closeCompareModal() {
    this.compareModalOverlay.classList.remove('opacity-100');
    setTimeout(() => {
      this.compareModalOverlay.classList.add('hidden');
      this.compareModalOverlay.classList.remove('flex');
      document.body.style.overflow = '';
    }, 500);
  }

  public openJobDetailsById(jobId: string) {
    const job = store.getJobs().find(j => j.id === jobId);
    if (job) this.openJobDetails(job);
  }

  private initSwipeToSave() {
    const cards = document.querySelectorAll('.job-card');
    cards.forEach(card => {
      let startX: number;
      let currentX: number;
      const el = card as HTMLElement;
      const jobId = el.dataset.id!;

      el.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
      }, { passive: true });

      el.addEventListener('touchmove', (e) => {
        currentX = e.touches[0].clientX;
        const diff = currentX - startX;
        if (diff > 0) {
          el.style.transform = `translateX(${diff}px) rotate(${diff / 20}deg)`;
          el.style.opacity = `${1 - diff / 500}`;
        }
      }, { passive: true });

      el.addEventListener('touchend', () => {
        const diff = currentX - startX;
        if (diff > 150) {
          this.handleSaveToggle(jobId);
          el.style.transition = 'all 0.3s ease-out';
          el.style.transform = 'translateX(1000px)';
          setTimeout(() => {
            this.renderJobs();
          }, 300);
        } else {
          el.style.transition = 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
          el.style.transform = '';
          el.style.opacity = '';
        }
      });
    });
  }

  public openMobileFilters() {
    // Move filters to mobile container
    this.mobileFilterContainer.appendChild(this.desktopFilterBar);
    this.desktopFilterBar.classList.remove('bg-bg/50', 'p-2');
    this.desktopFilterBar.classList.add('flex-col', 'w-full', 'gap-4');
    
    this.mobileFilterOverlay.classList.remove('hidden');
    this.mobileFilterOverlay.classList.add('flex');
    setTimeout(() => {
      this.mobileFilterOverlay.classList.add('opacity-100');
      this.mobileFilterSheet.classList.remove('translate-y-full');
    }, 10);
    document.body.style.overflow = 'hidden';
  }

  public closeMobileFilters() {
    this.mobileFilterSheet.classList.add('translate-y-full');
    this.mobileFilterOverlay.classList.remove('opacity-100');
    setTimeout(() => {
      this.mobileFilterOverlay.classList.add('hidden');
      this.mobileFilterOverlay.classList.remove('flex');
      
      // Move filters back to desktop
      const desktopContainer = document.querySelector('section.sticky .flex-col.md\\:flex-row');
      if (desktopContainer) {
        desktopContainer.appendChild(this.desktopFilterBar);
        this.desktopFilterBar.classList.add('bg-bg/50', 'p-2');
        this.desktopFilterBar.classList.remove('flex-col', 'w-full', 'gap-4');
      }
      
      document.body.style.overflow = '';
    }, 500);
  }

  private initSidebarSlider() {
    if (!this.sidebarInsightSlider || !this.insightDots) return;
    
    const slides = this.sidebarInsightSlider.querySelectorAll('.insight-slide');
    const dots = this.insightDots.querySelectorAll('div');
    let currentSlide = 0;
    
    setInterval(() => {
      slides[currentSlide].classList.add('hidden');
      dots[currentSlide].classList.remove('w-4', 'bg-white');
      dots[currentSlide].classList.add('w-1', 'bg-white/40');
      
      currentSlide = (currentSlide + 1) % slides.length;
      
      slides[currentSlide].classList.remove('hidden');
      slides[currentSlide].classList.add('animate-slide-up');
      dots[currentSlide].classList.remove('w-1', 'bg-white/40');
      dots[currentSlide].classList.add('w-4', 'bg-white');
    }, 5000);
  }

  private renderSavedJobsView() {
    const savedJobs = store.getSavedJobs();
    
    const grid = document.getElementById('saved-job-grid');
    const noSaved = document.getElementById('no-saved-jobs');
    const countBadge = document.getElementById('saved-count-badge');
    
    if (!grid || !noSaved || !countBadge) return;
    
    countBadge.textContent = `${savedJobs.length} Jobs`;
    grid.innerHTML = '';
    
    if (savedJobs.length === 0) {
      noSaved.classList.remove('hidden');
      grid.classList.add('hidden');
    } else {
      noSaved.classList.add('hidden');
      grid.classList.remove('hidden');
      savedJobs.forEach((job, index) => {
        const card = this.createJobCard(job, index);
        grid.appendChild(card);
      });
      this.initSwipeToSave();
    }
  }
}
