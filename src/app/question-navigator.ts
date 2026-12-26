import { Component, inject } from '@angular/core';

import { ExamService } from './exam.service';

@Component({
  selector: 'app-question-navigator',
  template: `
    <nav class="navigator" aria-label="Questions">
      @for (item of exam.items(); track item.question.id; let position = $index) {
        <button type="button" [class]="cellClass(position)" (click)="exam.goTo(position)"
                [attr.aria-current]="position === exam.currentIndex() ? 'step' : null">
          {{ position + 1 }}
        </button>
      }
    </nav>
  `,
})
export class QuestionNavigator {
  protected readonly exam: ExamService = inject(ExamService);

  protected cellClass(position: number): string {
    const classes: string[] = ['cell'];
    if (position === this.exam.currentIndex()) {
      classes.push('current');
    }
    if (this.exam.answers().has(position)) {
      classes.push('answered');
    }
    if (this.exam.bookmarks().has(position)) {
      classes.push('bookmarked');
    }
    if (this.exam.revealed().has(position)) {
      classes.push(this.exam.isCorrect(position) ? 'right' : 'wrong');
    }
    return classes.join(' ');
  }
}
