
export enum ProficiencyLevel {
  A1 = 'A1',
  A2 = 'A2',
  B1 = 'B1',
  B2 = 'B2',
  C1 = 'C1',
  C2 = 'C2',
  UNKNOWN = 'UNKNOWN'
}

export enum ViewState {
  ONBOARDING = 'ONBOARDING',
  ASSESSMENT = 'ASSESSMENT',
  DASHBOARD = 'DASHBOARD',
  PRACTICE_READING = 'PRACTICE_READING',
  PRACTICE_WRITING = 'PRACTICE_WRITING',
  PRACTICE_SPEAKING = 'PRACTICE_SPEAKING',
  PRACTICE_GRAMMAR = 'PRACTICE_GRAMMAR',
}

export interface UserProfile {
  name: string;
  level: ProficiencyLevel;
  xp: number;
  streak: number;
  completedModules: string[];
}

export interface AssessmentQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number; // 0-3
  difficulty: ProficiencyLevel;
}

export interface StudyModule {
  id: string;
  title: string;
  description: string;
  focus: 'DELE' | 'Daily Life';
  type: 'READING' | 'GRAMMAR' | 'VOCABULARY';
  difficulty: ProficiencyLevel;
  completed: boolean;
  videoTopic?: string; // Topic for the multimedia content
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  correction?: string;
}

export interface WritingCorrection {
  original: string;
  corrected: string;
  feedback: string;
  score: number;
}

export interface GrammarExercise {
  title: string;
  explanation: string; // Markdown/HTML allowed
  videoSearchQuery: string;
  practice: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export interface ReadingSentence {
  original: string;
  translation: string;
  grammarNote: string;
  keywords: { word: string; definition: string }[];
}

export interface ComplexAnalysis {
  sentence: string;
  translation: string;
  breakdown: string; // Detailed structural analysis
}

export interface ReadingExercise {
  title: string;
  sentences: ReadingSentence[]; // Structured content instead of plain string
  videoTopic: string;
  questions: {
    question: string;
    answer: string;
  }[];
  complexAnalysis: ComplexAnalysis[]; // Long sentence breakdown
}
