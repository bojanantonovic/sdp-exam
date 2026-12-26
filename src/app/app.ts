import { Component, inject } from '@angular/core';

import { ExamService } from './exam.service';
import { EXAM } from './exam.config';
import { ExamConfig } from './exam-config.model';
import { StartPage } from './start-page';
import { ExamPage } from './exam-page';
import { ReviewPage } from './review-page';
import { ResultPage } from './result-page';

@Component({
  selector: 'app-root',
  imports: [StartPage, ExamPage, ReviewPage, ResultPage],
  template: `
    <header class="masthead">
      <span class="badge exam-badge" [style.background]="config.badgeColor">{{ config.badge }}</span>
      <span class="masthead-title">Practice Exam</span>
    </header>
    <main>
      @switch (exam.phase()) {
        @case ('start') { <app-start-page /> }
        @case ('exam') { <app-exam-page /> }
        @case ('review') { <app-review-page /> }
        @case ('result') { <app-result-page /> }
      }
    </main>
    <footer class="colophon">{{ config.colophon }}</footer>
  `,
})
export class App {
  protected readonly exam: ExamService = inject(ExamService);
  protected readonly config: ExamConfig = EXAM;
}
