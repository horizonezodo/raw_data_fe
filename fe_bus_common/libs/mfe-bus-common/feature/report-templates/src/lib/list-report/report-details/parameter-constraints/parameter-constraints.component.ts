import {
  ChangeDetectorRef,
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { MODAL_SIZE } from 'regex';
import { Action, SearchFilter, ToastService } from '@mfe/service-common';
import { ReplaySubject, takeUntil } from 'rxjs';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ParameterConstrain, ParameterConstrainService } from 'data-access';
import { ParameterConstraintDetailsComponent } from './parameter-constraint-details/parameter-constraint-details.component';
import { ReportDetailsComponent } from '../report-details.component';
import {
  ActionTbbeConfig,
  ColumnsTbbeConfig,
  HeaderButtonConfig,
  SearchChangedEvent,
  TbbeConfig,
} from 'tb-be';

@Component({
  selector: 'lib-parameter-constraints',
  templateUrl: './parameter-constraints.component.html',
  styleUrls: ['./parameter-constraints.component.scss'],
})
export class ParameterConstraintsComponent implements OnInit, OnChanges {
  @Input() isView: boolean;
  @Input() isEdit: boolean;
  @Input() reportCode: string;
  @Input() triggerSubmit: boolean; // Nhận tín hiệu từ cha
  formData: FormGroup;
  pageIndex: number = 0;
  pageSize: number = 10;
  totalElements: number = 0;
  dataTable: ParameterConstrain[];
  isLoading = true;
  searchFilter = new SearchFilter();
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: true,
  };

  headerButtons: HeaderButtonConfig[] = [
    {
      key: Action.ADD,
      label: 'Thêm mới',
      customType: 'add',
      onClick: () => this.onAdd(),
    },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: ParameterConstrain) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: ParameterConstrain) => this.openConfirmDelete(row),
    },
  ];

  columns: ColumnsTbbeConfig[] = [
    { key: 'sourceParamName', label: 'Tên tham số nguồn', width: '125px' },
    {
      key: 'sourceParamValueName',
      label: 'Giá trị tham số nguồn',
      width: '135px',
    },
    { key: 'conditionType', label: 'Loại điều kiện' },
    { key: 'targetParamName', label: 'Tham số đích' },
  ];

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private parameterConstrainService: ParameterConstrainService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private dialogRef: MatDialogRef<ReportDetailsComponent>
  ) {}

  ngOnInit() {
    if (this.isView) {
      this.headerButtons = [];
      this.actions = [];
    }
    this.getData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['triggerSubmit'] && changes['triggerSubmit'].currentValue) {
      this.onSubmit();
    }
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.getData(dataSearch);
  }

  getData(dataSearch?: SearchChangedEvent) {
    this.isLoading = true;

    const params: any = {
      reportCode: this.reportCode,
      keyword: dataSearch ? dataSearch.searchTerm : '',
      page: dataSearch ? dataSearch?.paginator.pageIndex : 0,
      size: dataSearch ? dataSearch?.paginator.pageSize : 10,
      sort: ',desc',
    };

    this.parameterConstrainService
      .getAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (data: any) => {
          this.dataTable = data.content;
          this.totalElements = data.totalElements;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Lỗi');
          console.log('Lỗi tải dữ liệu', err);
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onAdd() {
    this.openModal(undefined, Action.ADD);
  }

  onView(row: ParameterConstrain) {
    this.openModal(row, Action.VIEW);
  }

  openModal(row?: ParameterConstrain, action?: string) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(ParameterConstraintDetailsComponent, {
      data: {
        data: {
          id: row?.id,
          reportCode: this.reportCode,
        },
        action: action,
      },
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      },
    });
  }

  onSubmit() {}

  openConfirmDelete(row: ParameterConstrain) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.id);
        }
      },
    });
  }

  deleteItem(id: string): void {
    this.parameterConstrainService.delete(id).subscribe({
      next: () => {
        this.getData();
        this.toastService.showSuccess('Xóa thành công', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại', 'Thất bại');
      },
    });
  }

  closeModal(ok: boolean) {
    this.dialogRef.close(ok);
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
