import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { UserProfile } from '../models';
import { LocalStorageEnum } from '../enums';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly authService = inject(AuthService);

  // BehaviorSubject để có thể subscribe và lấy giá trị hiện tại
  private readonly userProfileSubject = new BehaviorSubject<UserProfile | null>(this.getCachedUserProfile());

  // Observable để các component có thể subscribe
  userProfile$ = this.userProfileSubject.asObservable();

  /**
   * Lấy thông tin user hiện tại từ cache hoặc API
   * Nếu đã có trong cache và chưa hết hạn thì trả về cache
   * Nếu chưa có hoặc hết hạn thì gọi API và cache lại
   */
  getCurrentUser(forceRefresh = false): Observable<UserProfile | null> {
    // Kiểm tra localStorage trước khi trả về cache từ memory
    // Nếu localStorage bị xóa thì clear cache trong memory
    const cachedInStorage = localStorage.getItem(LocalStorageEnum.UserProfile);
    if (!cachedInStorage && this.userProfileSubject.value) {
      this.clearUserProfile();
    }

    // Nếu đã có trong memory và không force refresh, trả về ngay
    const currentProfile = this.userProfileSubject.value;
    if (currentProfile && !forceRefresh) {
      return of(currentProfile);
    }

    // Nếu chưa có token, trả về null
    if (!this.authService.hasValidToken()) {
      this.clearUserProfile();
      return of(null);
    }

    // Gọi API để lấy thông tin user
    return this.authService.getUserInfo().pipe(
      tap((profile: UserProfile) => {
        this.cacheUserProfile(profile);
        this.userProfileSubject.next(profile);
      }),
      catchError(() => {
        this.clearUserProfile();
        return of(null);
      }),
    );
  }

  /**
   * Lấy thông tin user hiện tại một cách đồng bộ (sync)
   * Trả về giá trị từ cache nếu có, nếu không trả về null
   * Để có dữ liệu mới nhất, nên dùng getCurrentUser() hoặc subscribe vào userProfile$
   */
  getCurrentUserSync(): UserProfile | null {
    // Kiểm tra localStorage trước khi trả về cache từ memory
    // Nếu localStorage bị xóa thì clear cache trong memory
    const cachedInStorage = localStorage.getItem(LocalStorageEnum.UserProfile);
    if (!cachedInStorage && this.userProfileSubject.value) {
      this.clearUserProfile();
      return null;
    }
    return this.userProfileSubject.value;
  }

  /**
   * Subscribe vào userProfile$ để nhận thông báo khi user profile thay đổi
   */
  onUserProfileChange(): Observable<UserProfile | null> {
    return this.userProfile$;
  }

  /**
   * Refresh user profile từ API
   */
  refreshUserProfile(): Observable<UserProfile | null> {
    return this.getCurrentUser(true);
  }

  /**
   * Clear user profile khi logout
   */
  clearUserProfile(): void {
    localStorage.removeItem(LocalStorageEnum.UserProfile);
    this.userProfileSubject.next(null);
  }

  /**
   * Cache user profile vào localStorage
   */
  private cacheUserProfile(profile: UserProfile): void {
    const cacheData = {
      profile,
      timestamp: Date.now(),
    };
    localStorage.setItem(LocalStorageEnum.UserProfile, JSON.stringify(cacheData));
  }

  /**
   * Lấy user profile từ cache (localStorage)
   */
  private getCachedUserProfile(): UserProfile | null {
    try {
      const cached = localStorage.getItem(LocalStorageEnum.UserProfile);
      if (!cached) return null;

      const cacheData = JSON.parse(cached);
      const profile = cacheData.profile as UserProfile;

      // Cache có hiệu lực trong 1 giờ (3600000 ms)
      const CACHE_DURATION = 3600000;
      const now = Date.now();

      if (cacheData.timestamp && now - cacheData.timestamp < CACHE_DURATION) {
        return profile;
      }

      // Cache đã hết hạn, xóa đi
      localStorage.removeItem(LocalStorageEnum.UserProfile);
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Kiểm tra user có đang login không
   */
  isLoggedIn(): boolean {
    return this.authService.hasValidToken() && !!this.getCurrentUserSync();
  }

  /**
   * Lấy username của user hiện tại
   */
  getUsername(): string | null {
    const user = this.getCurrentUserSync();
    return user?.preferred_username || user?.name || null;
  }

  /**
   * Lấy full name của user hiện tại
   */
  getFullName(): string | null {
    const user = this.getCurrentUserSync();
    if (!user) return null;

    if (user.name) return user.name;
    if (user.given_name && user.family_name) {
      return `${user.given_name} ${user.family_name}`;
    }
    if (user.given_name) return user.given_name;
    if (user.family_name) return user.family_name;

    return user.preferred_username || null;
  }

  /**
   * Lấy email của user hiện tại
   */
  getEmail(): string | null {
    const user = this.getCurrentUserSync();
    return user?.email || null;
  }
}
