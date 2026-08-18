import { Component, Inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';

import { NgxMaskDirective } from 'ngx-mask';

import { Lead, LeadStatus, STATUS_LABELS, UpdateLeadRequest } from '../../../../core/models/lead';
import {
  COMMENT_MAX,
  LeadFieldErrors,
  NAME_MAX,
  PHONE_PLACEHOLDER,
  SOURCE_MAX,
  extractLocalPhoneDigits,
  formatPhoneDisplay,
  validateLeadFields,
} from '../../../../core/validation/lead-fields';
import { SnackbarComponent } from '../../../../shared/snackbar/snackbar.component';
import { LeadsService } from '../../services/leads.service';

@Component({
  selector: 'app-lead-card',
  standalone: true,
  imports: [FormsModule, MatDialogModule, MatButtonModule, MatIconModule, NgxMaskDirective],
  templateUrl: './lead-card.component.html',
  styleUrl: './lead-card.component.scss',
})
export class LeadCardComponent implements OnInit {
  lead: Lead | null = null;
  draft: UpdateLeadRequest = {};
  errors: LeadFieldErrors = {};
  isEditing = false;
  isSaving = false;
  changed = false;
  readonly nameMax = NAME_MAX;
  readonly sourceMax = SOURCE_MAX;
  readonly commentMax = COMMENT_MAX;
  readonly phonePlaceholder = PHONE_PLACEHOLDER;
  readonly statuses = Object.entries(STATUS_LABELS) as Array<[LeadStatus, string]>;
  private submitted = false;

  get canSubmit(): boolean {
    return !this.isSaving && !!validateLeadFields({
      name: this.draft.name ?? '',
      phone: this.draft.phone ?? '',
      source: this.draft.source ?? '',
      comment: this.draft.comment,
    }).values;
  }

  formatPhone(value: string | null | undefined): string {
    return formatPhoneDisplay(value);
  }

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { leadId: string },
    private readonly dialogRef: MatDialogRef<LeadCardComponent, boolean>,
    private readonly leadsService: LeadsService,
    private readonly snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  close(): void {
    this.dialogRef.close(this.changed);
  }

  startEdit(): void {
    if (!this.lead) {
      return;
    }

    this.fillDraft(this.lead);
    this.isEditing = true;
  }

  cancelEdit(): void {
    if (this.lead) {
      this.fillDraft(this.lead);
    }

    this.errors = {};
    this.submitted = false;
    this.isEditing = false;
  }

  onFieldChange(): void {
    this.refreshErrors();
  }

  save(): void {
    if (!this.lead) {
      return;
    }

    this.submitted = true;
    const result = validateLeadFields({
      name: this.draft.name ?? '',
      phone: this.draft.phone ?? '',
      source: this.draft.source ?? '',
      comment: this.draft.comment,
    });
    this.errors = result.errors;

    if (!result.values) {
      this.showSnack('error', 'Проверьте поля: имя, телефон и источник');
      return;
    }

    this.isSaving = true;
    this.leadsService.update(this.lead.id, result.values).subscribe({
      next: (response) => {
        this.lead = response.data;
        this.isSaving = false;
        this.isEditing = false;
        this.submitted = false;
        this.errors = {};
        this.changed = true;
        this.showSnack('success', 'Заявка сохранена');
      },
      error: (error: { error?: { message?: string } }) => {
        this.isSaving = false;
        this.showSnack('error', error?.error?.message || 'Не удалось сохранить заявку');
      },
    });
  }

  changeStatus(status: LeadStatus): void {
    if (!this.lead || this.lead.status === status) {
      return;
    }

    this.leadsService.patch(this.lead.id, { status }).subscribe({
      next: (response) => {
        this.lead = response.data;
        this.draft.status = status;
        this.changed = true;
        this.showSnack('success', 'Статус обновлён');
      },
      error: () => this.showSnack('error', 'Не удалось сменить статус'),
    });
  }

  private load(): void {
    this.leadsService.getById(this.data.leadId).subscribe({
      next: (response) => {
        this.lead = response.data;
        if (this.lead) {
          this.fillDraft(this.lead);
        }
      },
      error: () => this.showSnack('error', 'Не удалось загрузить заявку'),
    });
  }

  private fillDraft(lead: Lead): void {
    this.draft = {
      name: lead.name,
      phone: extractLocalPhoneDigits(lead.phone),
      comment: lead.comment,
      source: lead.source,
      status: lead.status,
    };
    this.errors = {};
    this.submitted = false;
  }

  private refreshErrors(): void {
    const { errors } = validateLeadFields({
      name: this.draft.name ?? '',
      phone: this.draft.phone ?? '',
      source: this.draft.source ?? '',
      comment: this.draft.comment,
    });

    if (this.submitted) {
      this.errors = errors;
      return;
    }

    this.errors = this.draft.phone && errors.phone ? { phone: errors.phone } : {};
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
