import { Component, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';

import { SnackbarComponent } from '../snackbar/snackbar.component';

@Component({
  selector: 'app-copy-button',
  standalone: true,
  imports: [MatButtonModule, MatIcon],
  template: `
    <button type="button" mat-stroked-button class="subtitle-button" (click)="copy()">
      <mat-icon>content_copy</mat-icon>
      {{ label }}
    </button>
  `,
  styles: [`
    button {
      height: 32px;
      min-width: auto;
      padding: 0 12px;
      border: 1px solid #9A9A9A;
      background: white;
      color: #3B3B3B;
    }

    mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      margin-right: 6px;
    }
  `],
})
export class CopyButtonComponent {
  @Input({ required: true }) text = '';
  @Input() label = 'Скопировать';

  constructor(private readonly snackBar: MatSnackBar) {}

  copy(): void {
    void navigator.clipboard.writeText(this.text).then(() => {
      this.snackBar.openFromComponent(SnackbarComponent, {
        data: ['success', 'Скопировано'],
        duration: 1500,
        verticalPosition: 'bottom',
        horizontalPosition: 'end',
      });
    });
  }
}
