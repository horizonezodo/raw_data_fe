export interface DialogEditImgData {
  // Kích thước ảnh sau khi cắt
  cropWidth: number;
  cropHeight: number;

  // Kích thước tối đa của ảnh sau khi cắt
  maxCropWidth?: number;
  maxCropHeight?: number;

  // Định dạng ảnh được nhập vào
  allowedFormats?: string[]; // ['image/jpeg', 'image/png', 'image/jpg']

  // Định dạng output
  outputFormat?: "base64" | "blob";

  // Tiêu đề dialog
  title?: string;

  // Kích thước file tối đa (bytes)
  maxFileSize?: number;

  // Kích thước file output tối đa (bytes)
  maxOutputSize?: number;
}

export interface ImageResult {
  data: string | Blob;
  format: "base64" | "blob";
  originalFile: File;
  cropInfo: {
    width: number;
    height: number;
    format: string;
  };
}
