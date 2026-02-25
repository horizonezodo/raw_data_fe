import {
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import { TemplateFile, TemplateFileService } from 'admin/data-access';
import { ReplaySubject } from 'rxjs';

@Component({
  selector: 'lib-tempalte-file-detail',
  templateUrl: './tempalte-file-detail.component.html',
  styleUrls: ['./tempalte-file-detail.component.scss'],
})
export class TempalteFileDetailComponent implements OnInit, OnDestroy {
  data: TemplateFile;
  isView = false;
  isEdit = false;
  formGroup: FormGroup;
  disable = false;
  templateCode = '';
  fileSize = 0;
  selectedFile: File | null = null;
  fileChanged = false;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private fb: FormBuilder,
    private templateFileService: TemplateFileService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialogRef: MatDialogRef<TempalteFileDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public templateFile: DataDialog<TemplateFile>
  ) {
    if (templateFile.action === Action.VIEW) {
      this.isView = true;
    }
    if (templateFile.action === Action.EDIT) {
      this.isEdit = true;
    }
    if (templateFile.data && templateFile.data.templateCode) {
      this.templateCode = templateFile.data.templateCode;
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
      templateCode: [
        '',
        [Validators.required, Validators.pattern(/^[A-Za-z0-9._]+$/)],
      ],
      fileName: ['', [Validators.required]],
      description: [''],
      filePath: [''],
      file: [null, this.isEdit ? [] : [Validators.required]],
    });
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
      next: (res) => {
        if (res.status === 200) {
          this.formGroup.patchValue({
            templateCode: res.data.templateCode,
            fileName: res.data.fileName,
            description: res.data.description,
            filePath: res.data.filePath,
            file: null, // no file object here
          });
          this.fileSize = res.data.fileSize ?? 0;
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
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

    if (input.files && input.files.length === 1) {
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

  onFileDrop(event: DragEvent): void {
    event.preventDefault();

    if (event.dataTransfer && event.dataTransfer.files.length === 1) {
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
      this.toastService.showWarning(
        'Chỉ được kéo thả một tệp tin!',
        'Cảnh báo'
      );
      this.selectedFile = null;
      this.formGroup.get('file')?.reset();
      this.fileSize = 0;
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
        'Cảnh báo'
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
        'Cảnh báo'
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

  downloadFile() {
    if (this.selectedFile) {
      const url = window.URL.createObjectURL(this.selectedFile);
      const a = document.createElement('a');
      a.href = url;
      a.download = this.selectedFile.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      this.toastService.showSuccess('Tải file thành công', 'Thành công');
      return;
    }

    const templateCode = this.templateCode;
    if (!templateCode) {
      this.toastService.showError('Không có mã template để tải', 'Lỗi');
      return;
    }

    this.templateFileService.downloadFile(templateCode).subscribe({
      next: (res) => {
        if (!res || !res.body) {
          this.toastService.showError('Không có dữ liệu file để tải', 'Lỗi');
          return;
        }

        const contentDisposition = res.headers.get('Content-Disposition');
        // let fileName = this.formGroup.get('filePath')?.value;
        let fileName = '';

        if (contentDisposition) {
          const matches = /filename="?([^"]+)"?/.exec(contentDisposition);
          if (matches && matches[1]) {
            fileName = matches[1];
          }
        }

        const blob = new Blob([res.body], {
          type: res.body.type || 'application/octet-stream',
        });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        this.toastService.showSuccess('Tải file thành công', 'Thành công');
      },
      error: (err) => {
        this.toastService.showError('Tải file thất bại', 'Lỗi');
        console.error(err);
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
      this.toastService.showWarning(
        'Vui lòng nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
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
          }),
        ],
        { type: 'application/json' }
      )
    );

    if (this.selectedFile && this.fileChanged) {
      formData.append('file', this.selectedFile, this.selectedFile.name);
    }

    if (this.isEdit) {
      this.templateFileService.update(this.templateCode, formData).subscribe({
        next: () => {
          this.toastService.showSuccess('Lưu dữ liệu thành công');
          this.closeModal(true);
        },
        error: (err) => {
          this.toastService.showError('Lưu dữ liệu không thành công');
          console.error(err);
        },
      });
    } else {
      this.templateFileService.create(formData).subscribe({
        next: () => {
          this.toastService.showSuccess('Lưu dữ liệu thành công');
          this.closeModal(true);
        },
        error: (err) => {
          this.toastService.showError('Lưu dữ liệu không thành công');
          console.error(err);
        },
      });
    }
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  getFileIcon(fileName: string): string {
    const extension = fileName.split('.').pop()?.toLowerCase();

    switch (extension) {
      case 'doc':
      case 'docx':
        return 'fa-file-word text-primary';
      case 'xls':
      case 'xlsx':
        return 'fa-file-excel text-success';
      case 'ppt':
      case 'pptx':
        return 'fa-file-powerpoint text-warning';
      case 'pdf':
        return 'fa-file-pdf text-danger';
      case 'png':
      case 'jpg':
      case 'jpeg':
        return 'fa-file-image text-info';
      case 'jrxml':
        return 'fa-file-code text-purple';
      default:
        return 'fa-file text-secondary';
    }
  }

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
