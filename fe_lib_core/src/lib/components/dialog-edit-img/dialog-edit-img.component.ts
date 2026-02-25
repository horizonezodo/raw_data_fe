import { Component, inject, OnInit } from "@angular/core";
import { SafeResourceUrl, DomSanitizer } from "@angular/platform-browser";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import {
  ImageCroppedEvent,
  ImageCropperComponent,
  ImageTransform,
  LoadedImage,
} from "ngx-image-cropper";
import { CommonModule } from "@angular/common";
import { MatIconModule } from "@angular/material/icon";

import { ToastService } from "../../services/toast.service";
import {
  DialogEditImgData,
  ImageResult,
} from "../../interfaces/dialog-edit-img.interface";
import { BtnComponent } from "../btn/btn.component";

@Component({
  selector: "lib-dialog-edit-img",
  imports: [CommonModule, BtnComponent, MatIconModule, ImageCropperComponent],
  templateUrl: "./dialog-edit-img.component.html",
  styleUrl: "./dialog-edit-img.component.scss",
})
export class DialogEditImgComponent implements OnInit {
  // Config từ input
  title = "Chỉnh sửa hình ảnh";
  cropWidth = 500;
  cropHeight = 300;
  maxCropWidth = 2000;
  maxCropHeight = 2000;
  allowedFormats: string[] = ["jpeg", "png", "jpg"];
  outputFormat: "base64" | "blob" = "base64";
  maxFileSize: number = 10 * 1024 * 1024; // 10MB
  maxOutputSize: number = 5 * 1024 * 1024; // 5MB

  // State
  imageChangedEvent: any = null;
  croppedImage: SafeResourceUrl | null = null;
  croppedImageBase64 = "";
  croppedImageBlob: Blob | null = null;
  currentOutputSize = 0;
  fileLoaded: File | null = null;
  isImageLoaded = false;
  isProcessing = false;

  // Transform controls
  scale = 1;
  rotation = 0;
  transform: ImageTransform = {};

  private readonly dialogRef = inject(MatDialogRef<DialogEditImgComponent>);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly toastService = inject(ToastService);
  private readonly data = inject<DialogEditImgData>(MAT_DIALOG_DATA);

  ngOnInit(): void {
    this.initializeFromData();
  }

  private initializeFromData() {
    if (this.data?.title) {
      this.title = this.data.title;
    }
    if (this.data?.cropWidth) {
      this.cropWidth = this.data.cropWidth;
    }
    if (this.data?.cropHeight) {
      this.cropHeight = this.data.cropHeight;
    }
    if (this.data?.maxCropWidth) {
      this.maxCropWidth = this.data.maxCropWidth;
    }
    if (this.data?.maxCropHeight) {
      this.maxCropHeight = this.data.maxCropHeight;
    }
    if (this.data?.allowedFormats) {
      this.allowedFormats = this.data.allowedFormats;
    }
    if (this.data?.outputFormat) {
      this.outputFormat = this.data.outputFormat;
    }
    if (this.data?.maxFileSize) {
      this.maxFileSize = this.data.maxFileSize;
    }
    if (this.data?.maxOutputSize) {
      this.maxOutputSize = this.data.maxOutputSize;
    }
  }

  // File handling
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) {
      return;
    }

    // Clear previous state but don't reset completely
    this.imageChangedEvent = null;
    this.croppedImage = null;
    this.croppedImageBase64 = "";
    this.croppedImageBlob = null;
    this.isImageLoaded = false;

    this.validateAndLoadFile(file, event);

    // Reset input value to allow selecting the same file again
    event.target.value = "";
  }

  // Alternative method using direct file input
  onFileSelectedDirect(file: File) {
    // Clear previous state but don't reset completely
    this.imageChangedEvent = null;
    this.croppedImage = null;
    this.croppedImageBase64 = "";
    this.croppedImageBlob = null;
    this.isImageLoaded = false;

    this.validateAndLoadFile(file, null);
  }

  private validateAndLoadFile(file: File, event: any) {
    this.isProcessing = true;

    // Validate file size
    if (file.size > this.maxFileSize) {
      this.toastService.showWarning(
        `File quá lớn. Tối đa ${this.maxFileSizeText}`,
        "Cảnh báo!"
      );
      this.isProcessing = false;
      return;
    }

    // Validate file type
    const fileExtension = file.name.split(".").pop()?.toLowerCase();
    if (!fileExtension || !this.allowedFormats.includes(fileExtension)) {
      this.toastService.showWarning(
        `Định dạng không được hỗ trợ. Chỉ chấp nhận: ${this.allowedFormats
          .join(", ")
          .toUpperCase()}`,
        "Cảnh báo!"
      );
      this.isProcessing = false;
      return;
    }

    // Load file
    this.fileLoaded = file;

    // Always create a new event for ngx-image-cropper to avoid Zone.js issues
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);

    // Create a new event with the file to avoid Zone.js issues
    const newEvent = {
      target: {
        files: dataTransfer.files,
      },
    };

    // Set event after a small delay to ensure component is ready
    setTimeout(() => {
      this.imageChangedEvent = newEvent;
    }, 100);

    // Set a timeout to reset processing if image doesn't load
    setTimeout(() => {
      if (this.isProcessing && !this.isImageLoaded) {
        this.isProcessing = false;
        this.isImageLoaded = false;
        this.toastService.showError(
          "Không thể tải ảnh. Vui lòng thử file khác.",
          "Lỗi!"
        );
        this.imageChangedEvent = null;
      }
    }, 10000); // 10 seconds timeout
  }

  // Image cropper events
  imageCropped(event: ImageCroppedEvent) {
    if (event.blob) {
      this.croppedImageBlob = event.blob;
      this.currentOutputSize = event.blob.size;

      // Convert to base64 if needed
      if (this.outputFormat === "base64") {
        this.convertBlobToBase64(event.blob);
      }
    }

    if (event.base64) {
      this.croppedImageBase64 = event.base64;
    }

    // Create safe URL for preview
    if (event.objectUrl) {
      this.croppedImage = this.sanitizer.bypassSecurityTrustUrl(
        event.objectUrl
      );
    }
  }

  imageLoaded(image: LoadedImage) {
    this.isImageLoaded = true;
    this.isProcessing = false;
  }

  loadImageFailed() {
    this.toastService.showError(
      "Không thể tải ảnh. Vui lòng thử file khác.",
      "Lỗi!"
    );
    this.isProcessing = false;
    this.isImageLoaded = false;
    this.imageChangedEvent = null;
  }

  cropperReady() {
    // Cropper is ready
  }

  // Transform controls
  zoomIn() {
    this.scale = Math.min(3, this.scale + 0.1);
    this.updateTransform();
  }

  zoomOut() {
    this.scale = Math.max(0.1, this.scale - 0.1);
    this.updateTransform();
  }

  rotateLeft() {
    this.rotation -= 90;
    this.updateTransform();
  }

  rotateRight() {
    this.rotation += 90;
    this.updateTransform();
  }

  resetTransform() {
    this.scale = 1;
    this.rotation = 0;
    this.updateTransform();
  }

  private updateTransform() {
    this.transform = {
      scale: this.scale,
      rotate: this.rotation,
    };
  }

  // Convert blob to base64
  private convertBlobToBase64(blob: Blob) {
    const reader = new FileReader();
    reader.onload = (e) => {
      this.croppedImageBase64 = e.target?.result as string;
    };
    reader.readAsDataURL(blob);
  }

  // Save and close
  onSave() {
    if (!this.fileLoaded || !this.isImageLoaded) {
      return;
    }
    // Check output size
    if (this.currentOutputSize > this.maxOutputSize) {
      this.toastService.showWarning(
        `Ảnh sau khi cắt quá lớn. Hiện tại: ${this.currentOutputSizeText}, Tối đa: ${this.maxOutputSizeText}`,
        "Cảnh báo!"
      );
      return;
    }
    if (this.outputFormat === "base64" && !this.croppedImageBase64) {
      if (this.croppedImageBlob) {
        this.convertBlobToBase64(this.croppedImageBlob);
        // Wait for conversion
        setTimeout(() => {
          this.saveResult();
        }, 100);
        return;
      }
      this.toastService.showError("Không thể tạo ảnh base64", "Lỗi!");
      return;
    }
    if (this.outputFormat === "blob" && !this.croppedImageBlob) {
      this.toastService.showError("Không thể tạo ảnh blob", "Lỗi!");
      return;
    }
    this.saveResult();
  }

  private saveResult() {
    if (!this.fileLoaded) {
      return;
    }
    let data: string | Blob;
    if (this.outputFormat === "base64") {
      if (!this.croppedImageBase64) {
        return;
      }
      data = this.croppedImageBase64;
    } else {
      if (!this.croppedImageBlob) {
        return;
      }
      data = this.croppedImageBlob;
    }
    const result: ImageResult = {
      data,
      format: this.outputFormat,
      originalFile: this.fileLoaded,
      cropInfo: {
        width: this.cropWidth,
        height: this.cropHeight,
        format: this.fileLoaded.type,
      },
    };
    this.dialogRef.close(result);
  }

  onCancel() {
    this.dialogRef.close(null);
  }

  // Reset state
  private resetState() {
    this.imageChangedEvent = null;
    this.croppedImage = null;
    this.croppedImageBase64 = "";
    this.croppedImageBlob = null;
    this.currentOutputSize = 0;
    this.isImageLoaded = false;
    this.isProcessing = false;
    this.scale = 1;
    this.rotation = 0;
    this.transform = {};
  }

  // Getters
  get aspectRatio(): number {
    return this.cropWidth / this.cropHeight;
  }

  get canSave(): boolean {
    return (
      this.isImageLoaded &&
      (this.outputFormat === "base64"
        ? !!this.croppedImageBase64
        : !!this.croppedImageBlob)
    );
  }

  get allowedFormatsText(): string {
    return this.allowedFormats.map((format) => format.toUpperCase()).join(", ");
  }

  get allowedMimeTypes(): string {
    return this.allowedFormats.map((format) => "image/" + format).join(",");
  }

  get maxFileSizeText(): string {
    return this.maxFileSize >= 1024 * 1024
      ? `${this.maxFileSize / (1024 * 1024)}MB`
      : `${this.maxFileSize / 1024}KB`;
  }

  get maxOutputSizeText(): string {
    return this.maxOutputSize >= 1024 * 1024
      ? `${this.maxOutputSize / (1024 * 1024)}MB`
      : `${this.maxOutputSize / 1024}KB`;
  }

  get currentOutputSizeText(): string {
    if (this.currentOutputSize === 0) return "0KB";
    return this.currentOutputSize >= 1024 * 1024
      ? `${(this.currentOutputSize / (1024 * 1024)).toFixed(1)}MB`
      : `${(this.currentOutputSize / 1024).toFixed(0)}KB`;
  }
}
