import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';

import { API_ORIGIN } from '../../../../core/api/api.config';
import { ApiResponse } from '../../../../core/models/lead';
import { CopyButtonComponent } from '../../../../shared/copy-button/copy-button.component';
import { SnackbarComponent } from '../../../../shared/snackbar/snackbar.component';
import { LeadsService } from '../../../leads/services/leads.service';
import { CRM_DOCS, CrmDoc, EndpointDoc, UNIVERSAL_API } from '../../data/crm-docs';

@Component({
  selector: 'app-crm-page',
  standalone: true,
  imports: [MatButtonModule, CopyButtonComponent],
  templateUrl: './crm-page.component.html',
  styleUrl: './crm-page.component.scss',
})
export class CrmPageComponent {
  readonly docs = CRM_DOCS;
  readonly universal = UNIVERSAL_API;
  readonly origin = API_ORIGIN;
  selected: CrmDoc = CRM_DOCS[0];
  resultText = '';
  busy = false;

  constructor(
    private readonly leadsService: LeadsService,
    private readonly snackBar: MatSnackBar,
  ) {}

  select(doc: CrmDoc): void {
    this.selected = doc;
    this.resultText = '';
  }

  requestLine(endpoint: Pick<EndpointDoc, 'method' | 'path'>): string {
    return `${endpoint.method} ${this.origin}${endpoint.path}`;
  }

  exampleText(endpoint: EndpointDoc): string {
    return endpoint.example || this.requestLine(endpoint);
  }

  sendSample(): void {
    this.busy = true;
    const payload = JSON.parse(this.selected.create.example) as unknown;

    this.leadsService.createFromCrm(this.selected.id, payload).subscribe({
      next: (response: ApiResponse<unknown>) => {
        this.busy = false;
        this.resultText = JSON.stringify(response, null, 2);
        this.showSnack('success', 'Заявка создана. Посмотрите её на вкладке «Заявки».');
      },
      error: (error: { error?: unknown }) => {
        this.busy = false;
        this.resultText = JSON.stringify(error?.error ?? error, null, 2);
        this.showSnack('error', 'Запрос не принят. Смотрите ответ ниже.');
      },
    });
  }

  loadSampleList(): void {
    this.busy = true;
    this.leadsService.listFromCrm(this.selected.id, { page: 1, limit: 5 }).subscribe({
      next: (response: ApiResponse<unknown>) => {
        this.busy = false;
        this.resultText = JSON.stringify(response, null, 2);
      },
      error: (error: { error?: unknown }) => {
        this.busy = false;
        this.resultText = JSON.stringify(error?.error ?? error, null, 2);
      },
    });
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
