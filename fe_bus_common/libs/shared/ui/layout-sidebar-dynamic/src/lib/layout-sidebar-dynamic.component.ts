import { Component, EventEmitter, Input, Output, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'lib-layout-sidebar-dynamic',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './layout-sidebar-dynamic.component.html',
  styleUrls: ['./layout-sidebar-dynamic.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class LayoutSidebarDynamicComponent {
  @Input() isSidebarOpen = true;
  @Input() isIconBack = true;
  @Output() sidebarToggle = new EventEmitter<boolean>();

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
    this.sidebarToggle.emit(this.isSidebarOpen);
  }

}
