import { Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, BtnComponent, DataDialog, FormFieldComponent, ToastService } from '@epas/core';
import { debounceTime, distinctUntilChanged, ReplaySubject } from 'rxjs';
import { OrganizationService } from '@/services/organization.service';
import { Organization } from '@/interfaces/organization.interface';
import { AccountEntry, AccountProcess } from '@/interfaces/account-entry.interface';
import { ProcessType } from '@/interfaces/process-type.interface';
import { ProcessTypeService } from '@/services/process-type.service';
import { AccountEntryAddComponent } from '@/components/account-entry/general-info/account-entry-add/account-entry-add.component';
import { AccountEntryService } from '@/services/account-entry.service';
import { BusModuleProcessType } from '@/interfaces/bus-module.interface';
import { BusModuleService } from '@/services/bus-module.service';
import { NgClass } from '@angular/common';

@Component({
  selector: 'general-info',
  templateUrl: './general-info.component.html',
  styleUrls: [],
  imports: [
    ReactiveFormsModule,
    BtnComponent,
    FormFieldComponent,
    AccountEntryAddComponent,
    NgClass,
  ],
  standalone: true,
})
export class GeneralInfoComponent implements OnInit, OnDestroy {
  @ViewChild(AccountEntryAddComponent) addComponent!: AccountEntryAddComponent;

  private readonly toastService = inject(ToastService);
  private readonly accountEntryService = inject(AccountEntryService);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<GeneralInfoComponent>);
  public dialogData = inject(MAT_DIALOG_DATA) as DataDialog<any>;
  private readonly organizationService = inject(OrganizationService);
  private readonly processTypeService = inject(ProcessTypeService);
  private readonly busModuleService = inject(BusModuleService);

  formGroup!: FormGroup;
  data: AccountProcess;
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  lstOrganization: Organization[] = [];
  listProcessTypeCode: ProcessType[] = [];
  action: Action = this.dialogData.action;
  listResponseCreate: AccountEntry[] = [];

  orgCode!: string;
  orgName!: string;
  moduleCode!: string;
  moduleName!: string;
  processTypeCode!: string;
  processTypeName!: string;
  isActive!: number;
  entryTypeCode!: string;
  entryName!: string;
  description!: string;
  entrySeqNo!: number;
  entryCode!: string;
  listModule: BusModuleProcessType[] = [];
  modifiedBy!: string;
  moduleCodeSelect = '';
  processTypeNameSelect = '';
  isApplyAll = false;

  constructor() {
    this.data = this.dialogData.data;
  }

  get isView(): boolean {
    return this.action === Action.VIEW;
  }

  get isEdit(): boolean {
    return this.action === Action.EDIT;
  }

  get isAdd(): boolean {
    return this.action === Action.ADD;
  }

  get title(): string {
    if (this.isAdd) return 'Thêm mới thông tin bút toán';
    if (this.isView) return 'Xem thông tin bút toán';
    return 'Sửa thông tin bút toán';
  }

  initForm() {
    this.formGroup = this.fb.group({
      processTypeCode: ['', [Validators.required]],
      orgCode: ['', Validators.required],
      orgName: ['', [Validators.required]],
      moduleCode: ['', Validators.required],
      moduleName: [''],
      isActive: [1],
      modifiedBy: [this.getUsername()],
      isApplyAll: false,
    });
  }

  getUsername(): string {
    const rawUser = localStorage.getItem('login_info');

    if (rawUser) {
      return JSON.parse(rawUser).username;
    } else return '';
  }

  ngOnInit(): void {
    this.getAllOrganization();
    this.getAllProcessType();
    this.getBusModule();

    this.initForm();

    this.formGroup.patchValue(this.data);
    if (this.dialogData.data) {
      this.pathDataGeneralForm(this.dialogData.data);
      this.orgCode = this.dialogData.data.orgCode;
      this.orgName = this.dialogData.data.orgName;
      this.moduleCode = this.dialogData.data.moduleCode;
      this.moduleName = this.dialogData.data.moduleName;
      this.processTypeCode = this.dialogData.data.processTypeCode;
      this.processTypeName = this.dialogData.data.processTypeName;
      this.isActive = this.dialogData.data.isActive === 'Hiệu lực' ? 1 : 0;
      this.modifiedBy = this.getUsername();
      this.isApplyAll = this.dialogData.data.isApplyAll;
    }
    if (this.isAdd) {
      this.formGroup.get('modifiedBy')?.disable();
      this.checkProcess();
      this.onChangeProcessTypeCode();
    } else if (this.isView) {
      this.formGroup?.disable();
    } else {
      this.formGroup.get('processTypeCode')?.disable();
      this.formGroup.get('orgCode')?.disable();
      this.formGroup.get('modifiedBy')?.disable();
    }
    this.formGroup.get('moduleName')?.disable();
  }

  pathDataGeneralForm(data: AccountProcess) {
    this.formGroup = this.fb.group({
      orgCode: [data.orgCode],
      moduleCode: [data.moduleCode],
      moduleName: [data.moduleName],
      processTypeCode: [data.processTypeCode],
      processTypeName: [data.processTypeName],
      isActive: [data.isActive],
      modifiedBy: [this.getUsername()],
      isApplyAll: [data.isApplyAll],
    });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  getAllOrganization() {
    this.organizationService.getAllOrganization().subscribe({
      next: (res: any) => {
        this.lstOrganization = res;
      },
      error: () => {
        this.toastService.showError('Lấy danh sách tổ chức thất bại!');
      },
    });
  }

  getAllProcessType() {
    this.processTypeService.getAllProcessType().subscribe({
      next: (res: any) => {
        this.listProcessTypeCode = res;
      },
      error: () => {
        this.toastService.showError('Lấy danh sách mã nghiệp vụ thất bại!');
      },
    });
  }

  getProcessTypeName(code: string): string {
    return this.listProcessTypeCode.find(x => x.processTypeCode === code)?.processTypeName ?? code;
  }

  getOrgName(code: string): string {
    return this.lstOrganization.find(x => x.orgCode === code)?.orgName ?? code;
  }

  onChangeProcessTypeCode() {
    this.formGroup.get('processTypeCode')?.valueChanges.subscribe((code) => {
      if (!code) return;

      const selected = this.listModule.find((x) => x.processTypeCode === code);

      if (!selected) return;

      this.formGroup.patchValue(
        {
          processTypeCode: selected?.processTypeCode ?? '',
          processTypeName: selected?.processTypeName ?? '',
          moduleName: selected?.moduleName ?? '',
        },
        { emitEvent: false },
      );

      this.moduleCodeSelect = selected.moduleCode;
      this.processTypeNameSelect = selected.processTypeName;
    });
  }

  checkProcess() {
    let lastCheckKey: string | null = null;

    this.formGroup.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
      )
      .subscribe((value) => {
        const key = `${value.processTypeCode}|${value.orgCode}|${value.isApplyAll}`;

        if (!value.processTypeCode || !value.orgCode) {
          return;
        }
        if (key === lastCheckKey) return;

        lastCheckKey = key;

        this.checkExistProcess(value.processTypeCode, value.orgCode, value.isApplyAll);
      });
  }

  checkExistProcess(processTypeCode?: string, orgCode?: string, isApplyAll?: boolean) {
    this.accountEntryService.checkExistProcess(processTypeCode, orgCode, isApplyAll).subscribe({
      next: (res) => {
        if (res.data) {
          const orgCodeMessage = isApplyAll ? 'khác' : this.getOrgName(orgCode ?? '') ;
          this.toastService.showError(
            'Đã tồn tại cấu hình bút toán của nghiệp vụ ' +
              this.getProcessTypeName(processTypeCode ?? '') +
              ' tại đơn vị ' + orgCodeMessage);
        }
      },
      error: (err) => {
        this.toastService.showError(err);
      },
    });
  }

  getBusModule() {
    this.busModuleService.getModuleByProcessTypeCode().subscribe({
      next: (res: any) => {
        this.listModule = res;
      },
      error: () => {
        this.toastService.showError('Lấy danh sách mã nghiệp vụ thất bại!');
      },
    });
  }

  public create(): void {
    const rows = this.addComponent.getRows();
    const common = this.formGroup.getRawValue();
    if (this.isAdd) {
      const payload = {
        orgCode: common.orgCode,
        moduleCode: this.moduleCodeSelect,
        processTypeCode: common.processTypeCode,
        processTypeName: this.processTypeNameSelect,
        isActive: common.isActive,
        isApplyAll: common.isApplyAll,
        modifiedBy: common.modifiedBy,
        entryDTO: rows,
      };

      this.accountEntryService.create(payload).subscribe({
        next: () => {
          this.toastService.showSuccess('Thêm mới thành công!');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Thêm mới thất bại!');
        },
      });
    } else {
      const payload = {
        id: common.id,
        orgCode: common.orgCode,
        moduleCode: common.moduleCode,
        processTypeCode: common.processTypeCode,
        processTypeName: common.processTypeName,
        isActive: common.isActive,
        isApplyAll: common.isApplyAll,
        modifiedBy: common.modifiedBy,
        entryDTO: rows,
        deletedEntryIds: this.addComponent.getDeletedEntryIds(),
      };
      this.accountEntryService.update(payload).subscribe({
        next: () => {
          this.toastService.showSuccess('Cập nhật thành công!');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Cập nhật thất bại!');
        },
      });
    }
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
