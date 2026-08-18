import { Component, Inject } from '@angular/core';
import { MAT_SNACK_BAR_DATA, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-snackbar',
  standalone: true,
  imports: [MatSnackBarModule, MatIconModule],
  templateUrl: './snackbar.component.html',
  styleUrl: './snackbar.component.scss',
})
export class SnackbarComponent {
  icon = 'info';
  colorIcon = '#0288D1';
  colorText = '#014361';
  colorBackground = '#E5F6FD';

  constructor(@Inject(MAT_SNACK_BAR_DATA) public data: [string, string]) {
    switch (data[0]) {
      case 'success':
        this.icon = 'task_alt';
        this.colorIcon = '#2E7D32';
        this.colorText = '#1E4620';
        this.colorBackground = '#EDF7ED';
        break;
      case 'error':
        this.icon = 'info';
        this.colorIcon = '#D32F2F';
        this.colorText = '#5F2120';
        this.colorBackground = '#FDEDED';
        break;
    }
  }
}
