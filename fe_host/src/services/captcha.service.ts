import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { HttpClientService, HttpOptions, ResponseData } from '@epas/core';
import { PATH, URL_COMMON } from '../constants';

export interface CaptchaResponseDto {
  image: string; // base64 image
  token: string;
}

@Injectable({
  providedIn: 'root',
})
export class CaptchaService {
  httpClient = inject(HttpClientService);
  /**
   * Lấy ảnh captcha từ backend, trả về dạng blob (image/png)
   */
  getCaptchaImage(): Observable<CaptchaResponseDto> {
    const options: HttpOptions = {
      url: URL_COMMON,
      path: PATH.CAPTCHA.IMAGE,
      withCredentials: true,
    };
    return this.httpClient.get(options);
  }

  /**
   * Gửi mã captcha người dùng nhập lên backend để xác thực
   * @param code Mã captcha người dùng nhập
   * @param token Token đi kèm với ảnh captcha
   */
  verifyCaptcha(code: string, token: string) {
    const options: HttpOptions = {
      url: URL_COMMON,
      path: PATH.CAPTCHA.VERIFY,
      params: { code, token },
      withCredentials: true,
    };
    return this.httpClient.get<ResponseData<boolean>>(options);
  }
}
