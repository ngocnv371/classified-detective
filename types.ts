
export interface DossierArticle {
  id: string;
  title: string;
  summary: string;
  status: 'CLASSIFIED' | 'DECLASSIFIED' | 'TOP_SECRET';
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
