// Lưu ý: cách dùng phải imports: [TransformImagePipe, AsyncPipe], // Phải có AsyncPipe để xử lý Observable

import { Pipe, PipeTransform, inject } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { getTenantId } from '../utils/local-storage.util';

@Pipe({
  name: 'transformImage',
  standalone: true,
})
export class TransformImagePipe implements PipeTransform {
  private readonly http = inject(HttpClient);
  private readonly sanitizer = inject(DomSanitizer);
  
  // Cache để tránh việc tải lại cùng một ảnh nhiều lần
  private static readonly cache = new Map<string, SafeUrl>();

  /**
   * @param url Đường dẫn ảnh cần transform
   * @param headers Các header bổ sung (ví dụ: { 'Authorization': '...' })
   * @param fallbackUrl Ảnh mặc định nếu tải lỗi
   */
  transform(
    url: string | null,
    headers: { [key: string]: string } = {},
    fallbackUrl: string = 'assets/images/default.png'
  ): Observable<SafeUrl> {

    if (!url) return of(fallbackUrl);

    // Tự động thêm X-Tenant-Id header nếu chưa có
    const tenantId = getTenantId();
    const finalHeaders = {
      ...(tenantId ? { 'X-Tenant-Id': tenantId } : {}),
      ...headers, // Headers từ tham số sẽ override nếu cần
    };

    // Tạo cache key kết hợp từ URL và Header để đảm bảo tính duy nhất
    const cacheKey = `${url}_${JSON.stringify(finalHeaders)}`;
    const cachedValue = TransformImagePipe.cache.get(cacheKey);
    if (cachedValue) {
      return of(cachedValue);
    }

    const httpOptions = {
      headers: new HttpHeaders(finalHeaders),
      responseType: 'blob' as 'json' // Ép kiểu để HttpClient hiểu trả về Blob
    };

    return this.http.get(url, httpOptions).pipe(
      map((blob: any) => {
        const objectURL = URL.createObjectURL(blob as Blob);
        const safeUrl = this.sanitizer.bypassSecurityTrustUrl(objectURL);

        // Lưu vào bộ nhớ cache
        TransformImagePipe.cache.set(cacheKey, safeUrl);
        return safeUrl;
      }),
      catchError(() => of(fallbackUrl))
    );
  }
}