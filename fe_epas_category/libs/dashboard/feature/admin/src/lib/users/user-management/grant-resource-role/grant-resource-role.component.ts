import { ChangeDetectorRef, Component, OnDestroy, ViewChild } from '@angular/core';
import { SearchFilter, ToastService } from '@mfe/service-common';
import { Resource, ResourceDto, ResourceService, ResourceType } from 'admin/data-access';
import { ReplaySubject, takeUntil } from 'rxjs';
import { TableFlexComponent } from 'table-flex';

@Component({
  selector: 'lib-grant-resource-role',
  templateUrl: './grant-resource-role.component.html',
  styleUrls: ['./grant-resource-role.component.scss'],
})
export class GrantResourceRoleComponent implements OnDestroy {
  readonly subtitle = 'Thông tin loại tài nguyên';
  @ViewChild(TableFlexComponent) tableFlex: TableFlexComponent;
  readonly pageSizes = [5, 10, 25, 100];
  dataTable: Resource[] = [];
  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;
  keywordSearch = '';
  resourceType: ResourceType;
  saveResources: Resource []= [];
  searchFilter = new SearchFilter();
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  constructor(
      private cdr: ChangeDetectorRef,
      private toastService: ToastService,
      private resourceService: ResourceService,
    ) {
    }

  onRowClick(row: any) {
    this.resourceType = row.rowData;
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }



  onChangeResources(event: Resource[]) {
    this.saveResources = event
  }


  save() {
    const resourceDto: ResourceDto = {
      resourceTypeCode: this.resourceType.resourceTypeCode,
      lstResourceMapping: this.saveResources
    }
    this.resourceService.createResourceMapping(resourceDto).pipe(takeUntil(this.destroyed$))
      .subscribe({
      next: (data) => {
        this.toastService.showSuccess('Cấp quyền tài nguyên thành công', 'Success');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }
}
