import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { AsyncPipe, CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { SidebarMenuComponent } from './sidebar-menu/sidebar-menu.component';
import { SettingService, SidebarService } from '../../../services';
import { Router } from '@angular/router';
import { SettingLayout } from '../../../models';

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, MatIconModule, SidebarMenuComponent, AsyncPipe],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  standalone: true
})
export class SidebarComponent implements OnInit {
  private readonly settingService = inject(SettingService);
  private readonly sidebarService = inject(SidebarService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  isOpen$ = this.sidebarService.getIsOpen();

  settingLayout: SettingLayout = {
    urlLogoDashboard: '',
  };

  ngOnInit(): void {
    this.loadSettingLayout();
  }

  loadSettingLayout() {
    this.settingService.getAppConfigWithCache().subscribe({
      next: (res) => {
        this.settingLayout = res;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.log('Không lấy được dữ liệu layout setting', error);
      },
    });
  }

  toggleSidebar(): void {
    this.sidebarService.toggle();
  }

  navigateHome(): void {
    this.router.navigateByUrl('/');
  }

  get urlLogoDashboard(): string {
    return this.settingLayout.urlLogoDashboard || '/images/ngv-logo.png';
  }
}
