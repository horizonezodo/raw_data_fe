import { PATH } from '@/constants/path.constant';
import { URL_COMMON } from '@/constants/url.constant';
import { inject, Injectable } from '@angular/core';
import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { map } from 'rxjs';

export interface MinioUploadResponse {
  url: string;
  fileName: string;
  originalFileName: string;
  path: string;
  bucket: string;
  isPublic: boolean;
  fileSize: number;
  contentType: string;
  uploadTime: string;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class MinioUploadService {
  private readonly httpClient = inject(HttpClientService);
  uploadToMinioPublic(file: Blob, fileName: string, prefixPath: string, isPublic = false) {
    const formData = new FormData();
    formData.append('file', file, fileName);
    formData.append('prefixPath', prefixPath);
    formData.append('isPublic', isPublic.toString());

    const options: HttpOptions = {
      path: PATH.MINIO.UPLOAD,
      url: URL_COMMON,
      body: formData,
    };

    return this.httpClient.post<ResponseData<MinioUploadResponse>>(options).pipe(
      map((res: ResponseData<MinioUploadResponse>) => {
        return res;
      }),
    );
  }
}
