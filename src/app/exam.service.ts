import { Injectable, Signal, WritableSignal, computed, signal } from '@angular/core';

import { AreaResult, ExamItem, ExamSettings, Phase, Question } from './question.model';
import { BANK } from './bank';
import { EXAM } from './exam.config';

const SETTINGS_KEY: string = `${EXAM.badge.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-exam-settings`;
export const PASS_MARK: number = EXAM.passMark;

const DEFAULT_SETTINGS: ExamSettings = {
  instantFeedback: true,
  questionCount: EXAM.questionCount,
  timeLimitMinutes: EXAM.timeLimitMinutes,
  shuffle: true,
};

function shuffled<T>(items: readonly T[]): T[] {
  const copy: T[] = [...items];
  for (let index: number = copy.length - 1; index > 0; index--) {
    const other: number = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

function sameAnswer(given: readonly number[] | undefined, expected: readonly number[]): boolean {
  if (!given || given.length !== expected.length) {
    return false;
  }
  return expected.every((option: number) => given.includes(option));
}

@Injectable({ providedIn: 'root' })
export class ExamService {
  readonly settings: WritableSignal<ExamSettings> = signal<ExamSettings>(this.loadSettings());
  readonly phase: WritableSignal<Phase> = signal<Phase>('start');
  readonly items: WritableSignal<readonly ExamItem[]> = signal<readonly ExamItem[]>([]);
  readonly currentIndex: WritableSignal<number> = signal<number>(0);
  /** Selected original option indexes per question position. */
  readonly answers: WritableSignal<ReadonlyMap<number, readonly number[]>> = signal<ReadonlyMap<number, readonly number[]>>(new Map());
  readonly revealed: WritableSignal<ReadonlySet<number>> = signal<ReadonlySet<number>>(new Set());
  readonly bookmarks: WritableSignal<ReadonlySet<number>> = signal<ReadonlySet<number>>(new Set());
  readonly remainingSeconds: WritableSignal<number> = signal<number>(0);
  readonly poolSize: number = BANK.length;

  readonly current: Signal<ExamItem | undefined> = computed((): ExamItem | undefined => this.items()[this.currentIndex()]);
  readonly answeredCount: Signal<number> = computed((): number => this.answers().size);
  readonly correctCount: Signal<number> = computed((): number =>
    this.items().filter((item: ExamItem, position: number) => this.isCorrect(position)).length,
  );
  readonly score: Signal<number> = computed((): number => {
    const total: number = this.items().length;
    return total === 0 ? 0 : this.correctCount() / total;
  });
  readonly passed: Signal<boolean> = computed((): boolean => this.score() >= PASS_MARK);
  readonly areaResults: Signal<readonly AreaResult[]> = computed((): readonly AreaResult[] => {
    const results: Map<string, { correct: number; total: number }> = new Map();
    this.items().forEach((item: ExamItem, position: number) => {
      const entry: { correct: number; total: number } = results.get(item.question.area) ?? { correct: 0, total: 0 };
      entry.total++;
      if (this.isCorrect(position)) {
        entry.correct++;
      }
      results.set(item.question.area, entry);
    });
    const order: string[] = [...new Set(BANK.map((question: Question) => question.area))];
    return [...results.entries()]
      .sort(([first], [second]) => order.indexOf(first) - order.indexOf(second))
      .map(([area, entry]): AreaResult => ({ area, correct: entry.correct, total: entry.total }));
  });

  private timerHandle: ReturnType<typeof setInterval> | undefined;
  private deadline: number = 0;

  updateSettings(changes: Partial<ExamSettings>): void {
    const next: ExamSettings = { ...this.settings(), ...changes };
    this.settings.set(next);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {
      // storage may be unavailable; the setting then lasts for this visit only
    }
  }

  start(): void {
    const settings: ExamSettings = this.settings();
    const pool: readonly Question[] = settings.shuffle ? shuffled(BANK) : BANK;
    const chosen: Question[] = pool.slice(0, Math.min(settings.questionCount, pool.length));
    this.items.set(chosen.map((question: Question): ExamItem => ({
      question,
      optionOrder: settings.shuffle && question.type !== 'tf'
        ? shuffled(question.options.map((option: string, index: number) => index))
        : question.options.map((option: string, index: number) => index),
    })));
    this.answers.set(new Map());
    this.revealed.set(new Set());
    this.bookmarks.set(new Set());
    this.currentIndex.set(0);
    this.phase.set('exam');
    this.startTimer(settings.timeLimitMinutes);
  }

  select(position: number, option: number): void {
    const item: ExamItem | undefined = this.items()[position];
    if (!item || this.revealed().has(position)) {
      return;
    }
    const previous: readonly number[] = this.answers().get(position) ?? [];
    let next: number[];
    if (item.question.type === 'multi') {
      next = previous.includes(option)
        ? previous.filter((chosen: number) => chosen !== option)
        : previous.length < item.question.correct.length ? [...previous, option] : [...previous];
    } else {
      next = [option];
    }
    const answers: Map<number, readonly number[]> = new Map(this.answers());
    if (next.length === 0) {
      answers.delete(position);
    } else {
      answers.set(position, next);
    }
    this.answers.set(answers);
    if (this.settings().instantFeedback && next.length === item.question.correct.length) {
      this.revealed.set(new Set([...this.revealed(), position]));
    }
  }

  toggleBookmark(position: number): void {
    const bookmarks: Set<number> = new Set(this.bookmarks());
    if (bookmarks.has(position)) {
      bookmarks.delete(position);
    } else {
      bookmarks.add(position);
    }
    this.bookmarks.set(bookmarks);
  }

  goTo(position: number): void {
    if (position >= 0 && position < this.items().length) {
      this.currentIndex.set(position);
      this.phase.set('exam');
      window.scrollTo({ top: 0 });
    }
  }

  isCorrect(position: number): boolean {
    const item: ExamItem | undefined = this.items()[position];
    return !!item && sameAnswer(this.answers().get(position), item.question.correct);
  }

  showReview(): void {
    this.phase.set('review');
    window.scrollTo({ top: 0 });
  }

  finish(): void {
    this.stopTimer();
    this.phase.set('result');
    window.scrollTo({ top: 0 });
  }

  restart(): void {
    this.stopTimer();
    this.phase.set('start');
  }

  private startTimer(minutes: number): void {
    this.stopTimer();
    if (minutes <= 0) {
      this.remainingSeconds.set(0);
      return;
    }
    this.deadline = Date.now() + minutes * 60_000;
    this.remainingSeconds.set(minutes * 60);
    this.timerHandle = setInterval((): void => {
      const seconds: number = Math.max(0, Math.round((this.deadline - Date.now()) / 1000));
      this.remainingSeconds.set(seconds);
      if (seconds === 0) {
        this.finish();
      }
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timerHandle !== undefined) {
      clearInterval(this.timerHandle);
      this.timerHandle = undefined;
    }
  }

  private loadSettings(): ExamSettings {
    try {
      const stored: string | null = localStorage.getItem(SETTINGS_KEY);
      return stored ? { ...DEFAULT_SETTINGS, ...(JSON.parse(stored) as Partial<ExamSettings>) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }
}
