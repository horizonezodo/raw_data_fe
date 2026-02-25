import {
  ChangeDetectorRef,
  Component,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { MODAL_SIZE } from 'regex';
import { InputParameterDetailsComponent } from './input-parameter-details/input-parameter-details.component';
import { Action, SearchFilter, ToastService } from '@mfe/service-common';
import { ReplaySubject, takeUntil } from 'rxjs';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { BaseInputParameter, InputParameterService } from 'data-access';
import { ReportDetailsComponent } from '../report-details.component';
import {
  ActionTbbeConfig,
  ColumnsTbbeConfig,
  HeaderButtonConfig,
  SearchChangedEvent,
  TbbeConfig,
} from 'tb-be';

@Component({
  selector: 'lib-input-parameters',
  templateUrl: './input-parameters.component.html',
  styleUrls: ['./input-parameters.component.scss'],
})
export class InputParametersComponent implements OnInit, OnChanges, OnDestroy {
  @Input() isView: boolean;
  @Input() isEdit: boolean;
  @Input() reportCode: string;
  @Input() triggerSubmit: boolean;
  formData: FormGroup;
  pageIndex: number = 0;
  pageSize: number = 10;
  totalElements: number = 0;
  dataTable: BaseInputParameter[];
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
      onClick: (row: BaseInputParameter) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: BaseInputParameter) => this.openConfirmDelete(row),
    },
  ];

  columns: ColumnsTbbeConfig[] = [
    { key: 'parameterCode', label: 'Mã tham số' },
    { key: 'parameterName', label: 'Tên tham số' },
    { key: 'parameterType', label: 'Loại tham số' },
    { key: 'controlType', label: 'Loại điều khiển' },
    {
      key: 'resourceSql',
      label: 'Nguồn dữ liệu',
      maxWidth: '300px',
      tooltip: true,
    },
  ];

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private inputParameterService: InputParameterService,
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

    this.inputParameterService
      .getAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (data: any) => {
          this.dataTable = data.content.map((item: any) => ({
            ...item,
            parameterType:
              item.parameterType == 1
                ? 'Đầu vào'
                : item.parameterType == 2
                ? 'Cấu hình'
                : item.parameterType,
          }));
          this.totalElements = data.totalElements;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.toastService.showError(
            err.message || 'Lỗi tải dữ liệu!',
            'Thất bại'
          );
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onAdd() {
    this.openModal(undefined, Action.ADD);
  }

  onView(row: BaseInputParameter) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: BaseInputParameter, action?: string) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(InputParameterDetailsComponent, {
      data: {
        data: {
          inputParameterId: data?.id,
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
          this.pageIndex = 0;
          this.getData();
        }
      },
    });
  }

  onSubmit() {}

  openConfirmDelete(row: BaseInputParameter) {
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

  deleteItem(templateCode: string): void {
    this.inputParameterService.delete(templateCode).subscribe({
      next: () => {
        this.getData();
        this.toastService.showSuccess('Xóa thành công!', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại!', 'Thất bại');
      },
    });
  }

  closeModal(ok: boolean) {
    this.dialogRef.close();
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
