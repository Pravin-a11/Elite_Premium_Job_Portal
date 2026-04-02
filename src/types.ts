export interface JobDNA {
  salary: number;
  growth: number;
  balance: number;
  flexibility: number;
}

export interface CareerStep {
  role: string;
  isCurrent?: boolean;
}

export type JobMood = 'Fast-paced' | 'Chill work' | 'High growth' | 'Creative' | 'Stable';

export interface Job {
  id: string;
  title: string;
  company: string;
  logo: string;
  salary: number;
  salaryRange: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Internship' | 'Remote' | 'Hybrid';
  category: 'Developer' | 'Designer' | 'Manager' | 'Marketing' | 'Sales';
  description: string;
  postedAt: string;
  tags: string[];
  skills: string[];
  matchScore: number;
  mood: JobMood;
  dna: JobDNA;
  careerPath: CareerStep[];
  urgency: 'Closing Soon' | 'Act Fast' | 'New';
  isPinned?: boolean;
  matchReason?: string;
}

export type SortOption = 'latest' | 'salary-high' | 'salary-low' | 'match';

export type AppView = 'browse' | 'companies' | 'insights' | 'dashboard' | 'saved' | 'applications' | 'career';

export interface FilterState {
  search: string;
  company: string;
  role: string;
  location: string;
  type: string;
  mood: string;
  sortBy: SortOption;
}

export interface UserState {
  points: number;
  level: number;
  experience: number;
}
