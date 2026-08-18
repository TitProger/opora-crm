import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-data-table',
  standalone: true,
  templateUrl: './data-table.component.html',
  styleUrl: './data-table.component.scss',
})
export class DataTableComponent {
  @Input() loading = false;
  @Input() loadingMore = false;
  @Input() columns = 6;
  @Input() rows = 10;
}
