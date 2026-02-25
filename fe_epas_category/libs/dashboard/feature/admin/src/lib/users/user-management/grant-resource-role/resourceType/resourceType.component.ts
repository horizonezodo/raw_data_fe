import { ChangeDetectorRef, Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Columns, OptionTable, SearchFilter, ToastService } from '@mfe/service-common';
import { ResourceService, ResourceType } from 'admin/data-access';
import { ReplaySubject, takeUntil } from 'rxjs';

@Component({
  selector: 'lib-resource-type',
  templateUrl: './resourceType.component.html',
  styleUrls: ['./resourceType.component.scss'],
})
export class ResourceTypeComponent implements OnInit{
  readonly subtitle = 'Thông tin tài nguyên';
  readonly pageSizes = [5, 10, 25, 100];
  dataTable: ResourceType[] = [];
  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;
  keywordSearch = '';
  searchFilter = new SearchFilter();
  @Output() rowClick = new EventEmitter<any>();
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  options: OptionTable = {
    sort: true,
    paginator: true,
    selectAll: false,
    selectOne: false,
    search: true,

  };

  columns: Columns[] = [
    { name: 'resourceTypeCode', label: 'Mã loại tài nguyên' },
    { name: 'resourceTypeName', label: 'Tên Tên loại tài nguyên' },
  ];

  constructor(
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private resourceService: ResourceService,
  ) {
  }
  ngOnInit(): void {
    this.getAllResourceTypes();
  }

  getAllResourceTypes(filter: string = '', page: number = 0, size: number = 10) {
    this.isLoading = true;
    page = this.currentPage;
    size = this.pageSize;
    this.resourceService.getAllResourceTypes(filter, page, size).pipe(takeUntil(this.destroyed$)).subscribe({
      next: (data) => {
        // debugger
        this.dataTable = data.content;
        this.totalItems = data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onPageChange(event: any) {
    console.log("page change", event.pageIndex, event.pageSize);

    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.getAllResourceTypes(this.keywordSearch);
  }

  onSearchAll(keyword: string) {
    this.keywordSearch = keyword;
    this.currentPage = 0;
    this.getAllResourceTypes(this.keywordSearch);
  }

  onRowClick(rowData: ResourceType) {
    this.rowClick.emit(rowData);
  }
}
