import { Component, inject } from '@angular/core';

import { ExamService, PASS_MARK } from './exam.service';
import { ExamSettings } from './question.model';
import { EXAM } from './exam.config';
import { ExamConfig } from './exam-config.model';

@Component({
  selector: 'app-start-page',
  template: `
    <h1>{{ config.title }} – practice exam</h1>
    <p>
      The exam simulates the real assessment: {{ config.formats }},
      a time limit, bookmarks and free navigation between the questions.
    </p>

    <table class="facts">
      <tr><th>Questions</th><td>{{ exam.settings().questionCount }} from a pool of {{ exam.poolSize }}</td></tr>
      <tr><th>Time limit</th><td>{{ timeLimitText() }}</td></tr>
      <tr><th>Passing score</th><td>{{ passMarkPercent }} %</td></tr>
    </table>

    <h2>Settings</h2>
    <div class="settings">
      <label class="switch-row">
        <input type="checkbox" [checked]="exam.settings().instantFeedback" (change)="toggle('instantFeedback', $event)" />
        <span><strong>Show the answer after each question</strong><br />
          <small>Practice mode: the correct answer and the explanation appear as soon as you have answered.
          Turn it off for a realistic exam, where you see the results only at the end.</small></span>
      </label>
      <label class="switch-row">
        <input type="checkbox" [checked]="exam.settings().shuffle" (change)="toggle('shuffle', $event)" />
        <span><strong>Shuffle questions and answers</strong></span>
      </label>
      <label class="field-row">
        <span>Number of questions</span>
        <select (change)="setNumber('questionCount', $event)">
          @for (count of questionCounts; track count) {
            <option [value]="count" [selected]="count === exam.settings().questionCount">{{ count }}</option>
          }
        </select>
      </label>
      <label class="field-row">
        <span>Time limit</span>
        <select (change)="setNumber('timeLimitMinutes', $event)">
          @for (minutes of timeLimits; track minutes) {
            <option [value]="minutes" [selected]="minutes === exam.settings().timeLimitMinutes">{{ minutes === 0 ? 'none' : minutes + ' min' }}</option>
          }
        </select>
      </label>
    </div>

    <div class="exam">
      <p><strong>Exam tip.</strong> {{ config.tip }}</p>
    </div>

    <p><button type="button" class="primary" (click)="exam.start()">Start exam</button></p>
  `,
})
export class StartPage {
  protected readonly exam: ExamService = inject(ExamService);
  protected readonly passMarkPercent: number = Math.round(PASS_MARK * 100);
  protected readonly config: ExamConfig = EXAM;
  protected readonly questionCounts: readonly number[] = EXAM.questionCounts;
  protected readonly timeLimits: readonly number[] = EXAM.timeLimits;

  protected timeLimitText(): string {
    const minutes: number = this.exam.settings().timeLimitMinutes;
    return minutes === 0 ? 'none' : `${minutes} minutes`;
  }

  protected toggle(key: 'instantFeedback' | 'shuffle', event: Event): void {
    const checked: boolean = (event.target as HTMLInputElement).checked;
    this.exam.updateSettings({ [key]: checked } as Partial<ExamSettings>);
  }

  protected setNumber(key: 'questionCount' | 'timeLimitMinutes', event: Event): void {
    const value: number = Number((event.target as HTMLSelectElement).value);
    this.exam.updateSettings({ [key]: value } as Partial<ExamSettings>);
  }
}
