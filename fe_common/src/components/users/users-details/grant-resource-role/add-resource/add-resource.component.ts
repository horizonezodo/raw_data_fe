import { Resource, ResourceType } from '@/interfaces/resource.interface';
import { ResourceService } from '@/services/resource.service';
import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  BtnComponent,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  ToastService,
} from '@epas/core';
import { ReplaySubject } from 'rxjs';

@Component({
  selector: 'app-add-resource',
  imports: [TbBeComponent, BtnComponent],
  templateUrl: './add-resource.component.html',
  styleUrls: ['./add-resource.component.scss'],
})
export class AddResourceComponent implements OnInit, OnDestroy {
  private readonly resourceService = inject(ResourceService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<AddResourceComponent>);
  public data = inject(MAT_DIALOG_DATA) as {
    resourceTypeId: number;
    removedResource: Resource[];
    resourceType: ResourceType;
    selectedResource: Resource[];
  };

  isLoading = true;
  resourceTypeId!: number;
  totalItems = 0;
  currentPage = 0;
  pageSize = 10;
  tmpData: Resource[] = [];
  dataTable: Resource[] = [];
  outputData: Resource[] = [];
  selectedRows: Resource[] = [];
  lstResourceCode: Set<string> = new Set<string>();
  resourceType!: ResourceType;
  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  tbConfig: TbbeConfig = {
    select: true,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: false,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'resourceCode', label: 'Mã tài nguyên' },
    { key: 'resourceName', label: 'Tên tài nguyên' },
    { key: 'resourceDesc', label: 'Mô tả' },
  ];

  constructor() {
    if (this.data.resourceTypeId) {
      this.resourceTypeId = this.data.resourceTypeId;
    }
    if (this.data.removedResource) {
      this.dataTable = this.data.removedResource.filter((item) => item.resourceTypeCode);
    }
    if (this.data.resourceType) {
      this.resourceType = this.data.resourceType;
    }
    if (this.data.selectedResource) {
      for (const item of this.data.selectedResource) {
        this.lstResourceCode.add(item.resourceCode);
      }
    }
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
  ngOnInit(): void {
    this.getData(this.data.resourceTypeId);
  }

  getData(resourceTypeId: number) {
    this.resourceService.getAllResourceByResourceTypeId(resourceTypeId).subscribe({
      next: (res: Resource[]) => {
        this.currentPage = 0;
        if (this.lstResourceCode.size > 0) {
          this.dataTable = this.dataTable.concat(
            res.filter((item) => !this.lstResourceCode.has(item.resourceCode)),
          );
        } else {
          this.dataTable = this.dataTable.concat(res);
        }

        this.isLoading = false;
        this.tmpData = this.dataTable;
        this.totalItems = this.dataTable.length;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.detectChanges();
        this.toastService.showError('Lỗi lấy dữ liệu tài nguyên', 'Lỗi');
      },
    });
  }

  onClose() {
    this.dialogRef.close();
  }

  add() {
    this.outputData = this.selectedRows;
    this.dialogRef.close(this.outputData);
  }

  onSearchChanged(event: SearchChangedEvent) {
    const keyword = event.searchTerm || '';
    if (keyword === '') {
      this.dataTable = this.tmpData;
      this.totalItems = this.tmpData.length;
    } else {
      const filteredData = this.tmpData.filter((resource) => {
        const code = resource.resourceCode?.toLowerCase() || '';
        const resourceName = resource.resourceName?.toLowerCase() || '';
        const resourceDesc = resource.resourceDesc?.toLowerCase() || '';
        return (
          code.includes(keyword.toLowerCase()) ||
          resourceName.includes(keyword.toLowerCase()) ||
          resourceDesc.includes(keyword.toLowerCase())
        );
      });
      this.dataTable = filteredData;
      this.totalItems = filteredData.length;
    }
    this.currentPage = 0;
    this.cdr.detectChanges();
  }

  onSelectedChange(rows: Resource[]) {
    this.selectedRows = rows;
  }
}
