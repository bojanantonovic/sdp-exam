import { Component, Signal, WritableSignal, computed, inject, signal } from '@angular/core';

import { ExamService, PASS_MARK } from './exam.service';
import { AreaResult, ExamItem } from './question.model';
import { QuestionView } from './question-view';

interface ResultRow {
  readonly item: ExamItem;
  readonly position: number;
}

@Component({
  selector: 'app-result-page',
  imports: [QuestionView],
  template: `
    <h1>Result</h1>
    <div class="score" [class.passed]="exam.passed()" [class.failed]="!exam.passed()">
      <p class="score-value">{{ scorePercent() }} %</p>
      <p>{{ exam.correctCount() }} of {{ exam.items().length }} correct ·
        {{ exam.passed() ? 'Passed' : 'Not passed' }} (pass mark {{ passMarkPercent }} %)</p>
    </div>

    <h2>By focus area</h2>
    <table>
      <thead><tr><th>Area</th><th>Correct</th><th>Share</th></tr></thead>
      <tbody>
        @for (row of exam.areaResults(); track row.area) {
          <tr>
            <td>{{ row.area }}</td>
            <td>{{ row.correct }} / {{ row.total }}</td>
            <td><span class="bar"><span class="bar-fill" [style.width.%]="areaPercent(row)"></span></span> {{ areaPercent(row) }} %</td>
          </tr>
        }
      </tbody>
    </table>

    <h2>Questions</h2>
    <label class="switch-row">
      <input type="checkbox" [checked]="onlyWrong()" (change)="onlyWrong.set(!onlyWrong())" />
      <span>Show only questions that were not answered correctly</span>
    </label>
    @for (row of shownRows(); track row.item.question.id) {
      <section class="question-card">
        <p class="question-number">Question {{ row.position + 1 }}</p>
        <app-question-view [item]="row.item" [position]="row.position" [solution]="true" />
      </section>
    } @empty {
      <p>All questions were answered correctly.</p>
    }

    <div class="actions">
      <button type="button" class="primary" (click)="exam.restart()">New exam</button>
    </div>
  `,
})
export class ResultPage {
  protected readonly exam: ExamService = inject(ExamService);
  protected readonly passMarkPercent: number = Math.round(PASS_MARK * 100);
  protected readonly onlyWrong: WritableSignal<boolean> = signal<boolean>(true);
  protected readonly scorePercent: Signal<number> = computed((): number => Math.round(this.exam.score() * 100));
  protected readonly shownRows: Signal<readonly ResultRow[]> = computed((): readonly ResultRow[] =>
    this.exam.items()
      .map((item: ExamItem, position: number): ResultRow => ({ item, position }))
      .filter((row: ResultRow) => !this.onlyWrong() || !this.exam.isCorrect(row.position)),
  );

  protected areaPercent(row: AreaResult): number {
    return Math.round((row.correct / row.total) * 100);
  }
}
