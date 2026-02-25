import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ReplaySubject, takeUntil } from 'rxjs';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MenuTreeNode } from '@/interfaces/menu-sidebar.model';
import {
  Action,
  BtnComponent,
  DataDialog,
  FormFieldComponent,
  TextareaComponent,
  ToastService,
  MODAL_SIZE,
  IconPickerDialogComponent,
} from '@epas/core';
import { MatDialog } from '@angular/material/dialog';
import { MenuStateService } from '@/services/menu-state.service';

@Component({
  selector: 'app-sidebar-menu-dialog',
  imports: [
    CommonModule,
    BtnComponent,
    FormFieldComponent,
    ReactiveFormsModule,
    TextareaComponent,
    MatIconModule,
  ],
  templateUrl: './sidebar-menu-dialog.component.html',
  styleUrls: ['./sidebar-menu-dialog.component.scss'],
})
export class SidebarMenuDialogComponent implements OnInit, OnDestroy {
  formGroup!: FormGroup;
  isView = false;
  isAdd = false;
  isEdit = false;
  data!: MenuTreeNode;
  currMenuName = '';
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  private readonly fb = inject(FormBuilder);
  private readonly menuService = inject(MenuStateService);
  private readonly toastService = inject(ToastService);
  private readonly dialog = inject(MatDialog);
  private readonly dialogRef = inject(MatDialogRef<SidebarMenuDialogComponent>);
  public mdData = inject(MAT_DIALOG_DATA) as DataDialog<MenuTreeNode>;

  constructor() {
    if (this.mdData.action === Action.VIEW) {
      this.isView = true;
    }
    if (this.mdData.action === Action.ADD) {
      this.isAdd = true;
    }
    if (this.mdData.action === Action.EDIT) {
      this.isEdit = true;
    }
    if (this.mdData.data) {
      this.data = this.mdData.data;
    }
  }

  ngOnInit(): void {
    this.initForm();
    if (this.isView) {
      this.formGroup.patchValue(this.data);
      this.formGroup.disable();
    } else if (this.isEdit) {
      this.formGroup.patchValue(this.data);
      this.formGroup.get('menuId')?.disable();
    } else if (this.isAdd) {
      this.formGroup.patchValue({
        parentId: this.data?.menuId,
      });
    }
    this.currMenuName = this.data?.menuName || '';
  }

  get title(): string {
    if (this.isEdit) return 'Sửa thông tin menu';
    if (this.isAdd) return 'Thêm mới thông tin menu';
    return 'Xem thông tin menu';
  }

  initForm() {
    this.formGroup = this.fb.group({
      menuId: [
        { value: '', disabled: !this.isAdd },
        [Validators.required, Validators.maxLength(128), Validators.pattern(/^[A-Za-z0-9._]+$/)],
      ],
      parentId: [''],
      menuName: ['', [Validators.required, Validators.maxLength(256)]],
      sortNumber: ['', [Validators.min(0)]],
      icon: [''],
      menuUrl: ['', [Validators.required, Validators.maxLength(256)]],
      description: ['', Validators.maxLength(512)],
    });
  }

  onSubmit() {
    if (this.formGroup.invalid) {
      this.toastService.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
      this.formGroup.markAllAsTouched();
      return;
    }
    if (this.isAdd) {
      this.onAdd();
    } else {
      this.onUpdate();
    }
  }

  onAdd() {
    const formData = this.formGroup.getRawValue();
    this.menuService
      .createMenuItem(formData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.menuService.changeMenuState(true);
          this.toastService.showSuccess('Thêm menu thành công', 'Thành công');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Thêm menu thất bại', 'Lỗi');
        },
      });
  }

  onUpdate() {
    const formData = this.formGroup.getRawValue();
    this.menuService
      .updateMenuItem(formData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.menuService.changeMenuState(true);
          this.toastService.showSuccess('Cập nhật menu thành công', 'Thành công');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Cập nhật thất bại', 'Lỗi');
        },
      });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  get selectedIconValue(): string {
    return this.getControl('icon').value || '';
  }

  openIconPicker() {
    const dialogRef = this.dialog.open(IconPickerDialogComponent, {
      ...MODAL_SIZE.MEDIUM,
      data: {
        selectedIcon: this.selectedIconValue,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.icon) {
        this.getControl('icon').setValue(result.icon);
        this.getControl('icon').markAsDirty();
      }
    });
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
