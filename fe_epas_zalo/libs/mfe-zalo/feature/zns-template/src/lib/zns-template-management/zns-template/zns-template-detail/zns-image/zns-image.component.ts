import {Component, Inject} from '@angular/core';
import {Dimensions, ImageCroppedEvent, ImageTransform} from "mfe-zalo/data-access";
import {DomSanitizer} from "@angular/platform-browser";
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";

@Component({
  selector: 'lib-zns-image',
  templateUrl: './zns-image.component.html',
  styleUrls: ['./zns-image.component.scss'],
})
export class ZnsImageComponent {

  showCropper = false;
  loading = false;
  croppedImage: any ;
  scale: number = 0.7;
  imageChangedEvent: Event | null = null;
  imageURL?: string;
  hidden = false;
  disabled = false;
  alignImage = 'center' as const;
  roundCropper = false;
  backgroundColor = 'grey';
  allowMoveImage = false;
  canvasRotation = 0;
  aspectRatio = 16 / 9;
  containWithinAspectRatio = false;
  maintainAspectRatio = false;
  cropperStaticWidth = 400;
  cropperStaticHeight = 96;
  cropperMinWidth = 600;
  cropperMinHeight = 200;
  cropperMaxWidth = 4000;
  cropperMaxHeight = 6000;


  resetCropOnAspectRatioChange = true;
  cropper?: any;
  transform: ImageTransform = {
    translateUnit: 'px',
    scale: 0.8,
    rotate: 0,
    flipH: false,
    flipV: false,
    translateH: 0,
    translateV: 0
  };

  timeout: any;
  fileName = '';
  fileType = ''
  eventList = {};

  constructor(
      private sanitizer: DomSanitizer,
      public dialogRef: MatDialogRef<ZnsImageComponent>,
      @Inject(MAT_DIALOG_DATA) public event: any
  ) {
    if (event) {
      this.fileChangeEvent(event)
    }

  }

  fileChangeEvent(event: any): void {

    const file: File = event.target.files[0];
    if (file) {
      this.fileName = file.name;
      this.fileType = file.type;
    } else {
      console.warn('Không có file nào được chọn');

    }

    this.loading = true;
    this.imageChangedEvent = event;
    console.log(this.dialogRef)

  }

  imageCropped(event: ImageCroppedEvent) {
    this.croppedImage = this.sanitizer.bypassSecurityTrustUrl(event.objectUrl || event.base64 || '');
    console.log('Kích thước ảnh đã cắt:', event.width, event.height);
    console.log('CROPPED', event);


  }

  imageLoaded(event: any) {
    this.showCropper = true;
    console.log('Image loaded');


  }

  cropperReady(sourceImageDimensions: Dimensions) {
    console.log('Cropper ready', sourceImageDimensions);
    this.loading = false;
  }

  loadImageFailed() {
    console.error('Load image failed');
  }

  transformChange(transform: ImageTransform) {
    console.log('transform changed', transform);
  }

  saveCroppedImage() {
    if (!this.croppedImage) {
      console.error('Không có ảnh để lưu!');
      return;
    }

    fetch(this.croppedImage.changingThisBreaksApplicationSecurity)
        .then(res => res.blob())
        .then(blob => {
          this.dialogRef.close({ blob });
        })
        .catch(error => console.error('Lỗi khi lấy ảnh:', error));
  }




  zoomOut() {
    this.scale = Math.max(0.3, this.scale - 0.1);
    this.transform = {
      ...this.transform,
      scale: this.scale
    };
  }

  zoomIn() {
    this.scale = Math.min(3, this.scale + 0.1);
    this.transform = {
      ...this.transform,
      scale: this.scale
    };
  }

  updateZoom() {
    this.transform = {
      ...this.transform,
      scale: this.scale
    };
  }

  closeModal() {
    this.dialogRef.close();
  }


}
