import { Component, InputSignal, Signal, computed, inject, input } from '@angular/core';

import { ExamService } from './exam.service';
import { ExamItem } from './question.model';

@Component({
  selector: 'app-question-view',
  template: `
    <p class="question-meta">
      <span class="badge area">{{ item().question.area }}</span>
      <span class="hint">{{ instruction() }}</span>
    </p>
    <p class="question-text">{{ item().question.text }}</p>

    <ul class="options" [class.locked]="isRevealed()">
      @for (option of item().optionOrder; track option) {
        <li>
          <label [class]="optionClass(option)">
            <input [type]="inputType()" [name]="'question-' + position()"
                   [checked]="isSelected(option)" [disabled]="isRevealed()"
                   (change)="exam.select(position(), option)" />
            <span>{{ item().question.options[option] }}</span>
          </label>
        </li>
      }
    </ul>

    @if (isRevealed()) {
      <div class="feedback" [class.right]="isCorrect()" [class.wrong]="!isCorrect()">
        <p><strong>{{ verdict() }}</strong></p>
        <p>{{ item().question.explanation }}</p>
        <p class="source">Book: «{{ item().question.section }}»</p>
      </div>
    }
  `,
})
export class QuestionView {
  readonly item: InputSignal<ExamItem> = input.required<ExamItem>();
  readonly position: InputSignal<number> = input.required<number>();
  /** Show the solution even if instant feedback is off (used on the result page). */
  readonly solution: InputSignal<boolean> = input<boolean>(false);

  protected readonly exam: ExamService = inject(ExamService);

  protected readonly isRevealed: Signal<boolean> = computed((): boolean =>
    this.solution() || this.exam.revealed().has(this.position()),
  );
  protected readonly isCorrect: Signal<boolean> = computed((): boolean => this.exam.isCorrect(this.position()));

  protected instruction(): string {
    const question = this.item().question;
    if (question.type === 'multi') {
      return `Choose ${question.correct.length} answers.`;
    }
    return question.type === 'tf' ? 'True or false?' : 'Choose the best answer.';
  }

  protected inputType(): string {
    return this.item().question.type === 'multi' ? 'checkbox' : 'radio';
  }

  protected isSelected(option: number): boolean {
    return (this.exam.answers().get(this.position()) ?? []).includes(option);
  }

  protected optionClass(option: number): string {
    if (!this.isRevealed()) {
      return this.isSelected(option) ? 'option selected' : 'option';
    }
    const isRight: boolean = this.item().question.correct.includes(option);
    if (isRight) {
      return 'option right';
    }
    return this.isSelected(option) ? 'option wrong' : 'option';
  }

  protected verdict(): string {
    if (this.isCorrect()) {
      return 'Correct.';
    }
    return this.exam.answers().has(this.position()) ? 'Not correct.' : 'Not answered.';
  }
}
