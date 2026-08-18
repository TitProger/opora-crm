import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NgxMaskDirective } from 'ngx-mask';

import { CreateLeadRequest } from '../../../../core/models/lead';
import {
  COMMENT_MAX,
  LeadFieldErrors,
  NAME_MAX,
  PHONE_PLACEHOLDER,
  SOURCE_MAX,
  validateLeadFields,
} from '../../../../core/validation/lead-fields';
import { SnackbarComponent } from '../../../../shared/snackbar/snackbar.component';
import { LeadsService } from '../../services/leads.service';

@Component({
  selector: 'app-create-lead-dialog',
  standalone: true,
  imports: [FormsModule, MatDialogModule, MatButtonModule, NgxMaskDirective],
  templateUrl: './create-lead-dialog.component.html',
  styleUrl: './create-lead-dialog.component.scss',
})
export class CreateLeadDialogComponent {
  readonly nameMax = NAME_MAX;
  readonly sourceMax = SOURCE_MAX;
  readonly commentMax = COMMENT_MAX;
  readonly phonePlaceholder = PHONE_PLACEHOLDER;
  form: CreateLeadRequest = {
    name: '',
    phone: '',
    comment: '',
    source: 'сайт',
  };
  errors: LeadFieldErrors = {};
  isSaving = false;
  private submitted = false;

  get canSubmit(): boolean {
    return !this.isSaving && !!validateLeadFields(this.form).values;
  }

  constructor(
    private readonly dialogRef: MatDialogRef<CreateLeadDialogComponent, boolean>,
    private readonly leadsService: LeadsService,
    private readonly snackBar: MatSnackBar,
  ) {}

  onFieldChange(): void {
    this.refreshErrors();
  }

  save(): void {
    this.submitted = true;
    const result = validateLeadFields(this.form);
    this.errors = result.errors;

    if (!result.values) {
      this.showSnack('error', 'Проверьте поля: имя, телефон и источник');
      return;
    }

    this.isSaving = true;
    this.leadsService.create(result.values).subscribe({
      next: () => {
        this.isSaving = false;
        this.showSnack('success', 'Заявка создана');
        this.dialogRef.close(true);
      },
      error: (error: { error?: { message?: string } }) => {
        this.isSaving = false;
        this.showSnack('error', error?.error?.message || 'Не удалось создать заявку');
      },
    });
  }

  private refreshErrors(): void {
    const { errors } = validateLeadFields(this.form);

    if (this.submitted) {
      this.errors = errors;
      return;
    }

    this.errors = this.form.phone && errors.phone ? { phone: errors.phone } : {};
  }

  private showSnack(type: 'success' | 'error', message: string): void {
    this.snackBar.openFromComponent(SnackbarComponent, {
      data: [type, message],
      duration: 2500,
      verticalPosition: 'bottom',
      horizontalPosition: 'end',
    });
  }
}
