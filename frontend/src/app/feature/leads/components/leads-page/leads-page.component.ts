import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, ElementRef, OnDestroy, AfterViewInit, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButton, MatButtonModule } from '@angular/material/button';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { MatIcon } from '@angular/material/icon';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderRow,
  MatHeaderRowDef,
  MatRow,
  MatRowDef,
  MatTable,
  MatTableDataSource,
  MatTableModule,
} from '@angular/material/table';
import { BehaviorSubject, Observable, Subject, Subscription } from 'rxjs';
import { distinctUntilChanged, map, share, shareReplay, startWith, switchMap, tap } from 'rxjs/operators';

import { AppDialogService } from '../../../../shared/dialog';
import { DataTableComponent } from '../../../../shared/data-table/data-table.component';
import { SearchInputComponent } from '../../../../shared/search-input/search-input.component';
import { Lead, LeadStatus, ListLeadsQuery, STATUS_FILTERS, STATUS_LABELS } from '../../../../core/models/lead';
import { formatPhoneDisplay } from '../../../../core/validation/lead-fields';
import { LeadsService } from '../../services/leads.service';
import { CreateLeadDialogComponent } from '../create-lead-dialog/create-lead-dialog.component';
import { LeadCardComponent } from '../lead-card/lead-card.component';

type SortDir = 'asc' | 'desc';

@Component({
  selector: 'app-leads-page',
  standalone: true,
  imports: [
    AsyncPipe,
    DatePipe,
    FormsModule,
    MatButton,
    MatButtonModule,
    MatButtonToggle,
    MatButtonToggleGroup,
    MatCell,
    MatCellDef,
    MatColumnDef,
    MatHeaderCell,
    MatHeaderRow,
    MatHeaderRowDef,
    MatIcon,
    MatRow,
    MatRowDef,
    MatTable,
    MatTableModule,
    SearchInputComponent,
    DataTableComponent,
  ],
  templateUrl: './leads-page.component.html',
  styleUrl: './leads-page.component.scss',
})
export class LeadsPageComponent implements AfterViewInit, OnDestroy {
  private readonly appDialog = inject(AppDialogService);
  private readonly leadsService = inject(LeadsService);

  readonly statusFilters = STATUS_FILTERS;
  readonly statusLabels = STATUS_LABELS;
  readonly displayedColumns = ['name', 'phone', 'source', 'status', 'comment', 'createdAt'];

  selectedStatus: LeadStatus | '' = '';
  dataSource = new MatTableDataSource<Lead>();
  currentPage = 1;
  isInitialLoading = true;
  isLoadingMore = false;
  sortField = 'createdAt';
  sortDir: SortDir = 'desc';
  counts: Record<string, number> = { NEW: 0, IN_PROGRESS: 0, SUCCESS: 0, REJECTED: 0, total: 0 };

  @ViewChild('scrollTrigger') scrollTrigger!: ElementRef<HTMLElement>;

  private hasMorePages = true;
  private refreshToken = 0;
  private searchText = '';
  private currentLeads: Lead[] = [];
  private observer?: IntersectionObserver;
  private readonly shouldAppend$ = new BehaviorSubject(false);
  private readonly searchParamsSubject$ = new Subject<Record<string, unknown>>();
  private readonly subscriptions = new Subscription();

  private readonly searchParams$ = this.searchParamsSubject$.pipe(
    startWith(this.buildSearchParams(1)),
    distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr)),
  );

  private readonly tableResponse$ = this.searchParams$.pipe(
    switchMap((params) => {
      const { refreshToken: _refreshToken, ...query } = params;
      return this.leadsService.list(query as ListLeadsQuery);
    }),
    tap((response) => {
      this.hasMorePages = Boolean(response.page && response.page.page < response.page.totalPages);
    }),
    shareReplay(1),
  );

  readonly leads$: Observable<Lead[]> = this.tableResponse$.pipe(
    map((response) => {
      const items = Array.isArray(response.data) ? response.data : [];

      this.currentLeads = this.shouldAppend$.value && this.currentLeads.length
        ? [...this.currentLeads, ...items]
        : items;

      return this.currentLeads;
    }),
    tap((leads) => {
      this.dataSource.data = leads;
      this.isInitialLoading = false;
      this.isLoadingMore = false;
    }),
    share(),
  );

  constructor() {
    this.reloadCounts();
    this.subscriptions.add(this.leads$.subscribe());
  }

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !this.isInitialLoading && !this.isLoadingMore && this.hasMorePages) {
          this.showMore();
        }
      });
    }, { rootMargin: '50px', threshold: 0.1 });

    if (this.scrollTrigger) {
      this.observer.observe(this.scrollTrigger.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.observer?.disconnect();
  }

  filterByStatus(status: LeadStatus | ''): void {
    this.selectedStatus = status;
    this.resetAndLoad();
  }

  filterBySearch(value: string): void {
    this.searchText = value.trim();
    this.resetAndLoad();
  }

  toggleSort(field: string): void {
    if (this.sortField === field) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDir = 'asc';
    }

    this.resetAndLoad();
  }

  sortIcon(field: string): string {
    if (this.sortField !== field) {
      return 'unfold_more';
    }

    return this.sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward';
  }

  statusLabel(status: string): string {
    return this.statusLabels[status as LeadStatus] ?? status;
  }

  formatPhone(value: string | null | undefined): string {
    return formatPhoneDisplay(value);
  }

  openCreate(): void {
    this.appDialog.open(CreateLeadDialogComponent, 'small').afterClosed().subscribe((created) => {
      if (created) {
        this.refreshTable();
      }
    });
  }

  openCard(lead: Lead): void {
    this.appDialog.open(LeadCardComponent, 'large', { data: { leadId: lead.id } }).afterClosed().subscribe((changed) => {
      if (changed) {
        this.refreshTable();
      }
    });
  }

  private showMore(): void {
    this.currentPage += 1;
    this.isLoadingMore = true;
    this.shouldAppend$.next(true);
    this.searchParamsSubject$.next(this.buildSearchParams(this.currentPage));
  }

  private refreshTable(): void {
    this.reloadCounts();
    this.resetAndLoad();
  }

  private resetAndLoad(): void {
    this.currentPage = 1;
    this.isInitialLoading = true;
    this.isLoadingMore = false;
    this.shouldAppend$.next(false);
    this.currentLeads = [];
    this.refreshToken += 1;
    this.searchParamsSubject$.next(this.buildSearchParams(1));
  }

  private reloadCounts(): void {
    this.leadsService.counts().subscribe((response) => {
      this.counts = response.data ?? this.counts;
    });
  }

  private buildSearchParams(page: number): Record<string, unknown> {
    const looksLikePhone = /^\+?\d[\d\s()-]{4,}$/.test(this.searchText);

    return {
      page,
      limit: 20,
      sort: JSON.stringify({ [this.sortField]: this.sortDir }),
      status: this.selectedStatus || undefined,
      name: this.searchText && !looksLikePhone ? this.searchText : undefined,
      phone: this.searchText && looksLikePhone ? this.searchText : undefined,
      refreshToken: this.refreshToken,
    };
  }
}
