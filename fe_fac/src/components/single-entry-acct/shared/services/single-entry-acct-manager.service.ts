import { inject, Injectable } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RequestMapperService } from '@/components/single-entry-acct/shared/services/request-mapper.service';
import { AuditDto, buildFieldNameMap, buildTaskAdjustData, FieldNameMap, removeEmptyProperties } from '@epas/core';
import { SingleEntryAcctProcessDTO, SingleEntryAcctResDTO } from '@/interfaces/account-entry-process.interface';
import { DatePipe } from '@angular/common';

/**
 * SingleEntryAcctManagerService:
 * Chịu trách nhiệm:
 * 1. Khởi tạo cấu trúc Form (Reactive Forms) cho cá nhân và tổ chức.
 * 2. Đổ dữ liệu (populate) từ API vào Form.
 * 3. Chuyển đổi (mapping) dữ liệu từ Form sang DTO để gửi đi.
 * 4. Xử lý logic Audit Log (so sánh dữ liệu cũ và mới).
 */
@Injectable()
export class SingleEntryAcctManagerService {
  private readonly fb = inject(FormBuilder);
  readonly fieldNameMap: FieldNameMap = buildFieldNameMap('');
  oldSingleAcctDto: SingleEntryAcctProcessDTO = {};
  newSingleAcctDto: SingleEntryAcctProcessDTO = {};
  private readonly datePipe = inject(DatePipe);
  formatDate = 'dd/MM/yyyy';
  formatDateTime = 'dd/MM/yyyy HH:mm:ss';

  // ============================================================================
  // 1. KHỞI TẠO FORM (FORM CREATION)
  // ============================================================================

  /**
   * Tạo Form chính cho bút toán lẻ
   */
  createMainForm(): FormGroup {
    return this.fb.group({
      voucherTypeCode: ['', [Validators.required]],
      entryTypeCode: ['', [Validators.required]],
      entryForeignAmt: ['', [Validators.required]],
      txnDate: [{ value: this.datePipe.transform(new Date(), this.formatDate), disabled: true }],
      txnContent: [''],
      orgCode: [this.getOrgCode()],
      status: ['Nhập chờ duyệt'],
      txnTime: [{ value: this.datePipe.transform(new Date(), this.formatDateTime), disabled: true }],
      username: [this.getUsername()],
      objectTypeCode: ['', [Validators.required]],
      objectTxnCode: [''],
      objectTxnName: ['', [Validators.required]],
      identificationId: ['', Validators.required],
      issueDate: ['', Validators.required],
      issuePlace: ['', Validators.required],
      address: ['', Validators.required],
    });
  }

  rawUser = localStorage.getItem('login_info');

  getOrgCode(): string {
    if (this.rawUser) {
      return JSON.parse(this.rawUser).resource.resourceCode;
    } else return '';
  }

  getUsername(): string {
    if (this.rawUser) {
      return JSON.parse(this.rawUser).username;
    } else return '';
  }

  // ============================================================================
  // 2. ĐỔ DỮ LIỆU VÀO FORM (DATA POPULATION)
  // ============================================================================

  /**
   * Map dữ liệu từ profile vào Form hiện tại
   */
  populateForm(mainForm: FormGroup, singleEntryAcctRes?: SingleEntryAcctResDTO): void {
    const acctEntryForm = singleEntryAcctRes?.transactionInfo?.acctEntryForm;
    const acctForm = singleEntryAcctRes?.transactionInfo?.acctForm;

    mainForm.patchValue({
      voucherTypeCode: acctEntryForm?.voucherTypeCode,
      entryTypeCode: acctEntryForm?.entryTypeCode,
      entryForeignAmt: acctEntryForm?.entryForeignAmt,
      txnDate: this.datePipe.transform(acctEntryForm?.common?.txnDate, this.formatDate),
      txnContent: acctForm?.txnContent,
      orgCode: acctEntryForm?.common?.orgCode,
      status: 'Chờ duyệt',
      txnTime: this.datePipe.transform(acctForm?.txnTime, this.formatDateTime),
      objectTypeCode: acctForm?.objectTypeCode,
      objectTxnCode: acctForm?.objectTxnCode,
      objectTxnName: acctForm?.objectTxnName,
      identificationId: acctForm?.identificationId,
      issueDate: acctForm?.issueDate,
      issuePlace: acctForm?.issuePlace,
      address: acctForm?.address,
    });
  }

  // ============================================================================
  // 3. CHUYỂN ĐỔI DỮ LIỆU (FORM -> DTO MAPPING)
  // ============================================================================

  /**
   * Chuyển đổi giá trị từ Form sang DTO phù hợp với API
   */

  private readonly store = inject(RequestMapperService);

  changeFormatBal(value: any): number {
    if (!value) return 0;
    if (typeof value === 'number') return value;
    return Number(value.toString().replaceAll('.', ''));
  }

  mapFormToDto(mainForm: FormGroup) {
    const formValue = mainForm.getRawValue();
    const inputTableData = this.store.inputTableData().map((row) => ({
      ...row,
      lineForeignAmt: this.changeFormatBal(row.lineForeignAmt),
      balAvailable: this.changeFormatBal(row.balAvailable),
      balActual: this.changeFormatBal(row.balActual),
    }));

    const payload = {
      transactionInfo: {
        acctEntryForm: {
          common: {
            orgCode: formValue.orgCode,
            txnDate: formValue.txnDate,
          },
          voucherTypeCode: formValue.voucherTypeCode,
          entryTypeCode: formValue.entryTypeCode,
          entryForeignAmt: this.changeFormatBal(formValue.entryForeignAmt),
        },
        acctForm: {
          common: {
            orgCode: formValue.orgCode,
            txnDate: formValue.txnDate,
          },
          txnContent: formValue.txnContent,
          status: formValue.status,
          txnTime: formValue.txnTime,
          objectTypeCode: formValue.objectTypeCode,
          objectTxnCode: formValue.objectTxnCode,
          objectTxnName: formValue.objectTxnName,
          identificationId: formValue.identificationId,
          issueDate: formValue.issueDate,
          issuePlace: formValue.issuePlace,
          address: formValue.address,
        },
      },
      accountingInfo: inputTableData,
    };

    return { profile: removeEmptyProperties(payload) };
  }

  // ============================================================================
  // 4. LOGIC SO SÁNH & AUDIT (AUDIT & COMPARISON LOGIC)
  // ============================================================================

  /**
   * Tạo Dto từ profile API (old data - dùng cho so sánh Audit)
   * Phải map chính xác các trường tương ứng với form để buildTaskAdjustData hoạt động đúng
   */

  /**
   * Subscribe to form changes để cập nhật newCustomerDto
   */

  /**
   * Tạo taskAudits bằng cách so sánh oldCustomerDto và newCustomerDto
   */
  generateTaskAudits(): AuditDto[] {
    return buildTaskAdjustData(this.oldSingleAcctDto, this.newSingleAcctDto, this.fieldNameMap);
  }
}
