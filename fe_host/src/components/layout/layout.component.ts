import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { map } from 'rxjs/operators';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { LoadingComponent } from '../loading/loading.component';
import { SidebarService } from '../../services';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-layout',
  imports: [
    CommonModule,
    HeaderComponent,
    FooterComponent,
    SidebarComponent,
    LoadingComponent,
    RouterModule,
  ],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss',
  standalone: true
})
export class LayoutComponent {
  sidebarService = inject(SidebarService);
  isSidebarOpen$ = this.sidebarService.getIsOpen();
  activatedRoute = inject(ActivatedRoute);

  // Kiểm tra query parameter layout=false để ẩn layout
  showLayout$ = this.activatedRoute.queryParams.pipe(map((params) => params['layout'] !== 'false'));
}
