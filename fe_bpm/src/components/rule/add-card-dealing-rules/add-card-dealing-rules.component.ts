import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { combineLatest, ReplaySubject, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import { ComCfgRule, ComInfUser } from '@/interfaces/com-cfg-rule.interface';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';
import { Common } from '@/interfaces/common.interface';
import { ComCfgRuleService } from '@/services/com-cfg-rule.service';
import {
  Action,
  BtnComponent,
  ColumnsTbfeConfig,
  DataDialog,
  FormFieldComponent,
  TbFeComponent,
  TbfeConfig,
  ToastService,
} from '@epas/core';
import { ComInfUserService } from '@/services/com-inf-user.service';
import { CommonService } from '@/services/common.service';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { ComInfOrganizationService } from '@/services/com-inf-organization.service';

@Component({
  selector: 'lib-add-card-dealing-rules',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatIconModule,
    MatExpansionModule,
    TbFeComponent,
    BtnComponent,
    FormFieldComponent,
  ],
  templateUrl: './add-card-dealing-rules.component.html',
})
export class AddCardDealingRulesComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly comCfgRuleService = inject(ComCfgRuleService);
  private readonly userService = inject(ComInfUserService);
  private readonly commonService = inject(CommonService);
  private readonly organizationService = inject(ComInfOrganizationService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<AddCardDealingRulesComponent>);
  public readonly rule = inject<DataDialog<ComCfgRule>>(MAT_DIALOG_DATA);

  data!: ComCfgRule;
  isView = false;
  isEdit = false;
  isAdd = false;
  ruleCode!: string;
  formGroup!: FormGroup;
  isLoading = true;
  totalUserInRule = 0;
  totalUserNotInRule = 0;
  pageSizeNotInRule = 10;
  pageSizeInRule = 10;
  currentPageNotInRule = 0;
  currentPageInRule = 0;
  pageSizes = [5, 10, 25, 100];
  userIds: string[] = [];
  userInRuleTitle = 'Danh sách User thuộc rule';
  userNotInRuleTitle = 'Danh sách User';

  commonData: Common[] = [];
  userData: ComInfUser[] = [];
  userInRule: ComInfUser[] = [];
  selectedUserInRule: ComInfUser[] = [];
  userNotInRule: ComInfUser[] = [];
  selectedUserNotInRule: ComInfUser[] = [];
  tmpUserNotInRule: ComInfUser[] = [];
  tmpUserInRule: ComInfUser[] = [];
  organization: ComInfOrganizationModel[] = [];

  selectedOrgCode = '---selected---';
  selectedParentCode = '---selected---';

  private readonly destroyed$ = new ReplaySubject<false>(1);

  tbConfig: TbfeConfig = {
    select: true,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: true,
    showTotalRecord: false,
  };

  columnsRule: ColumnsTbfeConfig[] = [
    { key: 'username', label: 'Username' },
    { key: 'fullname', label: 'Tên người dùng' },
  ];
  get title(): string {
    if (this.isView) {
      return 'Xem rule chia bài';
    }
    if (this.isEdit) {
      return 'Sửa rule chia bài';
    }
    return 'Thêm rule chia bài';
  }

  constructor() {
    // Thiết lập trạng thái theo action
    if (this.rule.action === Action.VIEW) {
      this.isView = true;
    } else if (this.rule.action === Action.EDIT) {
      this.isEdit = true;
      this.isView = false;
    } else {
      this.isAdd = true;
      this.isView = false;
    }
  }

  ngOnInit(): void {
    this.initForm();
    this.getAllUser();
    this.getAllCommon('CM031');
    this.getAllOrganization();

    if (!this.isView && !this.isEdit) {
      combineLatest([
        this.formGroup.get('orgCode')!.valueChanges,
        this.formGroup.get('parentCode')!.valueChanges,
      ]).subscribe(([orgCode, parentCode]) => {
        if (orgCode && parentCode) {
          const combinedCode = `${orgCode}_${parentCode}`;
          this.formGroup.get('ruleCode')!.setValue(combinedCode, { emitEvent: false });
        } else {
          this.formGroup.get('ruleCode')!.setValue('', { emitEvent: false });
        }
      });
    }
  }

  ngOnDestroy(): void {
    this.destroyed$.next(false);
    this.destroyed$.complete();
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  initForm() {
    this.formGroup = this.fb.group({
      ruleCode: ['', Validators.required],
      ruleName: ['', Validators.required],
      parentCode: [''],
      orgCode: [''],
    });

    if (this.rule.data?.ruleCode) {
      this.getOne(String(this.rule.data.ruleCode));
    }
  }

  getAllUser() {
    this.userService
      .findAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.userData = res.data;
          this.filterUsersByUserIds();
          this.isLoading = false;
        },
        error: (e) => {
          this.toastService.showError(e.error.message, 'Failure');
          this.isLoading = false;
        },
      });
  }

  applyPagination() {
    this.filterUsersByUserIds();
    this.userInRule = this.userInRule.slice(
      this.currentPageInRule * this.pageSizeInRule,
      (this.currentPageInRule + 1) * this.pageSizeInRule,
    );
    this.userNotInRule = this.userNotInRule.slice(
      this.currentPageNotInRule * this.pageSizeNotInRule,
      (this.currentPageNotInRule + 1) * this.pageSizeNotInRule,
    );
  }

  getAllCommon(commonTypeCode: string) {
    this.commonService
      .getAllByTypeCode(commonTypeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.commonData = res;
        },
        error: (e) => {
          this.toastService.showError(e.error.message, 'Failure');
        },
      });
  }

  getAllOrganization() {
    this.organizationService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.organization = res.data;
        },
        error: (e) => {
          this.toastService.showError(e.error.message, 'Failure');
        },
      });
  }

  filterUsersByUserIds() {
    if (this.userIds && Array.isArray(this.userIds) && this.userIds.length > 0) {
      this.userInRule = this.userData.filter((user) =>
        this.userIds.includes(user.username ?? ''),
      );
      this.tmpUserInRule = this.userInRule;
      this.totalUserInRule = this.userInRule.length;

      this.userNotInRule = this.userData.filter(
        (user) => !this.userIds.includes(user.username ?? ''),
      );
      this.tmpUserNotInRule = this.userNotInRule;
      this.totalUserNotInRule = this.userNotInRule.length;
    } else {
      this.userInRule = [];
      this.totalUserInRule = 0;
      this.userNotInRule = [...this.userData];
      this.totalUserNotInRule = this.userNotInRule.length;
    }
  }

  getOne(ruleCode: string) {
    this.comCfgRuleService
      .findOne(ruleCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.data = res.data;
          this.userIds = this.data.userIds || [];
          this.selectedOrgCode = this.data.orgCode || '---selected---';
          this.selectedParentCode = this.data.parentCode || '---selected---';
          this.formGroup.patchValue(this.data);
          if (this.isView) {
            this.formGroup.disable();
          }
          if (this.isEdit) {
            this.formGroup.disable();
          }
          this.filterUsersByUserIds();
          this.isLoading = false;
        },
        error: (e) => {
          this.toastService.showError(e.error.message, 'Failure');
          this.isLoading = false;
        },
      });
  }

  saveData(rule: ComCfgRule) {
    if (this.formGroup.invalid) {
      return;
    }
    this.rule.data?.id ? this.onUpdate(rule) : this.onAdd(rule);
  }

  onAdd(rule: ComCfgRule) {
    rule.userIds = this.userIds;
    this.comCfgRuleService
      .create(rule)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.dialogRef.close(true);
          this.toastService.showSuccess('Thêm thành công', 'Success');
        },
        error: (e) => {
          this.dialogRef.close(true);
          this.toastService.showError(e.error.message, 'Failure');
        },
      });
  }

  onUpdate(rule: ComCfgRule) {
    const id = this.rule.data?.ruleCode;
    rule.userIds = this.userIds;
    if (id) {
      this.comCfgRuleService
        .updateUserFromRule(String(id), rule)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: () => {
            this.dialogRef.close(true);
            this.toastService.showSuccess('Cập nhật thành công', 'Success');
          },
          error: (e) => {
            this.dialogRef.close(true);
            this.toastService.showError(e.error.message, 'Failure');
          },
        });
    }
  }

  closeModal() {
    this.dialogRef.close();
  }

  onPageChangeInRule(event: any) {
    this.pageSizeInRule = event.pageSize;
    this.pageSizeInRule = event.pageSize;
    this.applyPagination();
  }

  onPageChangeNotInRule(event: any) {
    this.currentPageNotInRule = event.pageIndex;
    this.pageSizeNotInRule = event.pageSize;
    this.applyPagination();
  }

  onPageSizeChangeInRule(event: any) {
    this.pageSizeInRule = event.pageSize;
    this.currentPageInRule = 0;
    this.applyPagination();
  }

  onPageSizeChangeNotInRule(event: any) {
    this.pageSizeNotInRule = event.pageSize;
    this.currentPageNotInRule = 0;
    this.applyPagination();
  }

  onSelectedUserInRuleChange(selectUserInRule: unknown) {
    this.selectedUserInRule = selectUserInRule as ComInfUser[];
  }

  onSelectedUserNotInRuleChange(selectUserInRule: unknown) {
    this.selectedUserNotInRule = selectUserInRule as ComInfUser[];
  }

  moveToInRule() {
    if (!this.selectedUserNotInRule?.length) return;

    const users = this.selectedUserNotInRule;

    const existingUsernames = new Set(this.userInRule.map((u) => u.username));
    const selectedUsernames = new Set(users.map((u) => u.username));

    const usersToAdd = users.filter((u) => !existingUsernames.has(u.username));

    // Cập nhật userNotInRule
    this.userNotInRule = this.userNotInRule.filter((u) => !selectedUsernames.has(u.username));

    // Cập nhật userInRule
    this.userInRule = [...this.userInRule, ...usersToAdd];

    // Cập nhật userIds — chỉ thêm các username chưa có
    const userIdsSet = new Set(this.userIds);
    for (const u of usersToAdd) {
      userIdsSet.add(u.username);
    }
    this.userIds = Array.from(userIdsSet);

    // Reset selected
    this.selectedUserNotInRule = [];

    // Update các biến tổng
    this.totalUserInRule = this.userInRule.length;
    this.totalUserNotInRule = this.userNotInRule.length;
    this.tmpUserInRule = this.userInRule;
    this.tmpUserNotInRule = this.userNotInRule;

    this.cdr.detectChanges();
  }

  moveToNotInRule() {
    if (!this.selectedUserInRule?.length) return;

    const selectedUsernames = new Set(this.selectedUserInRule.map((u) => u.username));

    // Xóa khỏi userInRule
    this.userInRule = this.userInRule.filter((u) => !selectedUsernames.has(u.username));

    // Thêm vào userNotInRule — tránh trùng
    const existingUsernames = new Set(this.userNotInRule.map((u) => u.username));
    const usersToAdd = this.selectedUserInRule.filter((u) => !existingUsernames.has(u.username));
    this.userNotInRule = [...this.userNotInRule, ...usersToAdd];

    // Xóa khỏi userIds (thực tế là usernames)
    this.userIds = this.userIds.filter((username) => !selectedUsernames.has(username));

    // Reset selected
    this.selectedUserInRule = [];

    // Update các biến tổng
    this.totalUserInRule = this.userInRule.length;
    this.totalUserNotInRule = this.userNotInRule.length;
    this.tmpUserInRule = this.userInRule;
    this.tmpUserNotInRule = this.userNotInRule;

    this.cdr.detectChanges();
  }
}
