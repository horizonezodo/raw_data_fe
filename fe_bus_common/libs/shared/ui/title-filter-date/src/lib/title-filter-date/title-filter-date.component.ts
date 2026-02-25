import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { OptionTfd } from '../../model/title-filter-date.model';

@Component({
  standalone: true,
  imports: [CommonModule, MatIconModule],
  selector: 'lib-title-filter-date',
  templateUrl: './title-filter-date.component.html',
  styleUrls: ['./title-filter-date.component.scss'],
})
export class TitleFilterDateComponent implements OnInit {
  @Input() title: string = '';
  @Input() options: OptionTfd[] = [];
  @Input() defaultValue: string | null = null;
  @Output() filterSelected = new EventEmitter<string>();

  menuOpened = false;
  activeOption: OptionTfd | null = null;

  ngOnInit() {
    if (this.defaultValue) {
      const defaultOption = this.options.find(
        (option) => option.value === this.defaultValue
      );
      if (defaultOption) {
        this.selectOption(defaultOption);
      }
    }
  }

  toggleMenu() {
    this.menuOpened = !this.menuOpened;
  }

  selectOption(option: OptionTfd) {
    this.activeOption = option;
    this.filterSelected.emit(option.value);
    this.menuOpened = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;

    // Nếu không click vào thành phần chứa menu, đóng menu
    if (!target.closest('.title-filter-date')) {
      this.menuOpened = false;
    }
  }
}
