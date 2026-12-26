export type QuestionType = 'single' | 'multi' | 'tf';

export interface Question {
  readonly id: number;
  readonly area: string;
  readonly type: QuestionType;
  readonly text: string;
  readonly options: readonly string[];
  readonly correct: readonly number[];
  readonly explanation: string;
  readonly section: string;
}

/** One question as it appears in an exam run: options in display order. */
export interface ExamItem {
  readonly question: Question;
  readonly optionOrder: readonly number[];
}

export interface ExamSettings {
  readonly instantFeedback: boolean;
  readonly questionCount: number;
  readonly timeLimitMinutes: number;
  readonly shuffle: boolean;
}

export type Phase = 'start' | 'exam' | 'review' | 'result';

export interface AreaResult {
  readonly area: string;
  readonly correct: number;
  readonly total: number;
}
