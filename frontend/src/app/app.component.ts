import { Component } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { MatMiniFabButton } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, MatIcon, MatMiniFabButton, MatTooltipModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  currentPage = 'leads';
  isAsideOpen = false;

  constructor(public router: Router) {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.currentPage = event.urlAfterRedirects.split('/')[1] || 'leads';
      });
  }

  openPage(page: string): void {
    this.router.navigate([page]);
  }

  toggleAside(): void {
    this.isAsideOpen = !this.isAsideOpen;
  }

  title(): string {
    return this.currentPage === 'crm' ? 'Интеграция с CRM' : 'Заявки';
  }
}
