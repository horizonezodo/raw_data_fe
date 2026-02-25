import { forkJoin } from 'rxjs';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatExpansionModule } from '@angular/material/expansion';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';

import {
  ToastService,
  TbbeConfig,
  ColumnsTbbeConfig,
  BtnComponent,
  TbBeComponent,
  TitleFlexComponent,
  LayoutSidebarDynamicComponent,
  SearchChangedEvent,
} from '@epas/core';

import { CommonService } from '@/services/common.service';
import { OrganizationService } from '@/services/organization.service';
import { WorkingStatusService } from '@/services/working-status.service';

import { Employee, EmployeeSearchRequest } from '@/interfaces/employee.interface';
import { Organization } from '@/interfaces/organization.interface';
import { CommonItem, SelectOption } from '@/interfaces/common.interface';
import { WorkingStatusOptions } from '@/interfaces/working-status.interface';
import { OrgUnitOptions } from '@/interfaces/org-unit.interface';
import { HrmCfgOrgUnitService } from '@/services/org-unit.service';
import { EmployeeService } from '@/services/employee.service';

@Component({
  selector: 'app-employee',
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatCheckboxModule,
    MatExpansionModule,
    ReactiveFormsModule,
    BtnComponent,
    TbBeComponent,
    TitleFlexComponent,
    LayoutSidebarDynamicComponent,
  ],
  templateUrl: './employee.component.html',
  styleUrl: './employee.component.scss',
  standalone: true,
})
export class EmployeeComponent implements OnInit {
  private readonly commonTypeCodes = {
    employeeType: 'CM144',
  } as const;
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly ts = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly commonService = inject(CommonService);
  private readonly employeeService = inject(EmployeeService);
  private readonly organizationService = inject(OrganizationService);
  private readonly workingStatusService = inject(WorkingStatusService);
  private readonly hrmCfgOrgUnitService = inject(HrmCfgOrgUnitService);

  title = 'Hồ sơ nhân sự';
  subTitle = 'Danh sách nhân sự';

  employeeTypesExpanded = false;
  workingStatusExpanded = false;
  orgUnitsExpanded = false;

  listEmployeeTypes: SelectOption[] = [];
  listWorkingStatus: SelectOption[] = [];
  listOrgUnits: SelectOption[] = [];
  listBranch: Array<{ value: string; name: string }> = [];
  checkedEmployeeTypes: Record<string, boolean> = {};
  checkedWorkingStatus: Record<string, boolean> = {};
  checkedOrgUnits: Record<string, boolean> = {};

  isLoading = true;
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  searchTerm = '';
  selectedRows: any[] = [];
  dataTable: Employee[] = [];

  tbConfig: TbbeConfig = {
    select: true,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'employeeCode', label: 'Mã nhân viên' },
    { key: 'employeeName', label: 'Tên nhân viên' },
    { key: 'mobileNumber', label: 'Số di động' },
    { key: 'identificationId', label: 'Số CCCD' },
    { key: 'positionName', label: 'Chức vụ' },
    { key: 'orgUnitName', label: 'Phòng ban' },
    { key: 'statusName', label: 'Trạng thái làm việc', width: '150px' },
  ];

  sidebarFormGroup = this.fb.group({
    orgCode: [''],
    employeeTypes: [[] as string[]],
    workingStatus: [[] as string[]],
    orgUnits: [[] as string[]],
  });

  ngOnInit(): void {
    this.loadApiCommon();
  }

  toggleEmployeeTypesExpand(): void {
    this.employeeTypesExpanded = !this.employeeTypesExpanded;
  }

  toggleWorkingStatusExpand(): void {
    this.workingStatusExpanded = !this.workingStatusExpanded;
  }

  toggleOrgUnitsExpand(): void {
    this.orgUnitsExpanded = !this.orgUnitsExpanded;
  }

  updateEmployeeTypeForm(): void {
    const selectedTypes = Object.keys(this.checkedEmployeeTypes).filter(
      (key) => this.checkedEmployeeTypes[key],
    );
    this.sidebarFormGroup.get('employeeTypes')?.setValue(selectedTypes);
  }

  updateWorkingStatusForm(): void {
    const selectedStatus = Object.keys(this.checkedWorkingStatus).filter(
      (key) => this.checkedWorkingStatus[key],
    );
    this.sidebarFormGroup.get('workingStatus')?.setValue(selectedStatus);
  }

  updateOrgUnitsForm(): void {
    const selectedUnits = Object.keys(this.checkedOrgUnits).filter(
      (key) => this.checkedOrgUnits[key],
    );
    this.sidebarFormGroup.get('orgUnits')?.setValue(selectedUnits);
  }

  isAllEmployeeTypesChecked(): boolean {
    const values = this.getEmployeeTypeValues();
    if (values.length === 0) {
      return false;
    }
    return values.every((value) => this.checkedEmployeeTypes[value]);
  }

  isAllWorkingStatusChecked(): boolean {
    const values = this.getWorkingStatusValues();
    if (values.length === 0) {
      return false;
    }
    return values.every((value) => this.checkedWorkingStatus[value]);
  }

  isAllOrgUnitsChecked(): boolean {
    const values = this.getOrgUnitValues();
    if (values.length === 0) {
      return false;
    }
    return values.every((value) => this.checkedOrgUnits[value]);
  }

  toggleAllEmployeeTypes(checked: boolean): void {
    const values = this.getEmployeeTypeValues();
    values.forEach((value) => {
      this.checkedEmployeeTypes[value] = checked;
    });
    this.updateEmployeeTypeForm();
    this.currentPage = 0;
    this.loadData();
  }

  toggleAllWorkingStatus(checked: boolean): void {
    const values = this.getWorkingStatusValues();
    values.forEach((value) => {
      this.checkedWorkingStatus[value] = checked;
    });
    this.updateWorkingStatusForm();
    this.currentPage = 0;
    this.loadData();
  }

  toggleAllOrgUnits(checked: boolean): void {
    const values = this.getOrgUnitValues();
    values.forEach((value) => {
      this.checkedOrgUnits[value] = checked;
    });
    this.updateOrgUnitsForm();
    this.currentPage = 0;
    this.loadData();
  }

  onEmployeeTypeCheckboxChange(typeValue: string, checked: boolean): void {
    this.checkedEmployeeTypes[typeValue] = checked;
    this.updateEmployeeTypeForm();
    this.currentPage = 0;
    this.loadData();
  }

  onWorkingStatusCheckboxChange(statusValue: string, checked: boolean): void {
    this.checkedWorkingStatus[statusValue] = checked;
    this.updateWorkingStatusForm();
    this.currentPage = 0;
    this.loadData();
  }

  onOrgUnitCheckboxChange(unitValue: string, checked: boolean): void {
    this.checkedOrgUnits[unitValue] = checked;
    this.updateOrgUnitsForm();
    this.currentPage = 0;
    this.loadData();
  }

  onAdd(): void {
    this.router.navigate(['/employee/create']);
  }

  onEdit(): void {
    this.router.navigate(['/employee/edit']);
  }

  onOrgCodeChange(): void {
    this.currentPage = 0;
    this.loadData();
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.loadData();
  }

  onSelectedChange(selected: any[]): void {
    this.selectedRows = selected;
  }

  private loadData(): void {
    this.isLoading = true;
    const request = this.buildSearchRequest();
    this.employeeService
      .search(request, this.currentPage, this.pageSize)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.dataTable = res.data?.content ?? [];
          this.totalItems = res.data?.totalElements ?? 0;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
          this.ts.showError('Lấy dữ liệu thất bại!');
        },
      });
  }

  private loadApiCommon(): void {
    this.isLoading = true;
    forkJoin({
      branches: this.organizationService.getAllOrganization(),
      employeeTypes: this.commonService.getCommon(this.commonTypeCodes.employeeType),
      workingStatus: this.workingStatusService.getOptions(),
      orgUnit: this.hrmCfgOrgUnitService.getOptions(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.listBranch = this.toBranchOptions(res.branches);
          this.listEmployeeTypes = this.toCommonOptions(this.readItems(res.employeeTypes));
          this.listWorkingStatus = this.toWorkingStatusOptions(this.readItems(res.workingStatus));
          this.listOrgUnits = this.toOrgUnitOptions(this.readItems(res.orgUnit));
          this.setAllEmployeeTypesChecked();
          this.setAllWorkingStatusChecked();
          this.setAllOrgUnitsChecked();
          this.loadData();
        },
        error: () => {
          this.isLoading = false;
          this.ts.showError('Lấy dữ liệu thất bại!');
        },
      });
  }

  downloadExcel(event: boolean) {
    if (event) {
      const searchDto = this.buildSearchRequest();
      const fileName = 'Danh sách hồ sơ nhân viên';

      this.employeeService
        .export(fileName, searchDto)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (blob: Blob) => {
            this.saveFile(blob, fileName.concat('.xlsx'));
          },
          error: () => {
            this.ts.showError('Lỗi tải file');
          },
        });
    }
  }

  private readItems<T>(response: { data?: T[] } | null | undefined): T[] {
    return response?.data ?? [];
  }

  private buildSearchRequest(): EmployeeSearchRequest {
    const formValue = this.sidebarFormGroup.getRawValue();
    return {
      orgCode: formValue.orgCode ?? '',
      orgUnitCodes: formValue.orgUnits ?? [],
      employeeTypeCodes: formValue.employeeTypes ?? [],
      statusCodes: formValue.workingStatus ?? [],
      keyword: this.searchTerm,
    };
  }

  private getEmployeeTypeValues(): string[] {
    return this.listEmployeeTypes.map((type) => type.value);
  }

  private getWorkingStatusValues(): string[] {
    return this.listWorkingStatus.map((status) => status.value);
  }

  private getOrgUnitValues(): string[] {
    return this.listOrgUnits.map((unit) => unit.value);
  }

  private setAllEmployeeTypesChecked(): void {
    const values = this.getEmployeeTypeValues();
    values.forEach((value) => {
      this.checkedEmployeeTypes[value] = true;
    });
    this.updateEmployeeTypeForm();
  }

  private setAllWorkingStatusChecked(): void {
    const values = this.getWorkingStatusValues();
    values.forEach((value) => {
      this.checkedWorkingStatus[value] = true;
    });
    this.updateWorkingStatusForm();
  }

  private setAllOrgUnitsChecked(): void {
    const values = this.getOrgUnitValues();
    values.forEach((value) => {
      this.checkedOrgUnits[value] = true;
    });
    this.updateOrgUnitsForm();
  }

  private toCommonOptions(items: CommonItem[]): SelectOption[] {
    return items.map((item) => {
      return {
        value: item.commonCode,
        label: item.commonName,
      };
    });
  }

  private toWorkingStatusOptions(items: WorkingStatusOptions[]): SelectOption[] {
    return items.map((item) => {
      return {
        value: item.statusCode,
        label: item.statusName,
      };
    });
  }

  private toOrgUnitOptions(items: OrgUnitOptions[]): SelectOption[] {
    return items.map((item) => {
      return {
        value: item.orgUnitCode,
        label: item.orgUnitName,
      };
    });
  }

  private toBranchOptions(items: Organization[]): Array<{ value: string; name: string }> {
    return items.map((item) => {
      return {
        value: item.orgCode,
        name: item.orgName,
      };
    });
  }

  private saveFile(blob: Blob, fileName: string) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);

    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
}
