import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { ColumnsTbbeConfig, SearchChangedEvent, TbBeComponent, TbbeConfig } from '@epas/core';
import { ResourceType } from '@/interfaces/resource.interface';

@Component({
  selector: 'app-group-resource-type',
  imports: [TbBeComponent],
  templateUrl: './group-resource-type.component.html',
  styleUrls: ['./group-resource-type.component.scss'],
})
export class GroupResourceTypeComponent implements OnChanges {
  readonly subtitle = 'Thông tin tài nguyên';
  @Input() dataTable: ResourceType[] = [];
  @Input() pageSize = 10;
  @Input() currentPage = 0;
  @Input() totalItems = 0;
  @Input() isLoading = false;
  @Output() rowClick = new EventEmitter<ResourceType>();
  @Output() searchChanged = new EventEmitter<SearchChangedEvent>();

  tbConfig: TbbeConfig = {
    select: true,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: false,
    selectedOne: true,
    emitOnSortChange: false,
    showHeader: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'resourceTypeCode', label: 'Mã loại tài nguyên' },
    { key: 'resourceTypeName', label: 'Tên loại tài nguyên' },
  ];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dataTable']) {
      this.dataTable = changes['dataTable'].currentValue || [];
    }
  }

  onSearchChanged(event: SearchChangedEvent) {
    this.searchChanged.emit(event);
  }

  onRowClick(rowData: ResourceType) {
    this.rowClick.emit(rowData);
  }
}
