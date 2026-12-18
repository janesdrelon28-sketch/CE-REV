export type ExamGroup = "MSTC" | "HGE" | "PSAD";

export type Provenance =
  | "Drive Source"
  | "Verified CELE Reference"
  | "AI Supplementary"
  | "Needs Review";

export type DifficultyLevel =
  | "Beginner"
  | "Basic"
  | "Intermediate"
  | "Advanced"
  | "Board Exam Level";

export type ProcessingStatus =
  | "Discovered"
  | "Pending import"
  | "Imported"
  | "Processing"
  | "Processed"
  | "Needs manual review"
  | "Unsupported"
  | "Failed";

export interface Topic {
  id: string;
  subjectId: string;
  examGroup: ExamGroup;
  name: string;
  subtopics: string[];
  isOfficialPRC: boolean;
  difficulty: DifficultyLevel;
  prerequisites: string[]; // topic IDs
  estimatedHours: number;
  prcPriority: "High" | "Medium" | "Standard";
}

export interface Subject {
  id: string;
  slug: string;
  code: string;
  name: string;
  examGroup: ExamGroup;
  examGroupName: string;
  prcWeightPct: number;
  examDurationHours: number;
  examScheduleNote: string;
  description: string;
  topics: Topic[];
}

export interface FormulaVariable {
  symbol: string;
  meaning: string;
  unit: string;
}

export interface Formula {
  id: string;
  subjectId: string;
  topicId: string;
  examGroup: ExamGroup;
  name: string;
  latex: string;
  variables: FormulaVariable[];
  units: string;
  application: string;
  assumptions: string;
  notes: string;
  relatedFormulaIds: string[];
  exampleProblem: string;
  provenance: Provenance;
  sourceRef: string;
}

export interface WorkedExample {
  title: string;
  statement: string;
  given: string[];
  steps: { label: string; equation?: string; explanation: string }[];
  finalAnswer: string;
  units: string;
  sourceRef: string;
}

export interface Lesson {
  id: string;
  subjectId: string;
  topicId: string;
  examGroup: ExamGroup;
  title: string;
  overview: string;
  detailedExplanation: string[];
  definitions: { term: string; definition: string }[];
  fundamentalConcepts: string[];
  importantPrinciples: string[];
  equations: { name: string; latex: string; units: string; breakdown: string }[];
  assumptionsAndLimitations: string[];
  engineeringApplications: string[];
  workedExamples: WorkedExample[];
  commonMistakes: string[];
  examTips: string[];
  relatedTopicIds: string[];
  linkedCalculatorIds: string[];
  provenance: Provenance;
  sourceRef: string;
  sourcePageRef?: string;
}

export interface SolutionMethodComparison {
  methodName: string;
  steps: string[];
  equations: string[];
  assumptions: string;
  advantages: string;
  limitations: string;
  estimatedMinutes: number;
  finalAnswer: string;
}

export interface ProblemOption {
  id: string;
  label: string;
  text: string;
  eliminationReason: string;
  commonMisconception?: string;
}

export interface Problem {
  id: string;
  subjectId: string;
  topicId: string;
  examGroup: ExamGroup;
  difficulty: DifficultyLevel;
  questionType:
    | "Multiple Choice"
    | "True or False"
    | "Numerical"
    | "Formula Identification"
    | "Fill in the Blanks"
    | "Step-by-Step";
  statement: string;
  given: string[];
  required: string;
  relevantFormulas: string[];
  options?: ProblemOption[];
  correctAnswer: string; // option id for MCQ, or exact string
  correctNumeric?: number;
  unit?: string;
  tolerancePct?: number;
  hints: string[];
  solutionSteps: { step: number; description: string; equation?: string }[];
  engineeringPrinciple: string;
  commonMistakes: string[];
  solutionComparisons?: SolutionMethodComparison[];
  /** Optional parametric generator template for Random Problem Generator */
  parametricTemplate?: {
    kind:
      | "beam_udl_moment"
      | "beam_udl_deflection"
      | "soil_void_ratio"
      | "darcy_headloss"
      | "manning_rect_channel"
      | "horizontal_curve_tangent"
      | "ssd_aashto"
      | "axial_deformation"
      | "rc_beam_moment";
  };
  provenance: Provenance;
  sourceRef: string;
}

export interface DriveFolderRecord {
  id: string;
  name: string;
  path: string;
  parentId: string | null;
  subjectGroup: ExamGroup | "ALL" | "UNASSIGNED";
  modifiedTime: string;
  fileCount: number;
}

export interface DriveFileRecord {
  id: string;
  driveFileId?: string;
  originalFilename: string;
  drivePath: string;
  mimeType: string;
  fileSizeBytes: number;
  importedAt: string;
  driveModifiedTime?: string;
  assignedGroup: ExamGroup | "UNASSIGNED";
  assignedTopic: string | null;
  processingStatus: ProcessingStatus;
  extractionStatus: string;
  extractedPages: number;
  extractedTextPreview: string;
  isDuplicate: boolean;
  duplicateOf: string | null;
  errorStatus: string | null;
  sourceUrl?: string;
  localObjectUrl?: string;
}

export interface DriveInventory {
  rootFolderId: string;
  rootFolderName: string;
  rootFolderUrl: string;
  accountEmail: string;
  lastSyncedAt: string;
  syncSource: string;
  auditSummary: {
    totalFoldersDiscovered: number;
    totalFilesDiscovered: number;
    imported: number;
    processed: number;
    awaitingProcessing: number;
    unsupported: number;
    failed: number;
    duplicates: number;
    needsManualReview: number;
  };
  folders: DriveFolderRecord[];
  files: DriveFileRecord[];
  importLogs: { timestamp: string; level: "info" | "warn" | "error"; message: string }[];
}

export interface MistakeRecord {
  id: string;
  problemId: string;
  subjectId: string;
  topicId: string;
  examGroup: ExamGroup;
  userAnswer: string;
  correctAnswer: string;
  mistakeCount: number;
  resolved: boolean;
  lastMissedAt: string;
}

export interface ExamAttempt {
  id: string;
  mode: "Custom Quiz" | "PRC Mock Exam" | "Subject Drill";
  examGroup: ExamGroup | "ALL";
  title: string;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  scorePct: number;
  durationSeconds: number;
  avgTimePerQuestion: number;
  topicBreakdown: Record<string, { correct: number; total: number }>;
  createdAt: string;
}

export interface FlashcardReviewState {
  cardId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
  lastRating?: "Again" | "Hard" | "Good" | "Easy";
}

export interface PersonalNote {
  id: string;
  title: string;
  folder: string;
  subjectId?: string;
  topicId?: string;
  tags: string[];
  content: string;
  bookmarked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudySessionLog {
  id: string;
  date: string; // YYYY-MM-DD
  activityType: "Lesson" | "Practice" | "Exam" | "Game" | "Calculator" | "Focus";
  subjectId?: string;
  examGroup?: ExamGroup;
  durationMinutes: number;
  questionsAnswered?: number;
  correctCount?: number;
  xpEarned: number;
  label: string;
}

export interface PlannedSession {
  id: string;
  date: string;
  examGroup: ExamGroup;
  topicId: string;
  topicName: string;
  hours: number;
  completed: boolean;
}

export interface LessonUserMeta {
  completed: boolean;
  bookmarked: boolean;
  flaggedDifficult: boolean;
  highlights: string[];
  personalNote: string;
}

export interface UserState {
  profile: {
    name: string;
    targetExamDate: string;
    dailyStudyGoalMinutes: number;
    numericalTolerancePct: number;
    theme: "light" | "dark";
  };
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  achievements: string[];
  gameHighScores: Record<string, number>;
  dailyChallengeCompletedDates: string[];
  lessonMeta: Record<string, LessonUserMeta>;
  favoriteFormulaIds: string[];
  recentFormulaIds: string[];
  solvedProblemIds: string[];
  problemAttempts: {
    problemId: string;
    topicId: string;
    examGroup: ExamGroup;
    correct: boolean;
    timeSeconds: number;
    timestamp: string;
  }[];
  examAttempts: ExamAttempt[];
  mistakes: MistakeRecord[];
  flashcardStates: Record<string, FlashcardReviewState>;
  personalNotes: PersonalNote[];
  studySessions: StudySessionLog[];
  plannerSessions: PlannedSession[];
  calculatorHistory: {
    id: string;
    calculatorId: string;
    calculatorName: string;
    summary: string;
    timestamp: string;
  }[];
  uploadedMaterials: DriveFileRecord[];
}
