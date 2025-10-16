export type Severity = 'error' | 'warning' | 'info';

export interface Issue {
  id: string;
  fileId: string;
  lineNumber: number;
  severity: Severity;
  category: string;
  description: string;
  suggestedFix: string;
}

export interface FileMetrics {
  modularity: number;
  readability: number;
  maintainability: number;
  performance: number;
  security: number;
  documentation: number;
  bestPractices: number;
}

export interface CodeFile {
  id: string;
  name: string;
  path: string;
  content: string;
  correctedContent?: string;
  language: string;
  score: number;
  metrics: FileMetrics;
  issues: Issue[];
}

export interface Review {
  id: string;
  createdAt: string;
  projectName: string;
  overallScore: number;
  files: CodeFile[];
  isAnalyzing?: boolean;
}
