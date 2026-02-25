import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Organization, ReportParamBase, ReportParamBaseSearch, ReportParamBaseService } from 'admin/data-access'
import { Action, Columns, OptionTable, SearchFilter, ToastService } from '@mfe/service-common';
import { MODAL_SIZE } from 'libs/shared/common/src/lib/modal-size/modal-size';
import { ConfirmDialogComponent } from "confirm-dialog";
import { MatDialog } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ParamBaseDetailComponent } from '../param-base-detail/param-base-detail.component';


@Component({
  selector: 'lib-manage-param-base',
  templateUrl: './manage-param-base.component.html',
  styleUrls: ['./manage-param-base.component.scss'],
})
export class ManageParamBaseComponent implements OnInit, OnDestroy {
  title = 'Thông tin giá trị tham số báo cáo';
  subTitle = 'Danh sách giá trị tham số báo cáo';
  readonly pageSizes = [5, 10, 25, 100];
  formSearch: FormGroup;
  dataTable: ReportParamBase[];
  organizations: Organization[];
  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;
  keywordSearch = '';
  searchFilter = new SearchFilter();
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(private fb: FormBuilder,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private reportParamBaseService: ReportParamBaseService
  ) {
  }
  ngOnInit(): void {
    this.getOrganizations()
  }


  options: OptionTable = {
      sort: true,
      paginator: true,
      selectAll: false,
      selectOne: false,
      add: false,
      download: true,
      deleteAll: false,
      search: true,
      action: [
        {
          icon: 'visibility',
          color: 'primary',
          onClick: (row: ReportParamBase) => this.openModal(row, Action.VIEW)
        },
        {
          icon: 'edit',
          color: 'primary',
          onClick: (row: ReportParamBase) => this.openModal(row, Action.EDIT)
        },
        {
          icon: 'delete',
          color: 'warn',
          onClick: (row: ReportParamBase) => this.openConfirmDelete(row)
        }
      ]
    };

  columns: Columns[] = [
    { name: 'paramBaseCode', label: 'Mã giá trị' },
    { name: 'paramBaseName', label: 'Tên giá trị' },
    { name: 'paramBaseType', label: 'Loại giá trị tham số' },
    { name: 'orgName', label: 'Chi nhánh' },
  ];


  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(ParamBaseDetailComponent, {
      data: { data, action: action },
      width: sizeModal.width,
      height: sizeModal.height
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      }
    });
  };


  openConfirmDelete(row: ReportParamBase) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.id)
        }
      }
    });
  };

  onPageChange(event: any) {
    console.log("page change", event.pageIndex, event.pageSize);

    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.getData();
  }

  downloadExcel(event: boolean) {
    if (event) {
      const labels: { key: string; value: string }[] = this.columns.map((column) => ({
        key: column.name,
        value: column.label,
      }));
      const fileName = 'Result-export'
      this.reportParamBaseService.downloadExcel(this.keywordSearch, fileName, labels).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: (err: any) => {
          this.toastService.showError('Lỗi tải file', err);
        },
      });
    }
  }

  deleteItem(id: number): void {
    this.reportParamBaseService.delete(id)
      .subscribe({
        next: () => {
          this.getData();
          this.toastService.showSuccess('Xóa thành công', 'Success');

        },
        error: () => {
          this.toastService.showError('Xóa thất bại', 'Errors');
        }
      });
  }

  private saveFile(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  ngOnDestroy() {
    this.reportParamBaseService.organizations = [];
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  onSearchAll(keyword: string) {
    this.keywordSearch = keyword;
    this.currentPage = 0;

    this.getData();
  }

  getData() {
    this.isLoading = true;

    const params: any = {
      filter: this.keywordSearch,
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      }
    };

    this.reportParamBaseService.search(params).pipe(takeUntil(this.destroyed$)).subscribe({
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
    });
  }

  getOrganizations(){
    this.reportParamBaseService.getAllOrganization().pipe(takeUntil(this.destroyed$)).subscribe({
      next: (data) => {
        this.organizations = data;
        this.isLoading = false;
        this.cdr.detectChanges();
        this.getData();

      },
      error: (err) => {
        this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    })
  }


}
