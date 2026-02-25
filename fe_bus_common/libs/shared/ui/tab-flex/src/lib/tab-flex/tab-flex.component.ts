import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabConfig, TabItem } from '../models/tabs.model';


@Component({
  selector: 'lib-tab-flex',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tab-flex.component.html',
  styleUrls: ['./tab-flex.component.scss'],
})
export class TabFlexComponent {
  @Input() tabs: TabItem[] = [];
  @Input() selectedTabId: number = 0;
  @Input() config: TabConfig = {};

  @Output() tabChange = new EventEmitter<number>();

  getBackgroundColor(tab: TabItem): string {
    if (tab.disabled) {
      return this.config.disabledBackgroundColor || '#f5f5f5';
    }
    if (this.selectedTabId === tab.id) {
      return this.config.activeBackgroundColor || '#00579e';
    }
    return this.config.backgroundColor || '#f1f1f2';
  }

  getTextColor(tab: TabItem): string {
    if (tab.disabled) {
      return this.config.disabledTextColor || '#999999';
    }
    if (this.selectedTabId === tab.id) {
      return this.config.activeTextColor || '#ffffff';
    }
    return this.config.textColor || '#333333';
  }

  onTabChange(tabId: number): void {
    this.selectedTabId = tabId;
    this.tabChange.emit(tabId);
  }
}
