import { HistoryAccComponent } from '@/components/fac-inf-acc/fac-inf-acc-detail/history-acc/history-acc.component';
import { InfAccComponent } from '@/components/fac-inf-acc/fac-inf-acc-detail/inf-acc/inf-acc.component';
import { FacInfAccService } from '@/services/fac-inf-acc.service';
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  signal,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  Action,
  BtnComponent,
  DataDialog,
  TabFlexComponent,
  TabItem,
  ToastService,
} from '@epas/core';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-fac-inf-acc-detail',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    BtnComponent,
    TabFlexComponent,
    InfAccComponent,
    HistoryAccComponent,
  ],
  templateUrl: './fac-inf-acc-detail.component.html',
})
export class FacInfAccDetailComponent implements AfterViewInit {
  @ViewChild(InfAccComponent) infAccComponent!: InfAccComponent;

  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  public dialogData = inject(MAT_DIALOG_DATA) as DataDialog<any>;
  private readonly dialogRef = inject(MatDialogRef<FacInfAccDetailComponent>);
  private readonly facInfAccService = inject(FacInfAccService);
  private readonly destroyRef = inject(DestroyRef);

  selectedTab = 0;
  action: Action = this.dialogData.action;
  data: any = this.dialogData.data;
  accNo = signal('');

  get isView(): boolean {
    return this.action === Action.VIEW;
  }
  get isEdit(): boolean {
    return this.action === Action.EDIT;
  }
  get isAdd(): boolean {
    return this.action === Action.ADD;
  }

  tabs: TabItem[] = [
    { id: 0, label: 'Thông tin chung tài khoản' },
    ...(this.isAdd ? [] : [{ id: 1, label: 'Lịch sử tài khoản' }]),
  ];

  handleTabChange(tabId: number): void {
    this.selectedTab = tabId;
  }

  get title(): string {
    if (this.isEdit) return 'Sửa thông tin tài khoản nội bộ';
    if (this.isView) return 'Xem thông tin tài khoản nội bộ';
    return 'Thêm mới tin tài khoản nội bộ';
  }

  ngAfterViewInit(): void {
    const form = this.infAccComponent.formGroup;
    if (this.isView) {
      form.disable();
    }
    if (this.isEdit) {
      const disabledFields = [
        'orgCode',
        'accNature',
        'accStructureCode',
        'accType',
        'domainCode',
        'currencyCode',
        'accNo',
        'accScope',
      ];
      for (const field of disabledFields) {
        form.get(field)?.disable();
      }
    }
    this.getDetail();
  }

  getDetail(): void {
    const id = this.dialogData.data?.id;
    if (!id) {
      return;
    }
    this.infAccComponent.formGroup.reset();
    this.facInfAccService
      .getDetail(id)
      .pipe(
        finalize(() => {
          this.cdr.detectChanges();
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res) => {
          const item = res?.data;
          if (!item) return;
          if (item.openDate && typeof item.openDate === 'string') {
            item.openDate = item.openDate.split('T')[0];
          }
          this.infAccComponent.formGroup.patchValue(item);
          this.accNo.set(item.accNo);
          if (item.accNature) {
            this.infAccComponent.getAcNatureByCommonValue(item.accNature);
          }
        },
      });
  }

  onSave(): void {
    const form = this.infAccComponent.formGroup;

    if (!form || form.invalid) {
      form?.markAllAsTouched();
      this.toastService.showWarning('Vui lòng nhập đầy đủ thông tin');
      return;
    }
    const payload = {
      ...form.getRawValue(),
      isPrimaryAccount: form.value.isPrimaryAccount ? 1 : 0,
    };

    const request$ = this.isAdd
      ? this.facInfAccService.create(payload)
      : this.facInfAccService.update(payload);

    const successMsg = this.isAdd ? 'Thêm mới thành công' : 'Cập nhật thành công';
    request$
      .pipe(
        finalize(() => this.cdr.detectChanges()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.toastService.showSuccess(successMsg);
          this.closeModal(true);
        },
        error: (err) => {
          this.toastService.showError(err?.message || 'Thao tác thất bại');
        },
      });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }
}
