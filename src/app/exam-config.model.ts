export interface ExamConfig {
  /** Short name shown in the badge, e.g. «PSM I». */
  readonly badge: string;
  /** Badge colour from the book series. */
  readonly badgeColor: string;
  /** Full name of the certification. */
  readonly title: string;
  readonly questionCount: number;
  readonly timeLimitMinutes: number;
  readonly passMark: number;
  /** Question types used by the real exam. */
  readonly formats: string;
  readonly questionCounts: readonly number[];
  readonly timeLimits: readonly number[];
  readonly tip: string;
  /** Footer: independence notice and sources. */
  readonly colophon: string;
}
