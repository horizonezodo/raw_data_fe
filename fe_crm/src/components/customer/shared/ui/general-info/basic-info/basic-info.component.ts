import {
  Component,
  inject,
  OnInit,
  OnChanges,
  SimpleChanges,
  Input,
  Output,
  EventEmitter,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';

import {
  FormFieldComponent,
  MODAL_SIZE,
  ToastService,
  DialogEditImgComponent,
  DialogEditImgData,
  ImageResult,
  ProcessFileDto,
} from '@epas/core';
import {
  CtgComCommonDto,
  ComInfOrganizationDto,
  ComInfEconomicTypeDto,
  ComInfIndustryDto,
} from '@/interfaces/crm-common.interface';
import { ListAreaComponent } from './list-area/list-area.component';
import { BpmClientService } from '@/services/bpm-client.service';

@Component({
  selector: 'app-basic-info',
  imports: [CommonModule, FormFieldComponent, ReactiveFormsModule],
  templateUrl: './basic-info.component.html',
  styleUrl: './basic-info.component.scss',
})
export class BasicInfoComponent implements OnInit, OnChanges {
  @Input() formGroup!: FormGroup;
  @Input() action: 'approve' | 'edit' | 'init' = 'init';
  @Input() type: 'approve' | 'register' | 'adjust' = 'register';
  @Input() customerTypeList: CtgComCommonDto[] = [];
  @Input() orgList: ComInfOrganizationDto[] = [];
  @Input() economicTypeList: ComInfEconomicTypeDto[] = [];
  @Input() industryList: ComInfIndustryDto[] = [];
  @Input() taskProcessFiles: ProcessFileDto[] = [];
  @Output() taskProcessFilesChange = new EventEmitter<ProcessFileDto[]>();

  avatarUrl = 'images/avt.jpg';
  address = '';

  // Avatar upload properties
  croppedFileBlob: Blob | null = null;
  croppedFileName = '';
  croppedFileSize = 0;
  avatarFileId: string | null = null;

  get isDisabled(): boolean {
    return this.action === 'approve';
  }

  private readonly dialog = inject(MatDialog);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly customerService = inject(BpmClientService);

  ngOnInit(): void {
    // Address có thể lấy từ formGroup nếu cần, hoặc để trống
    this.address = '';

    if (this.formGroup) {
      // Disable customerCode và areaCode
      this.formGroup.get('customerCode')?.disable();
      this.formGroup.get('areaCode')?.disable();

      // Auto-generate customerCode if orgCode already has value on init
      const orgCode = this.getControl('orgCode').value;
      const customerCode = this.getControl('customerCode').value;
      if (orgCode && !customerCode) {
        this.getControl('customerCode').setValue(`${orgCode}xxxxxx`);
      }
    }

    // Load avatar if exists in taskProcessFiles
    this.loadAvatarFromFiles();
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Reload avatar when taskProcessFiles input changes
    if (changes['taskProcessFiles']) {
      this.loadAvatarFromFiles();
    }
  }

  private loadAvatarFromFiles(): void {
    const avatarFile = this.taskProcessFiles.find((file) => file.processFileCode === 'MN.CRM.0005');
    if (avatarFile?.files && avatarFile.files.length > 0) {
      const firstFile = avatarFile.files[0];
      const fileId = firstFile.fileId;

      // Chỉ tải về nếu là fileId mới và không phải file tạm thời (vừa chọn từ local)
      if (fileId && fileId !== this.avatarFileId && !fileId.startsWith('temp_')) {
        this.avatarFileId = fileId;
        this.downloadAndDisplayAvatar(fileId);
      }
    }
  }

  private downloadAndDisplayAvatar(fileId: string): void {
    this.customerService.downloadFile(fileId).subscribe({
      next: (blob: Blob) => {
        // Create object URL from blob
        const objectUrl = URL.createObjectURL(blob);
        this.avatarUrl = objectUrl;
        this.cdr.detectChanges();
      },
      error: () => {
        this.avatarUrl = 'images/avt.jpg'; // Fallback to default
      },
    });
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  onOrgChange() {
    this.getControl('areaCode').setValue(null);
    this.address = '';

    // Auto-generate customerCode when orgCode changes
    const orgCode = this.getControl('orgCode').value;
    if (orgCode) {
      const customerCode = `${orgCode}xxxxxx`;
      this.getControl('customerCode').setValue(customerCode);
    }
  }

  choseArea() {
    const orgCode = this.getControl('orgCode').value;
    if (!orgCode) {
      this.toastService.showWarning('Vui lòng chọn chi nhánh trước khi chọn khu vực', 'Thông báo');
      return;
    }

    const dialogRef = this.dialog.open(ListAreaComponent, {
      ...MODAL_SIZE.LARGE,
      data: {
        orgCode: orgCode,
      },
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getControl('areaCode').setValue(res.areaCode);
          this.address = res.areaName;
        }
      },
    });
  }

  openAvatarDialog(): void {
    if (this.isDisabled) return;

    const data: DialogEditImgData = {
      title: 'Chọn ảnh đại diện',
      cropWidth: 240,
      cropHeight: 240,
      allowedFormats: ['jpg', 'jpeg', 'png'],
      maxFileSize: 5 * 1024 * 1024,
      outputFormat: 'blob',
    };

    const dialogRef = this.dialog.open(DialogEditImgComponent, {
      minWidth: '50vw',
      data: data,
    });

    dialogRef.afterClosed().subscribe((result: ImageResult) => {
      if (result?.data instanceof Blob) {
        this.croppedFileName = result.originalFile.name;
        this.croppedFileSize = result.data.size;
        this.croppedFileBlob = result.data;

        // Update avatar preview
        this.avatarUrl = URL.createObjectURL(result.data);

        // Save to taskProcessFiles
        this.saveAvatarToTaskFiles(result.data, result.originalFile.name);

        this.cdr.detectChanges();
      }
    });
  }

  private saveAvatarToTaskFiles(blob: Blob, fileName: string): void {
    const file = new File([blob], fileName, { type: blob.type });

    // Remove existing avatar file if any
    const existingIndex = this.taskProcessFiles.findIndex(
      (f) => f.processFileCode === 'MN.CRM.0005',
    );

    if (existingIndex > -1) {
      this.taskProcessFiles.splice(existingIndex, 1);
    }

    const tempFileId = this.generateTempFileId();

    // Create new ProcessFileDto with proper structure
    const newFile: ProcessFileDto = {
      processFileCode: 'MN.CRM.0005',
      processFileName: 'Ảnh đại diện',
      files: [
        {
          fileId: tempFileId,
          fileName: fileName,
          fileSize: blob.size,
          fileType: blob.type,
        } as any, // Need to cast because we're adding 'file' property
      ],
    };

    // Add the actual file to the FileDto (for upload)
    (newFile.files![0] as any).file = file;

    this.taskProcessFiles.push(newFile);
    this.avatarFileId = tempFileId;

    // Emit changes to parent
    this.taskProcessFilesChange.emit([...this.taskProcessFiles]);

    this.toastService.showSuccess('Đã tải ảnh đại diện thành công', 'Thông báo');
  }

  private generateTempFileId(): string {
    return `temp_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }

  private resetCroppedFile(): void {
    this.croppedFileBlob = null;
    this.croppedFileName = '';
    this.croppedFileSize = 0;
  }
}
