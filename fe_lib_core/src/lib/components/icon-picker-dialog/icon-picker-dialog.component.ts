import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

import {
  IconPickerDialogData,
  IconPickerDialogResult,
  MaterialIcon,
} from '../../interfaces/icon-picker-dialog.interface';
import { MATERIAL_ICONS, ICON_CATEGORIES, POPULAR_ICONS } from './material-icons.data';
import { BtnComponent } from '../btn/btn.component';

@Component({
  selector: 'lib-icon-picker-dialog',
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatIconModule,
    BtnComponent,
  ],
  templateUrl: './icon-picker-dialog.component.html',
  styleUrl: './icon-picker-dialog.component.scss',
})
export class IconPickerDialogComponent implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<IconPickerDialogComponent>);
  private readonly data = inject<IconPickerDialogData>(MAT_DIALOG_DATA);

  // Configuration
  title = 'Chọn Icon';
  searchPlaceholder = 'Tìm kiếm icon...';
  confirmText = 'Chọn';
  cancelText = 'Quay lại';

  // Data
  allIcons: MaterialIcon[] = MATERIAL_ICONS;
  categories: string[] = ICON_CATEGORIES;

  // State
  selectedIcon: string | null = null;
  searchTerm = '';
  selectedCategory = 'All';
  filteredIcons: MaterialIcon[] = [];

  ngOnInit(): void {
    this.initializeFromData();
    this.filterIcons();
  }

  private initializeFromData(): void {
    if (this.data?.title) {
      this.title = this.data.title;
    }
    if (this.data?.selectedIcon) {
      this.selectedIcon = this.data.selectedIcon;
    }
    if (this.data?.searchPlaceholder) {
      this.searchPlaceholder = this.data.searchPlaceholder;
    }
    if (this.data?.confirmText) {
      this.confirmText = this.data.confirmText;
    }
    if (this.data?.cancelText) {
      this.cancelText = this.data.cancelText;
    }
  }

  filterIcons(): void {
    let icons = this.allIcons;

    // Filter by category
    if (this.selectedCategory === 'Popular') {
      // Show only popular icons
      icons = icons.filter((icon) => POPULAR_ICONS.includes(icon.name));
    } else if (this.selectedCategory !== 'All') {
      icons = icons.filter((icon) => icon.category === this.selectedCategory);
    }

    // Filter by search term
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase().trim();
      icons = icons.filter((icon) => {
        // Search in name
        if (icon.name.toLowerCase().includes(searchLower)) {
          return true;
        }
        // Search in tags
        if (icon.tags?.some((tag) => tag.toLowerCase().includes(searchLower))) {
          return true;
        }
        // Search in category
        if (icon.category?.toLowerCase().includes(searchLower)) {
          return true;
        }
        return false;
      });
    }

    this.filteredIcons = icons;
  }

  onSearchChange(): void {
    this.filterIcons();
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
    this.filterIcons();
  }

  selectIcon(icon: MaterialIcon): void {
    this.selectedIcon = icon.name;
  }

  isIconSelected(iconName: string): boolean {
    return this.selectedIcon === iconName;
  }

  onConfirm(): void {
    if (!this.selectedIcon) {
      return;
    }

    const result: IconPickerDialogResult = {
      icon: this.selectedIcon,
    };

    this.dialogRef.close(result);
  }

  onCancel(): void {
    this.dialogRef.close(null);
  }

  get canConfirm(): boolean {
    return !!this.selectedIcon;
  }

  get iconCount(): number {
    return this.filteredIcons.length;
  }

  get totalIconCount(): number {
    return this.allIcons.length;
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.filterIcons();
  }
}
