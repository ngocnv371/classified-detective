
export interface DossierArticle {
  id: string;
  title: string;
  summary: string;
  status: 'CLASSIFIED' | 'DECLASSIFIED' | 'TOP_SECRET';
  isPremium?: boolean; // New: indicates if it needs a credit to unlock
}

export interface DetectiveProfile {
  codename: string;
  realIdentity: string;
  rank: string;
  threatLevel: 'Low' | 'Medium' | 'Critical' | 'Catastrophic';
  baseOperations: string;
  articles: DossierArticle[];
}

export interface DetailedReport {
  title: string;
  content: string;
  timestamp: string;
  location: string;
}

export interface UserAccount {
  credits: number;
  isPro: boolean;
  investigationsToday: number;
}
