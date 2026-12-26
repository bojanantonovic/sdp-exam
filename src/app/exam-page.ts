import { Component, Signal, computed, inject } from '@angular/core';

import { ExamService } from './exam.service';
import { ExamItem } from './question.model';
import { QuestionView } from './question-view';
import { QuestionNavigator } from './question-navigator';

@Component({
  selector: 'app-exam-page',
  imports: [QuestionView, QuestionNavigator],
  template: `
    <div class="exam-bar">
      <span>Question <strong>{{ exam.currentIndex() + 1 }}</strong> of {{ exam.items().length }}</span>
      <span>Answered {{ exam.answeredCount() }}</span>
      @if (exam.settings().timeLimitMinutes > 0) {
        <span class="timer" [class.low]="isTimeLow()">⏱ {{ remainingText() }}</span>
      }
    </div>

    @if (current(); as item) {
      <section class="question-card">
        <app-question-view [item]="item" [position]="exam.currentIndex()" />
        <label class="bookmark">
          <input type="checkbox" [checked]="isBookmarked()" (change)="exam.toggleBookmark(exam.currentIndex())" />
          Bookmark this question for review
        </label>
      </section>
    }

    <div class="actions">
      <button type="button" (click)="previous()" [disabled]="isFirst()">← Previous</button>
      @if (isLast()) {
        <button type="button" class="primary" (click)="exam.showReview()">Review and finish</button>
      } @else {
        <button type="button" class="primary" (click)="next()">Next →</button>
      }
    </div>

    <app-question-navigator />
    <p class="legend">
      <span class="cell answered">1</span> answered
      <span class="cell bookmarked">2</span> bookmarked
      @if (exam.settings().instantFeedback) {
        <span class="cell right">3</span> correct <span class="cell wrong">4</span> not correct
      }
      <button type="button" class="link" (click)="exam.showReview()">Review all questions</button>
    </p>
  `,
})
export class ExamPage {
  protected readonly exam: ExamService = inject(ExamService);
  protected readonly current: Signal<ExamItem | undefined> = this.exam.current;
  protected readonly isFirst: Signal<boolean> = computed((): boolean => this.exam.currentIndex() === 0);
  protected readonly isLast: Signal<boolean> = computed((): boolean => this.exam.currentIndex() === this.exam.items().length - 1);
  protected readonly isBookmarked: Signal<boolean> = computed((): boolean => this.exam.bookmarks().has(this.exam.currentIndex()));
  protected readonly isTimeLow: Signal<boolean> = computed((): boolean => this.exam.remainingSeconds() < 300);

  protected remainingText(): string {
    const seconds: number = this.exam.remainingSeconds();
    const minutes: number = Math.floor(seconds / 60);
    return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
  }

  protected previous(): void {
    this.exam.goTo(this.exam.currentIndex() - 1);
  }

  protected next(): void {
    this.exam.goTo(this.exam.currentIndex() + 1);
  }
}
