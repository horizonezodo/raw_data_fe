import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { Action, DataDialog, ToastService } from "@mfe/service-common";
import { ComCfgRule, ComCfgRuleService, ComInfOrganizationModel, ComInfOrganizationService, ComInfUser, ComInfUserService, CtgComCommonModel, CtgComCommonService } from "data-access";
import { combineLatest, ReplaySubject, takeUntil } from "rxjs";
import { ColumnsTbfeConfig, TbfeConfig } from "tb-fe";

@Component({
  selector: 'lib-add-card-dealing-rules',
  templateUrl: './add-card-dealing-rules.component.html',
  styleUrls: ['./add-card-dealing-rules.component.scss'],
})

export class AddCardDealingRulesComponent implements OnInit, OnDestroy {
  data: ComCfgRule;
  isView: boolean;
  ruleCode: string;
  isEdit: boolean;
  isAdd: boolean
  formGroup: FormGroup;
  disable = false;
  isLoading = true;
  totalUserInRule: number = 0;
  totalUserNotInRule: number = 0;
  pageSizeNotInRule: number = 10;
  pageSizeInRule: number = 10;
  currentPageNotInRule: number = 0;
  currentPageInRule: number = 0;
  pageSizes = [5, 10, 25, 100];
  userIds: string[] = [];
  title: string;
  userInRuleTitle: string = 'Danh sách User thuộc rule';
  userNotInRuleTitle: string = 'Danh sách User'

  commonData: CtgComCommonModel[] = [];
  userData: ComInfUser[] = [];
  userInRule: ComInfUser[] = [];
  selectedUserInRule: ComInfUser[] = [];
  userNotInRule: ComInfUser[] = [];
  selectedUserNotInRule: ComInfUser[] = [];
  tmpUserNotInRule: ComInfUser[] = [];
  tmpUserInRule: ComInfUser[] = [];
  organization: ComInfOrganizationModel[] = [];

  selectedUser: any = null;

  selectedOrgCode: string = '---selected---';
  selectedParentCode: string = '---selected---';

  Usertitle = 'Danh sách user';
  UserRuletitle = 'Danh sách user thuộc rule';

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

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
    showTotalRecord:false
  };

  columnsNotInRule: ColumnsTbfeConfig[] = [
    { key: 'id', label: 'Mã người dùng' },
    { key: 'username', label: 'Tên người dùng' },
  ];

  columnsInRule: ColumnsTbfeConfig[] = [
    { key: 'id', label: 'Mã người dùng' },
    { key: 'username', label: 'Tên người dùng' },
  ];

  constructor(private fb: FormBuilder,
    private comCfgRuleService: ComCfgRuleService,
    private userService: ComInfUserService,
    private commonService: CtgComCommonService,
    private organizationService: ComInfOrganizationService,
    private toastService: ToastService,
    private dialogRef: MatDialogRef<AddCardDealingRulesComponent>,
    private cdr: ChangeDetectorRef,
    @Inject(MAT_DIALOG_DATA) public rule: DataDialog<ComCfgRule>
  ) {

    if (rule.action == Action.VIEW) {
      this.isView = true;
      this.title = "Thêm mới rule chia bài"
    }
    if (rule.action == Action.EDIT) {
      this.isEdit = true;
      this.isView = false;
      this.title = "Sửa rule chia bài"
    }
    if (rule.action !== Action.EDIT && rule.action !== Action.VIEW) {
      this.isAdd = true;
      this.isView = false;
      this.title = "Xem rule chia bài"
    }

  }

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
  ngOnInit(): void {
    this.initForm();
    this.getAllUser();
    this.getAllCommon("CM031");
    this.getAllOrganization();
    if (!this.isView && !this.isEdit) {
      combineLatest([
        this.formGroup.get('orgCode')!.valueChanges,
        this.formGroup.get('parentCode')!.valueChanges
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
  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }
  initForm() {
    this.formGroup = this.fb.group({
      ruleCode: ['', Validators.required],
      ruleName: ['', Validators.required],
      parentCode: [''],
      orgCode: ['']
    });

    if (this.rule.data?.ruleCode) {
      this.getOne(String(this.rule.data?.ruleCode));
    }
  }

  getAllUser() {
    this.userService.findAll().pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.userData = res.data;
          this.filterUsersByUserIds();
          this.isLoading = false;
        },
        error: (e) => {
          this.toastService.showError(e.error.message, 'Failure');
          this.isLoading = false;
        }
      });
  }

  applyPagination() {
    this.filterUsersByUserIds();
    this.userInRule = this.userInRule.slice(this.currentPageInRule * this.pageSizeInRule, (this.currentPageInRule + 1) * this.pageSizeInRule);
    this.userNotInRule = this.userNotInRule.slice(this.currentPageNotInRule * this.pageSizeNotInRule, (this.currentPageNotInRule + 1) * this.pageSizeNotInRule);
  }

  getAllCommon(commonTypeCode: string) {
    this.commonService.getCommon(commonTypeCode).pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.commonData = res.data;
        },
        error: (e) => {
          this.toastService.showError(e.error.message, 'Failure');
        }
      });
  }

  getAllOrganization() {
    this.organizationService.getAll().pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.organization = res.data;
        },
        error: (e) => {
          this.toastService.showError(e.error.message, 'Failure');
        }
      });
  }

  filterUsersByUserIds() {
    if (this.userIds && Array.isArray(this.userIds) && this.userIds.length > 0) {
      this.userInRule = this.userData.filter(user => this.userIds.includes((user.id ?? '').toString()));
      this.tmpUserInRule = this.userInRule;
      this.totalUserInRule = this.userInRule.length;

      this.userNotInRule = this.userData.filter(user => !this.userIds.includes((user.id ?? '').toString()));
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
    this.comCfgRuleService.findOne(ruleCode).pipe(takeUntil(this.destroyed$))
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
        }
      });
  }

  saveData(rule: ComCfgRule) {
    if (this.formGroup.invalid) {
      return;
    }
    this.rule.data?.id ? this.onUpdate(rule) : this.onAdd(rule)
  };

  onAdd(rule: ComCfgRule) {
    rule.userIds = this.userIds;
    this.comCfgRuleService.create(rule).pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.dialogRef.close(true);
          this.toastService.showSuccess('Thêm thành công', 'Success');
        },
        error: (e) => {
          this.dialogRef.close(true);
          this.toastService.showError(e.error.message, 'Failure');
        }
      });

  }

  onUpdate(rule: ComCfgRule) {
    const id = this.rule.data?.ruleCode;
    rule.userIds = this.userIds;
    if (id) {
      this.comCfgRuleService.updateUserFromRule(String(id), rule).pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: () => {
            this.dialogRef.close(true);
            this.toastService.showSuccess('Cập nhật thành công', 'Success');
          },
          error: (e) => {
            this.dialogRef.close(true);
            this.toastService.showError(e.error.message, 'Failure');
          }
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

  onSelectedUserInRuleChange(selectUserInRule: ComInfUser[]) {
    this.selectedUserInRule = selectUserInRule;
  }

  onSelectedUserNotInRuleChange(selectUserInRule: ComInfUser[]) {
    this.selectedUserNotInRule = selectUserInRule;
  }

 moveToInRule() {
  if (this.selectedUserNotInRule && this.selectedUserNotInRule.length > 0) {
    const users = this.selectedUserNotInRule;
    const existingIds = this.userInRule.map(u => u.id);
    const usersToAdd = users.filter(u => !existingIds.includes(u.id));
    const selectedIds = users.map(u => u.id);

    // Cập nhật userNotInRule
    this.userNotInRule = this.userNotInRule.filter(u => !selectedIds.includes(u.id));

    // Cập nhật userInRule
    this.userInRule = [...this.userInRule, ...usersToAdd];

    // Cập nhật userIds — chỉ thêm các id chưa có
    const userIdsToAdd = usersToAdd.map(u => u.id).filter(id => !this.userIds.includes(id));
    this.userIds = [...this.userIds, ...userIdsToAdd];

    // Reset selected
    this.selectedUserNotInRule = [];

    // Update các biến tổng
    this.totalUserInRule = this.userInRule.length;
    this.totalUserNotInRule = this.userNotInRule.length;
    this.tmpUserInRule = this.userInRule;
    this.tmpUserNotInRule = this.userNotInRule;

    this.cdr.detectChanges();
  }
}


  moveToNotInRule() {
  if (this.selectedUserInRule && this.selectedUserInRule.length > 0) {
    const selectedIds = this.selectedUserInRule.map(u => u.id);

    // Xóa khỏi userInRule
    this.userInRule = this.userInRule.filter(u => !selectedIds.includes(u.id));

    // Thêm vào userNotInRule — tránh trùng
    const existingIds = this.userNotInRule.map(u => u.id);
    const usersToAdd = this.selectedUserInRule.filter(u => !existingIds.includes(u.id));
    this.userNotInRule = [...this.userNotInRule, ...usersToAdd];

    // Xóa khỏi userIds
    this.userIds = this.userIds.filter(id => !selectedIds.includes(id));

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


  onSearchUserInRule(filter: string) {
    if (filter) {
      this.userInRule = this.userInRule.filter(user =>
        Object.values(user).some(value =>
          (value?.toString()?.toLowerCase() ?? '').includes(filter.toLowerCase())
        )
      );
    } else {
      this.userInRule = this.tmpUserInRule;
    }
    this.totalUserInRule = this.userInRule.length;
  }

  onSearchUserNotInRule(filter: string) {
    if (filter) {
      this.userNotInRule = this.userNotInRule.filter(user =>
        Object.values(user).some(value =>
          (value?.toString()?.toLowerCase() ?? '').includes(filter.toLowerCase())
        )
      );
    } else {
      this.userNotInRule = this.tmpUserNotInRule;
    }
    this.totalUserNotInRule = this.userNotInRule.length;
  }

}

