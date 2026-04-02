import { FilterState, Job, SortOption, AppView, UserState } from './types';
import { JOBS } from './data';

class Store {
  private savedJobs: Set<string> = new Set();
  private pinnedJobs: Set<string> = new Set();
  private compareList: Set<string> = new Set();
  private recentlyViewed: string[] = [];
  private currentView: AppView = 'browse';
  private userState: UserState = {
    points: 0,
    level: 1,
    experience: 0
  };
  private filters: FilterState = {
    search: '',
    company: '',
    role: '',
    location: '',
    type: '',
    mood: '',
    sortBy: 'latest'
  };

  constructor() {
    this.loadFromLocalStorage();
  }

  private loadFromLocalStorage() {
    const saved = localStorage.getItem('savedJobs');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.savedJobs = new Set(parsed);
      } catch (e) {
        console.error('Failed to load saved jobs', e);
      }
    }

    const pinned = localStorage.getItem('pinnedJobs');
    if (pinned) {
      try {
        const parsed = JSON.parse(pinned);
        this.pinnedJobs = new Set(parsed);
      } catch (e) {
        console.error('Failed to load pinned jobs', e);
      }
    }

    const viewed = localStorage.getItem('recentlyViewed');
    if (viewed) {
      try {
        this.recentlyViewed = JSON.parse(viewed);
      } catch (e) {
        console.error('Failed to load recently viewed', e);
      }
    }

    const user = localStorage.getItem('userState');
    if (user) {
      try {
        this.userState = JSON.parse(user);
      } catch (e) {
        console.error('Failed to load user state', e);
      }
    }
  }

  private saveToLocalStorage() {
    localStorage.setItem('savedJobs', JSON.stringify(Array.from(this.savedJobs)));
    localStorage.setItem('pinnedJobs', JSON.stringify(Array.from(this.pinnedJobs)));
    localStorage.setItem('recentlyViewed', JSON.stringify(this.recentlyViewed));
    localStorage.setItem('userState', JSON.stringify(this.userState));
  }

  getCurrentView(): AppView {
    return this.currentView;
  }

  setCurrentView(view: AppView) {
    this.currentView = view;
  }

  getUserState(): UserState {
    return { ...this.userState };
  }

  addPoints(points: number) {
    this.userState.points += points;
    this.userState.experience += points;
    
    // Level up logic (every 100 points)
    const newLevel = Math.floor(this.userState.experience / 100) + 1;
    if (newLevel > this.userState.level) {
      this.userState.level = newLevel;
      // You could trigger a level up event here
    }
    
    this.saveToLocalStorage();
  }

  getJobs(): Job[] {
    let filtered = JOBS.map(job => ({
      ...job,
      isPinned: this.pinnedJobs.has(job.id),
      matchReason: this.generateMatchReason(job)
    })).filter(job => {
      const matchesSearch = job.title.toLowerCase().includes(this.filters.search.toLowerCase()) ||
                          job.company.toLowerCase().includes(this.filters.search.toLowerCase()) ||
                          job.tags.some(tag => tag.toLowerCase().includes(this.filters.search.toLowerCase())) ||
                          job.skills.some(skill => skill.toLowerCase().includes(this.filters.search.toLowerCase()));
      const matchesCompany = !this.filters.company || job.company === this.filters.company;
      const matchesRole = !this.filters.role || job.category === this.filters.role;
      const matchesLocation = !this.filters.location || job.location.toLowerCase().includes(this.filters.location.toLowerCase());
      const matchesType = !this.filters.type || job.type === this.filters.type;
      const matchesMood = !this.filters.mood || job.mood === this.filters.mood;
      
      return matchesSearch && matchesCompany && matchesRole && matchesLocation && matchesType && matchesMood;
    });

    // Sorting
    switch (this.filters.sortBy) {
      case 'salary-high':
        filtered.sort((a, b) => b.salary - a.salary);
        break;
      case 'salary-low':
        filtered.sort((a, b) => a.salary - b.salary);
        break;
      case 'match':
        filtered.sort((a, b) => b.matchScore - a.matchScore);
        break;
      case 'latest':
      default:
        filtered.sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
        break;
    }

    // Always put pinned jobs first
    return filtered.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return 0;
    });
  }

  private generateMatchReason(job: Job): string {
    const reasons = [];
    if (job.matchScore > 90) reasons.push('Perfect skill alignment');
    if (job.salary > 150000) reasons.push('Top-tier compensation');
    if (job.type === 'Remote') reasons.push('Full remote flexibility');
    if (job.dna.balance > 80) reasons.push('Excellent work-life balance');
    if (job.dna.growth > 80) reasons.push('High career growth potential');
    
    if (reasons.length === 0) return 'Matches your professional profile.';
    return reasons.slice(0, 2).join(' + ') + '.';
  }

  getCompanies(): string[] {
    return Array.from(new Set(JOBS.map(job => job.company))).sort();
  }

  getLocations(): string[] {
    return Array.from(new Set(JOBS.map(job => job.location))).sort();
  }

  getTypes(): string[] {
    return Array.from(new Set(JOBS.map(job => job.type))).sort();
  }

  getMoods(): string[] {
    return Array.from(new Set(JOBS.map(job => job.mood))).sort();
  }

  toggleSaveJob(jobId: string) {
    if (this.savedJobs.has(jobId)) {
      this.savedJobs.delete(jobId);
    } else {
      this.savedJobs.add(jobId);
      this.addPoints(5); // Gamification: +5 points for saving
    }
    this.saveToLocalStorage();
  }

  togglePinJob(jobId: string) {
    if (this.pinnedJobs.has(jobId)) {
      this.pinnedJobs.delete(jobId);
    } else {
      this.pinnedJobs.add(jobId);
      this.addPoints(10); // Gamification: +10 points for pinning
    }
    this.saveToLocalStorage();
  }

  isJobPinned(jobId: string): boolean {
    return this.pinnedJobs.has(jobId);
  }

  isJobSaved(jobId: string): boolean {
    return this.savedJobs.has(jobId);
  }

  getSavedJobs(): Job[] {
    return JOBS.filter(job => this.savedJobs.has(job.id));
  }

  getSavedCount(): number {
    return this.savedJobs.size;
  }

  addToRecentlyViewed(job: Job) {
    const isNewView = !this.recentlyViewed.includes(job.id);
    this.recentlyViewed = [job.id, ...this.recentlyViewed.filter(id => id !== job.id)].slice(0, 10);
    
    if (isNewView) {
      this.addPoints(2); // Gamification: +2 points for viewing a new job
    }
    
    this.saveToLocalStorage();
  }

  getRecentlyViewed(): Job[] {
    return this.recentlyViewed.map(id => JOBS.find(j => j.id === id)).filter(Boolean) as Job[];
  }

  updateFilters(newFilters: Partial<FilterState>) {
    this.filters = { ...this.filters, ...newFilters };
  }

  updateSort(sortBy: SortOption) {
    this.filters.sortBy = sortBy;
  }

  resetFilters() {
    this.filters = {
      search: '',
      company: '',
      role: '',
      location: '',
      type: '',
      mood: '',
      sortBy: 'latest'
    };
  }

  getFilters(): FilterState {
    return { ...this.filters };
  }

  toggleCompareJob(jobId: string) {
    if (this.compareList.has(jobId)) {
      this.compareList.delete(jobId);
    } else {
      if (this.compareList.size >= 3) {
        throw new Error('You can only compare up to 3 jobs at a time.');
      }
      this.compareList.add(jobId);
    }
  }

  isJobInCompare(jobId: string): boolean {
    return this.compareList.has(jobId);
  }

  getCompareList(): Job[] {
    return JOBS.filter(job => this.compareList.has(job.id));
  }

  getCompareCount(): number {
    return this.compareList.size;
  }

  clearCompare() {
    this.compareList.clear();
  }
}

export const store = new Store();
