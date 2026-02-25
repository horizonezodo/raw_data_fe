import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import {
  Action,
  BtnComponent,
  DataDialog,
  FormFieldComponent,
  TextareaComponent,
  ToastService,
} from '@epas/core';
import { TemplateFile } from '@/interfaces/template-file.interface';
import { ReplaySubject } from 'rxjs';
import { TemplateFileService } from '@/services/template-file.service';

@Component({
  selector: 'app-template-file-details',
  imports: [
    BtnComponent,
    FormFieldComponent,
    TextareaComponent,
    MatIconModule,
    CommonModule,
    ReactiveFormsModule,
  ],
  templateUrl: './template-file-details.component.html',
  styleUrls: ['./template-file-details.component.scss'],
})
export class TempalteFileDetailsComponent implements OnInit, OnDestroy {
  data: TemplateFile[] = [];
  isView = false;
  isEdit = false;
  isAdd = false;
  formGroup!: FormGroup;
  disable = false;
  templateCode = '';
  fileSize = 0;
  selectedFile: File | null = null;
  fileChanged = false;
  fileMappingChanged = false;
  selectedFileMapping: File | null = null;
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  private readonly fb = inject(FormBuilder);
  private readonly templateFileService = inject(TemplateFileService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<TempalteFileDetailsComponent>);
  public templateFile = inject<DataDialog<TemplateFile>>(MAT_DIALOG_DATA);

  constructor() {
    if (this.templateFile.action === Action.VIEW) {
      this.isView = true;
    }
    if (this.templateFile.action === Action.EDIT) {
      this.isEdit = true;
    }
    if (this.templateFile.action === Action.ADD) {
      this.isAdd = true;
    }
    if (this.templateFile.data?.templateCode) {
      this.templateCode = this.templateFile.data.templateCode;
    }
  }

  ngOnInit(): void {
    this.initForm();
    if (this.isEdit) {
      this.getDetail();
      this.formGroup.get('templateCode')?.disable();
    }
    if (this.isView) {
      this.getDetail();
      this.formGroup.disable();
    }
  }

  initForm(): void {
    this.formGroup = this.fb.group({
      templateCode: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9._]+$/)]],
      fileName: ['', [Validators.required]],
      description: [''],
      filePath: [''],
      file: [null, this.isEdit ? [] : [Validators.required]],
      fileMappingPath: [null],
    });
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  private updateFileValidator(): void {
    const fileControl = this.formGroup.get('file');
    if (!fileControl) return;

    if (this.isEdit) {
      if (this.fileChanged) {
        fileControl.setValidators([Validators.required]);
      } else {
        fileControl.clearValidators();
      }
    } else {
      fileControl.setValidators([Validators.required]);
    }
    fileControl.updateValueAndValidity();
  }

  getDetail() {
    this.templateFileService.getDetail(this.templateCode).subscribe({
      next: (res: any) => {
        if (res.status === 200) {
          this.formGroup.patchValue({
            templateCode: res.data.templateCode,
            fileName: res.data.fileName,
            description: res.data.description,
            filePath: res.data.filePath,
            file: null, // no file object here
            fileMappingPath: res.data.fileMappingPath,
          });
          this.fileSize = res.data.fileSize ?? 0;
          this.cdr.detectChanges();
        }
      },
      error: () => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Lỗi');
        this.cdr.detectChanges();
      },
    });
  }

  get title(): string {
    if (this.isEdit) return 'Sửa thông tin Template File';
    if (this.isView) return 'Xem thông tin Template File';
    return 'Thêm mới Template File';
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files?.length === 1) {
      const file = input.files[0];

      if (!this.isFileSizeValid(file) || !this.isFileExtensionValid(file)) {
        this.selectedFile = null;
        input.value = '';
        this.formGroup.get('file')?.reset();
        return;
      }

      this.selectedFile = file;
      this.fileChanged = true;
      this.formGroup.get('file')?.setValue(this.selectedFile);
      this.formGroup.get('file')?.markAsTouched();
      this.fileSize = file.size;
    } else {
      this.toastService.showWarning('Chỉ được chọn một tệp tin!', 'Cảnh báo');
      this.selectedFile = null;
      input.value = '';
      this.formGroup.get('file')?.reset();
      this.fileSize = 0;
    }
  }

  onMappingFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files?.length === 1) {
      const file = input.files[0];

      if (!this.isFileSizeValid(file) || !this.isFileMappingExtensionValid(file)) {
        this.selectedFileMapping = null;
        input.value = '';
        this.formGroup.get('fileMappingPath')?.reset();
        return;
      }

      this.selectedFileMapping = file;
      this.fileMappingChanged = true;
      this.formGroup.get('fileMappingPath')?.setValue(this.selectedFileMapping);
      this.formGroup.get('fileMappingPath')?.markAsTouched();
    } else {
      this.toastService.showWarning('Chỉ được chọn một tệp tin!', 'Cảnh báo');
      this.selectedFileMapping = null;
      input.value = '';
      this.formGroup.get('fileMappingPath')?.reset();
      this.fileMappingChanged = false;
    }
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();

    if (event.dataTransfer?.files?.length === 1) {
      const file = event.dataTransfer.files[0];

      if (!this.isFileSizeValid(file) || !this.isFileExtensionValid(file)) {
        this.selectedFile = null;
        this.formGroup.get('file')?.reset();
        this.fileSize = 0;
        return;
      }

      this.selectedFile = file;
      this.fileChanged = true;
      this.formGroup.get('file')?.setValue(this.selectedFile);
      this.formGroup.get('file')?.markAsTouched();
      this.fileSize = file.size;
    } else {
      this.toastService.showWarning('Chỉ được kéo thả một tệp tin!', 'Cảnh báo');
      this.selectedFile = null;
      this.formGroup.get('file')?.reset();
      this.fileSize = 0;
    }
  }

  onMappingFileDrop(event: DragEvent): void {
    event.preventDefault();

    if (event.dataTransfer?.files?.length === 1) {
      const file = event.dataTransfer.files[0];

      if (!this.isFileSizeValid(file) || !this.isFileMappingExtensionValid(file)) {
        this.selectedFileMapping = null;
        this.formGroup.get('fileMappingPath')?.reset();
        return;
      }

      this.selectedFileMapping = file;
      this.fileMappingChanged = true;
      this.formGroup.get('fileMappingPath')?.setValue(this.selectedFileMapping);
      this.formGroup.get('fileMappingPath')?.markAsTouched();
    } else {
      this.toastService.showWarning('Chỉ được kéo thả một tệp tin!', 'Cảnh báo');
      this.selectedFileMapping = null;
      this.formGroup.get('fileMappingPath')?.reset();
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  private isFileSizeValid(file: File): boolean {
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      this.toastService.showWarning(
        'Kích thước tệp vượt quá 10MB. Vui lòng chọn tệp nhỏ hơn!',
        'Cảnh báo',
      );
      return false;
    }
    return true;
  }

  private isFileExtensionValid(file: File): boolean {
    const allowedExtensions = [
      'doc',
      'docx',
      'pdf',
      'xls',
      'xlsx',
      'png',
      'jpeg',
      'jpg',
      'ppt',
      'pptx',
      'jrxml',
    ];
    const fileName = file.name.toLowerCase();
    const fileExtension = fileName.split('.').pop();

    if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
      this.toastService.showWarning(
        'Định dạng tệp không hợp lệ. Chỉ chấp nhận: doc, docx, pdf, xls, xlsx, png, jpeg, jpg, ppt, pptx, jrxml',
        'Cảnh báo',
      );
      return false;
    }
    return true;
  }

  private isFileMappingExtensionValid(file: File): boolean {
    const allowedExtensions = [
      'json'
    ];
    const fileName = file.name.toLowerCase();
    const fileExtension = fileName.split('.').pop();

    if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
      this.toastService.showWarning(
        'Định dạng tệp không hợp lệ. Chỉ chấp nhận: json',
        'Cảnh báo',
      );
      return false;
    }
    return true;
  }


  removeFile() {
    this.selectedFile = null;
    this.formGroup.get('file')?.reset();
    this.fileSize = 0;
    if (this.isEdit) {
      this.fileChanged = true;
    } else {
      this.fileChanged = false;
    }
    this.updateFileValidator();
  }

  removeFileMapping() {
    this.selectedFileMapping = null;
    this.formGroup.get('fileMappingPath')?.reset();
    if (this.isEdit) {
      this.fileMappingChanged = true;
    } else {
      this.fileMappingChanged = false;
    }
  }

  downloadFile() {
    if (this.selectedFile) {
      const url = globalThis.URL.createObjectURL(this.selectedFile);
      const a = document.createElement('a');
      a.href = url;
      a.download = this.selectedFile.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      globalThis.URL.revokeObjectURL(url);
      this.toastService.showSuccess('Tải file thành công', 'Thành công');
      return;
    }

    const templateCode = this.templateCode;
    if (!templateCode) {
      this.toastService.showError('Không có mã template để tải', 'Lỗi');
      return;
    }

    this.templateFileService.downloadFile(templateCode).subscribe({
      next: (res: any) => {
        if (!res?.body) {
          this.toastService.showError('Không có dữ liệu file để tải', 'Lỗi');
          return;
        }

        const contentDisposition = res.headers.get('Content-Disposition');
        let fileName = '';

        if (contentDisposition) {
          const matches = /filename="?([^"]+)"?/.exec(contentDisposition);
          if (matches?.[1]) {
            fileName = matches[1];
          }
        }

        const blob = new Blob([res.body], {
          type: res.body.type || 'application/octet-stream',
        });
        const url = globalThis.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        globalThis.URL.revokeObjectURL(url);

        this.toastService.showSuccess('Tải file thành công', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Tải file thất bại', 'Lỗi');
      },
    });
  }

  downloadFileMapping() {
    if (this.selectedFileMapping) {
      const url = globalThis.URL.createObjectURL(this.selectedFileMapping);
      const a = document.createElement('a');
      a.href = url;
      a.download = this.selectedFileMapping.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      globalThis.URL.revokeObjectURL(url);
      this.toastService.showSuccess('Tải file thành công', 'Thành công');
      return;
    }

    const templateCode = this.templateCode;
    if (!templateCode) {
      this.toastService.showError('Không có mã template để tải', 'Lỗi');
      return;
    }

    this.templateFileService.downloadFileMapping(templateCode).subscribe({
      next: (res: any) => {
        if (!res?.body) {
          this.toastService.showError('Không có dữ liệu file để tải', 'Lỗi');
          return;
        }

        const contentDisposition = res.headers.get('Content-Disposition');
        let fileName = '';

        if (contentDisposition) {
          const matches = /filename="?([^"]+)"?/.exec(contentDisposition);
          if (matches?.[1]) {
            fileName = matches[1];
          }
        }

        const blob = new Blob([res.body], {
          type: res.body.type || 'application/octet-stream',
        });
        const url = globalThis.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        globalThis.URL.revokeObjectURL(url);

        this.toastService.showSuccess('Tải file thành công', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Tải file thất bại', 'Lỗi');
      },
    });
  }

  getFileSize(mb: number): string {
    if (mb >= 1) {
      return mb.toFixed(2) + ' MB';
    } else {
      return (mb * 1024).toFixed(2) + ' kB';
    }
  }

  onSubmit(): void {
    if (this.formGroup.invalid) {
      this.toastService.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
      this.formGroup.markAllAsTouched();
      return;
    }

    const formValues = this.formGroup.value;

    const formData = new FormData();
    formData.append(
      'data',
      new Blob(
        [
          JSON.stringify({
            templateCode: formValues.templateCode,
            fileName: formValues.fileName,
            description: formValues.description ?? '',
            fileChanged: this.fileChanged,
            fileMappingChanged: this.fileMappingChanged,
          }),
        ],
        { type: 'application/json' },
      ),
    );

    if (this.selectedFile && this.fileChanged) {
      formData.append('file', this.selectedFile, this.selectedFile.name);
    }

    if (this.selectedFileMapping && this.fileMappingChanged) {
      formData.append('fileMappingPath', this.selectedFileMapping, this.selectedFileMapping.name);
    }

    if (this.isEdit) {
      this.templateFileService.update(this.templateCode, formData).subscribe({
        next: () => {
          this.toastService.showSuccess('Lưu dữ liệu thành công');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Lưu dữ liệu không thành công');
        },
      });
    } else {
      this.templateFileService.create(formData).subscribe({
        next: () => {
          this.toastService.showSuccess('Lưu dữ liệu thành công');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Lưu dữ liệu không thành công');
        },
      });
    }
  }

  saveData(): void {
    this.onSubmit();
  }

  closeModal(ok = false): void {
    this.dialogRef.close(ok);
  }

  getFileIcon(fileName: string): string {
    const extension = fileName.split('.').pop()?.toLowerCase();

    switch (extension) {
      case 'doc':
      case 'docx':
        return 'description';
      case 'xls':
      case 'xlsx':
        return 'table_chart';
      case 'ppt':
      case 'pptx':
        return 'slideshow';
      case 'pdf':
        return 'picture_as_pdf';
      case 'png':
      case 'jpg':
      case 'jpeg':
        return 'image';
      case 'jrxml':
        return 'code';
      default:
        return 'insert_drive_file';
    }
  }

  getFileIconColor(fileName: string): string {
    const extension = fileName.split('.').pop()?.toLowerCase();

    switch (extension) {
      case 'doc':
      case 'docx':
        return '#2b579a'; // Microsoft Word blue
      case 'xls':
      case 'xlsx':
        return '#1d6f42'; // Microsoft Excel green
      case 'ppt':
      case 'pptx':
        return '#d04423'; // Microsoft PowerPoint orange-red
      case 'pdf':
        return '#e53e3e'; // PDF red
      case 'png':
      case 'jpg':
      case 'jpeg':
        return '#4299e1'; // Image blue
      case 'jrxml':
        return '#805ad5'; // Code purple
      default:
        return '#718096'; // Default gray
    }
  }

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
