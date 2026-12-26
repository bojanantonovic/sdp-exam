import { Component, Signal, computed, inject } from '@angular/core';

import { ExamService } from './exam.service';
import { ExamItem } from './question.model';

@Component({
  selector: 'app-review-page',
  template: `
    <h1>Review</h1>
    <p>
      You have answered {{ exam.answeredCount() }} of {{ exam.items().length }} questions.
      @if (unansweredCount() > 0) {
        <strong>{{ unansweredCount() }} unanswered</strong> – they count as wrong.
      }
      Click a question to return to it.
    </p>

    <table>
      <thead><tr><th>#</th><th>Question</th><th>Status</th></tr></thead>
      <tbody>
        @for (item of exam.items(); track item.question.id; let position = $index) {
          <tr (click)="exam.goTo(position)" class="clickable">
            <td>{{ position + 1 }}</td>
            <td>{{ shortText(item) }}</td>
            <td>{{ status(position) }}</td>
          </tr>
        }
      </tbody>
    </table>

    <div class="actions">
      <button type="button" (click)="exam.goTo(exam.currentIndex())">← Back to the exam</button>
      <button type="button" class="primary" (click)="exam.finish()">Submit exam</button>
    </div>
  `,
})
export class ReviewPage {
  protected readonly exam: ExamService = inject(ExamService);
  protected readonly unansweredCount: Signal<number> = computed((): number => this.exam.items().length - this.exam.answeredCount());

  protected shortText(item: ExamItem): string {
    const text: string = item.question.text;
    return text.length > 90 ? `${text.slice(0, 87)}…` : text;
  }

  protected status(position: number): string {
    const parts: string[] = [this.exam.answers().has(position) ? 'answered' : 'unanswered'];
    if (this.exam.bookmarks().has(position)) {
      parts.push('bookmarked');
    }
    return parts.join(', ');
  }
}
