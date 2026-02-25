import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Columns, OptionTable, PageResponse, SearchFilter, ToastService } from '@mfe/service-common';
import { Resource, ResourceDto, ResourceService, ResourceType } from 'admin/data-access';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { MODAL_SIZE } from 'regex';
import { ReplaySubject, takeUntil } from 'rxjs';
import { AddResourceComponent } from '../add-resource/add-resource.component';

@Component({
  selector: 'lib-resource-list',
  templateUrl: './resource-list.component.html',
  styleUrls: ['./resource-list.component.scss'],
})
export class ResourceListComponent implements OnChanges, OnDestroy {
   readonly subtitle = 'Danh sách tài nguyên';
    readonly pageSizes = [5, 10, 25, 100];
    dataTable: Resource[] = [];
    pageSize: number = 10;
    currentPage: number = 0;
    totalItems: number = 0;
    isLoading = true;
    keywordSearch = '';
    searchFilter = new SearchFilter();
    lstRemoved: Resource[] = [];
    @Input() resourceType: ResourceType;
    @Output() lstResource: EventEmitter<Resource[]> = new EventEmitter();
    private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

    options: OptionTable = {
      sort: true,
      paginator: true,
      selectAll: true,
      selectOne: false,
      search: true,
      add: true,
      deleteAll: true
    };

    columns: Columns[] = [
      { name: 'resourceCode', label: 'Mã tài nguyên' },
      { name: 'resourceName', label: 'Tên tài nguyên' },
      { name: 'resourceDesc', label: 'Mô tả' }
    ];

    constructor(
      private cdr: ChangeDetectorRef,
      private toastService: ToastService,
      private resourceService: ResourceService,
      private dialog: MatDialog
    ) {
    }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['resourceType'] && changes['resourceType'].currentValue) {
      this.resourceType = changes['resourceType'].currentValue;

      this.getAllResource(this.resourceType);
    }
  }

    ngOnDestroy() {
      this.destroyed$.complete();
      this.destroyed$.unsubscribe();
    }
    onPageChange(event: any) {
    console.log("page change", event.pageIndex, event.pageSize);

    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
  }
  onSearchAll(keyword: string) {
    this.keywordSearch = keyword;
    this.currentPage = 0;
  }

  getAllResource(resourceType: ResourceType) {
    this.resourceService.getAllResourceActive(resourceType?.resourceTypeCode, this.currentPage, this.pageSize).pipe(takeUntil(this.destroyed$)).subscribe({
      next: (data) => {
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
    })
  }

  unAssign(resources: any) {
    this.dataTable = this.dataTable.filter(resource => {
      if (!resources.rows.includes(resource)) {
        return true;
      } else {
        this.lstRemoved = [];
        this.lstRemoved.push(resource)
        return false;
      }

    });
    this.lstResource.emit(this.dataTable);
    this.cdr.detectChanges();
  }

  openModal() {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(AddResourceComponent, {
      data: {
        removedResource: this.lstRemoved,
        resourceTypeId: this.resourceType.id
      },
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.dataTable = [...this.dataTable, ...res];
          this.lstResource.emit(this.dataTable);
          this.cdr.detectChanges();
        }
      },
    });
  }
}
