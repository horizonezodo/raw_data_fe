import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';
import { forkJoin } from 'rxjs';

import { Action, BtnComponent, FormFieldComponent, MODAL_SIZE } from '@epas/core';
import { CustRelnDto } from '@/interfaces/crm-txn-cust-reln.interface';
import { CrmCommonService } from '@/services/crm-common.service';
import { CtgComCommonDto } from '@/interfaces/crm-common.interface';
import { ChoseCustRelnComponent } from './chose-cust-reln/chose-cust-reln.component';
import { CustomerProfileExcelDto } from '@/interfaces/customer-register.interface';
import { CustomerInfoService } from '@/services/customer-info.service';

@Component({
  selector: 'app-cust-reln-details',
  imports: [CommonModule, BtnComponent, ReactiveFormsModule, FormFieldComponent],
  templateUrl: './cust-reln-details.component.html',
})
export class CustRelnDetailsComponent implements OnInit {
  private readonly custRelnProps = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<CustRelnDetailsComponent>);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);
  private readonly commonService = inject(CrmCommonService);
  private readonly custInfoService = inject(CustomerInfoService);

  formGroup!: FormGroup;
  custRelnData: CustRelnDto[] = [];
  readonly Action = Action;

  get action() {
    return this.custRelnProps.action;
  }

  relationTypeList: CtgComCommonDto[] = []; // CM014 - Loại quan hệ
  relationCodeList: CtgComCommonDto[] = []; // CM015 - Mã quan hệ (phụ thuộc vào relationTypeCode)
  reciprocalRelationCodeList: CtgComCommonDto[] = []; // CM015 - Mã quan hệ đối ứng (phụ thuộc vào relationTypeCode)
  relationStatusList: CtgComCommonDto[] = []; // CM016 - Trạng thái quan hệ

  ngOnInit(): void {
    if (this.custRelnProps.action == Action.ADD) {
      this.custRelnData = this.custRelnProps.data;
    }
    this.initForm();
    this.loadCommonData();
    this.setupRelationTypeListener();

    // Populate form if editing or viewing
    if (
      (this.custRelnProps.action === Action.EDIT || this.custRelnProps.action === Action.VIEW) &&
      this.custRelnProps.data
    ) {
      this.loadGetRelnDetail();
      this.populateFormForEdit(this.custRelnProps.data);
      if (this.custRelnProps.action === Action.VIEW) {
        this.formGroup.disable();
      }
    }
  }

  get title() {
    if (this.custRelnProps.action === Action.ADD) {
      return 'Thêm mới người có liên quan';
    } else if (this.custRelnProps.action === Action.EDIT) {
      return 'Sửa người có liên quan';
    } else {
      return 'Thông tin người có liên quan';
    }
  }

  loadGetRelnDetail() {
    this.custInfoService.getRelnDetail(this.custRelnProps.data?.relatedCustomerCode).subscribe({
      next: (res) => {
        console.log('res', res);
      },
    });
  }

  initForm() {
    this.formGroup = this.fb.group({
      relatedCustomerCode: ['', Validators.required],
      relatedCustomerName: ['', Validators.required],
      mobileNumber: ['', Validators.required],
      identificationId: ['', Validators.required],
      address: ['', Validators.required],
      customerDetailInfo: [''], // Thông tin chi tiết hiển thị trong textarea
      relationTypeCode: ['', Validators.required], // CM014 - Loại quan hệ
      relationCode: [''], // CM015 - Mã quan hệ (không bắt buộc)
      reciprocalRelationCode: [''], // CM015 - Mã quan hệ đối ứng (không bắt buộc)
      relationStatus: ['', Validators.required], // CM016 - Trạng thái quan hệ
    });
    this.formGroup.get('relatedCustomerCode')?.disable();
    this.formGroup.get('customerDetailInfo')?.disable();
  }

  save() {
    console.log('this', this.formGroup.getRawValue());
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const formValue = this.formGroup.getRawValue();

    // Find names from lists
    const relationName =
      this.relationCodeList.find((i) => i.commonCode === formValue.relationCode)?.commonName ||
      formValue.relationCode;
    const reciprocalRelationName =
      this.reciprocalRelationCodeList.find((i) => i.commonCode === formValue.reciprocalRelationCode)
        ?.commonName || formValue.reciprocalRelationCode;
    const relationStatusName =
      this.relationStatusList.find((i) => i.commonCode === formValue.relationStatus)?.commonName ||
      formValue.relationStatus;

    // Map form values to CustRelnDto
    const custRelnData: CustRelnDto & { _relationTypeCode?: string } = {
      relatedCustomerCode: formValue.relatedCustomerCode,
      relatedCustomerName: formValue.relatedCustomerName,
      mobileNumber: formValue.mobileNumber,
      identificationId: formValue.identificationId,
      address: formValue.address,
      relationCode: formValue.relationCode,
      reciprocalRelationCode: formValue.reciprocalRelationCode,
      relationStatus: formValue.relationStatus,
      // Map relation names for display
      relationName: relationName,
      reciprocalRelationName: reciprocalRelationName,
      relationStatusName: relationStatusName,
      // Store relationTypeCode temporarily for edit functionality
      _relationTypeCode: formValue.relationTypeCode,
    };

    // Preserve id if editing
    if (this.custRelnProps.action === Action.EDIT && this.custRelnProps.data?.id) {
      custRelnData.id = this.custRelnProps.data.id;
    }

    this.dialogRef.close(custRelnData);
  }

  cancel() {
    this.dialogRef.close(false);
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  openChoseCustReln() {
    const dialogRef = this.dialog.open(ChoseCustRelnComponent, {
      ...MODAL_SIZE.LARGE,
      data: {
        action: this.custRelnProps.action,
        excludeCustomerCodes: this.custRelnProps.existingCustomerCodes || [],
      },
    });

    dialogRef.afterClosed().subscribe((selectedCustomer: CustomerProfileExcelDto | null) => {
      if (selectedCustomer) {
        // Cập nhật các trường form
        this.formGroup.patchValue({
          relatedCustomerCode: selectedCustomer.customerCode || '',
          relatedCustomerName: selectedCustomer.customerName || '',
          mobileNumber: selectedCustomer.mobileNumber || '',
          identificationId: selectedCustomer.identificationId || '',
          address: selectedCustomer.address || '',
        });

        // Cập nhật textarea thông tin chi tiết
        const detailInfo = [
          `Tên khách hàng: ${selectedCustomer.customerName || ''}`,
          `Số di động: ${selectedCustomer.mobileNumber || ''}`,
          `CCCD: ${selectedCustomer.identificationId || ''}`,
          `Địa chỉ: ${selectedCustomer.address || ''}`,
        ].join('\n');

        this.getControl('customerDetailInfo').setValue(detailInfo);
      }
    });
  }

  private loadCommonData(): void {
    forkJoin({
      relationType: this.commonService.getCommonByTypeCode('CM014'),
      relationStatus: this.commonService.getCommonByTypeCode('CM016'),
    }).subscribe({
      next: (results) => {
        // Loại quan hệ CM014
        if (results.relationType.data?.length > 0) {
          this.relationTypeList = results.relationType.data;
        }

        // Trạng thái quan hệ CM016
        if (results.relationStatus.data?.length > 0) {
          this.relationStatusList = results.relationStatus.data;
        }
      },
      error: (err) => {
        console.error('Error loading common data:', err);
      },
    });
  }

  private setupRelationTypeListener(): void {
    // Lắng nghe thay đổi của relationTypeCode để load lại danh sách mã quan hệ
    this.getControl('relationTypeCode').valueChanges.subscribe((relationTypeCode: string) => {
      if (relationTypeCode) {
        this.loadRelationCodesByParent(relationTypeCode);
      } else {
        // Reset danh sách nếu không chọn loại quan hệ
        this.relationCodeList = [];
        this.reciprocalRelationCodeList = [];
        this.getControl('relationCode').setValue('');
        this.getControl('reciprocalRelationCode').setValue('');
      }
    });

    // Lắng nghe thay đổi của relationCode và reciprocalRelationCode để validate không trùng
    this.getControl('relationCode').valueChanges.subscribe(() => {
      this.validateRelationCodesNotDuplicate();
    });

    this.getControl('reciprocalRelationCode').valueChanges.subscribe(() => {
      this.validateRelationCodesNotDuplicate();
    });
  }

  private validateRelationCodesNotDuplicate(): void {
    const relationCode = this.getControl('relationCode').value;
    const reciprocalRelationCode = this.getControl('reciprocalRelationCode').value;

    // Kiểm tra không được trùng nhau
    if (relationCode && reciprocalRelationCode && relationCode === reciprocalRelationCode) {
      this.getControl('reciprocalRelationCode').setErrors({ duplicate: true });
    } else {
      // Xóa lỗi duplicate nếu có
      const reciprocalErrors = this.getControl('reciprocalRelationCode').errors;
      if (reciprocalErrors?.['duplicate']) {
        delete reciprocalErrors['duplicate'];
        const hasOtherErrors = Object.keys(reciprocalErrors).length > 0;
        this.getControl('reciprocalRelationCode').setErrors(
          hasOtherErrors ? reciprocalErrors : null,
        );
      }
    }
  }

  private loadRelationCodesByParent(parentCode: string): void {
    // Load cả mã quan hệ và mã quan hệ đối ứng từ CM015 với parentCode
    this.commonService.getCommonByParentCode('CM015', parentCode).subscribe({
      next: (response) => {
        if (response.data?.length > 0) {
          this.relationCodeList = response.data;
          this.reciprocalRelationCodeList = response.data;
        } else {
          this.relationCodeList = [];
          this.reciprocalRelationCodeList = [];
        }
        // Reset giá trị khi thay đổi loại quan hệ (chỉ khi không phải đang edit)
        if (this.custRelnProps.action !== Action.EDIT) {
          this.getControl('relationCode').setValue('');
          this.getControl('reciprocalRelationCode').setValue('');
        }
      },
      error: (err) => {
        console.error('Error loading relation codes by parent:', err);
        this.relationCodeList = [];
        this.reciprocalRelationCodeList = [];
      },
    });
  }

  private populateFormForEdit(data: CustRelnDto & { _relationTypeCode?: string }): void {
    // Populate basic fields
    this.formGroup.patchValue({
      relatedCustomerCode: data.relatedCustomerCode || '',
      relatedCustomerName: data.relatedCustomerName || '',
      mobileNumber: data.mobileNumber || '',
      identificationId: data.identificationId || '',
      address: data.address || '',
      relationStatus: data.relationStatus || '',
    });

    // Cập nhật textarea thông tin chi tiết
    const detailInfo = [
      `Tên khách hàng: ${data.relatedCustomerName || ''}`,
      `Số di động: ${data.mobileNumber || ''}`,
      `CCCD: ${data.identificationId || ''}`,
      `Địa chỉ: ${data.address || ''}`,
    ].join('\n');
    this.getControl('customerDetailInfo').setValue(detailInfo);

    // If relationTypeCode is stored, use it directly
    if (data._relationTypeCode) {
      this.getControl('relationTypeCode').setValue(data._relationTypeCode);
      // Load relation codes for this type
      this.loadRelationCodesByParent(data._relationTypeCode);
      // Restore form values after loading
      setTimeout(() => {
        this.formGroup.patchValue({
          relationCode: data.relationCode || '',
          reciprocalRelationCode: data.reciprocalRelationCode || '',
        });
      }, 200);
    } else if (data.relationCode) {
      // Fallback: Find relationTypeCode from relationCode by checking all relation types
      this.findRelationTypeCodeFromRelationCode(data.relationCode);
    }
  }

  private findRelationTypeCodeFromRelationCode(relationCode: string): void {
    // Try to find relationTypeCode by checking each relation type
    if (this.relationTypeList.length === 0) {
      // Wait for relationTypeList to load
      setTimeout(() => this.findRelationTypeCodeFromRelationCode(relationCode), 100);
      return;
    }

    // Check each relation type to find which one contains this relationCode
    const checkRelationType = (index: number) => {
      if (index >= this.relationTypeList.length) {
        return;
      }

      const relationTypeCode = this.relationTypeList[index].commonCode;
      this.commonService.getCommonByParentCode('CM015', relationTypeCode).subscribe({
        next: (response) => {
          if (response.data?.some((item) => item.commonCode === relationCode)) {
            // Found the relationTypeCode
            this.getControl('relationTypeCode').setValue(relationTypeCode);
            // Load relation codes for this type
            this.loadRelationCodesByParent(relationTypeCode);
            // Restore form values after loading
            setTimeout(() => {
              this.formGroup.patchValue({
                relationCode: this.custRelnProps.data?.relationCode || '',
                reciprocalRelationCode: this.custRelnProps.data?.reciprocalRelationCode || '',
              });
            }, 200);
          } else {
            // Check next relation type
            checkRelationType(index + 1);
          }
        },
        error: () => {
          // Continue to next relation type on error
          checkRelationType(index + 1);
        },
      });
    };

    checkRelationType(0);
  }
}
