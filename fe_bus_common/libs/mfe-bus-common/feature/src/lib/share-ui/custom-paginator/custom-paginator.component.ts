import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'lib-custom-paginator',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatIconModule,
    FormsModule,
    MatButtonModule
  ],
  templateUrl: './custom-paginator.component.html',
  styleUrls: ['./custom-paginator.component.scss']
})
export class CustomPaginatorComponent {
  [x: string]: any;
  @Input() length: number = 0;
  @Input() showTotal: boolean = true;
  @Input() pageIndex: number = 0;
  @Input() pageSize: number = 10;
  @Input() pageSizeOptions: number[] = [10, 20, 50];
  @Output() pageChange = new EventEmitter<any>();
  @Output() viewAll = new EventEmitter<any>();
  Math = Math;

  onPageChange(event: any) {
    this.pageChange.emit(event);
  }

  onViewAll() {
    const event = {
    pageIndex: 0,
    pageSize: this.length
  };
  this.viewAll.emit(event);
  }

  totalPages(): number {
    return Math.ceil(this.length / this.pageSize);
  }

  selectedValue: number | null = null;
  isDropdownOpen = false;

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  selectValue(size: number) {
    this.selectedValue = size;
    this.isDropdownOpen = false;
    this.onPageChange({ pageIndex: 0, pageSize: size });
  }

}
