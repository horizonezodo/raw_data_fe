import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  Injectable,
  ChangeDetectorRef,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import {
  DialogEditImgComponent,
  DialogEditImgData,
  ImageResult,
  ResponseData,
  ToastService,
} from '@epas/core';
import { SettingService } from '@/services/setting.service';
import { MinioUploadResponse, MinioUploadService } from '@/services/minio-upload.service';

@Injectable()
@Component({
  selector: 'app-crop-img',
  imports: [CommonModule, MatIconModule],
  templateUrl: './crop-img.component.html',
  styleUrls: ['./crop-img.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class CropImgComponent {
  @Input() inputId!: string;
  @Input() disabled!: boolean;
  @Input() allowedTypes: string[] = ['jpg', 'jpeg', 'png'];
  @Input() maxOutputSize: number = 30 * 1024;
  @Input() width = 168;
  @Input() height = 60;

  @Input() uploadedUrl: string | null = null;
  @Output() uploadedUrlChange = new EventEmitter<string | null>();

  // New state for cropped file info
  croppedFileName: string | null = null;
  croppedFileSize: number | null = null;
  croppedFileBlob: Blob | null = null;

  // Upload progress state
  isUploading = false;
  uploadProgress = 0;

  private readonly dialog = inject(MatDialog);
  private readonly minioUploadService = inject(MinioUploadService);
  private readonly toastService = inject(ToastService);
  private readonly settingService = inject(SettingService);
  private readonly cdr = inject(ChangeDetectorRef);

  openDialog() {
    const data: DialogEditImgData = {
      title: 'Chọn logo',
      cropWidth: this.width,
      cropHeight: this.height,
      allowedFormats: this.allowedTypes,
      maxOutputSize: 30 * 1024,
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
        this.cdr.detectChanges();
      } else {
        this.resetCroppedFile();
      }
    });
  }

  uploadFile() {
    if (!this.croppedFileBlob || !this.croppedFileName) {
      this.toastService.showError('Không có file để upload', 'Lỗi');
      return;
    }

    this.isUploading = true;
    this.uploadProgress = 0;

    const prefixPath = 'images/' + this.inputId;
    this.minioUploadService
      .uploadToMinioPublic(this.croppedFileBlob, this.croppedFileName, prefixPath)
      .subscribe({
        next: (res: ResponseData<MinioUploadResponse>) => {
          this.uploadProgress = 100;
          if (res?.data?.url) {
            this.uploadedUrl = res.data.url;
            this.uploadedUrlChange.emit(this.uploadedUrl);
            this.toastService.showSuccess('Cập nhật ảnh thành công', 'Thành công');
            this.resetCroppedFile();
          } else {
            this.toastService.showError('Upload ảnh thất bại', 'Lỗi');
          }
        },
        error: (error) => {
          this.toastService.showError('Upload ảnh thất bại', 'Lỗi');
        },
        complete: () => {
          this.isUploading = false;
          this.uploadProgress = 0;
          this.cdr.detectChanges();
        },
      });

    // Simulate progress for better UX
    const progressInterval = setInterval(() => {
      if (this.uploadProgress < 90) {
        this.uploadProgress += Math.random() * 10;
        this.cdr.detectChanges();
      }
    }, 200);

    // Clear interval when upload completes
    setTimeout(() => {
      clearInterval(progressInterval);
    }, 5000);
  }

  deleteImage() {
    if (!this.uploadedUrl) {
      this.toastService.showError('Không có ảnh để xóa', 'Lỗi!');
      return;
    }

    this.settingService.deleteSetting(this.inputId).subscribe({
      next: () => {
        this.settingService.reset();
        this.toastService.showSuccess('Xóa thành công', 'Thành công!');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại', 'Lỗi!');
      },
    });
    this.uploadedUrl = null;
    this.uploadedUrlChange.emit(this.uploadedUrl);
  }

  resetCroppedFile() {
    this.croppedFileName = null;
    this.croppedFileSize = null;
    this.croppedFileBlob = null;
  }

  get croppedFileSizeText(): string {
    if (!this.croppedFileSize) return '';
    if (this.croppedFileSize >= 1024 * 1024) {
      return (this.croppedFileSize / 1024 / 1024).toFixed(2) + ' MB';
    }
    return Math.round(this.croppedFileSize / 1024) + ' KB';
  }
}
