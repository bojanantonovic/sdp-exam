import { Question } from './question.model';
import { QUESTIONS } from './questions';
import { GENERATED } from './generated';

/** All questions: the hand-written situation questions first, then the term questions from the refresher. */
export const BANK: readonly Question[] = [...QUESTIONS, ...GENERATED];
