import { of } from "rxjs";
import { LocalStorageEnum } from "../enums/local-storage.enum";
import { UserProfile } from "../interfaces/user-profile.interface";

/**
 * Lưu dữ liệu vào localStorage với TTL (thời gian hết hạn).
 * @param key - Khóa (key) của dữ liệu cần lưu.
 * @param value - Giá trị (value) cần lưu, có thể là bất kỳ loại dữ liệu nào.
 * @param ttl - Thời gian hết hạn (TTL) tính bằng mili-giây.
 */
export function setLocaltWithTTL<T>(key: string, value: T, ttl: number): void {
  const now = Date.now(); // Lấy thời điểm hiện tại (ms)
  const item = {
    value: value, // Giá trị cần lưu
    expiry: now + ttl, // Thời gian hết hạn
  };
  localStorage.setItem(key, JSON.stringify(item)); // Lưu vào localStorage
}

/**
 * Lấy dữ liệu từ localStorage với kiểm tra TTL.
 * @param key - Khóa (key) của dữ liệu cần lấy.
 * @returns - Giá trị đã lưu nếu còn hiệu lực, hoặc `null` nếu đã hết hạn hoặc không tồn tại.
 */
export function getLocalWithTTL<T>(key: string): T | null {
  const itemStr = localStorage.getItem(key); // Lấy dữ liệu từ localStorage
  if (!itemStr) return null; // Không có dữ liệu thì trả về null

  const item = JSON.parse(itemStr); // Parse dữ liệu JSON
  const now = Date.now();

  if (now > item.expiry) {
    // Dữ liệu đã hết hạn, xóa khỏi localStorage
    localStorage.removeItem(key);
    return null;
  }

  return item.value; // Dữ liệu còn hiệu lực
}

/**
 * Lấy Tenant ID từ localStorage hoặc trả về giá trị mặc định.
 * @param defaultValue - Giá trị mặc định nếu không tìm thấy trong localStorage
 * @returns - Tenant ID từ localStorage hoặc giá trị mặc định
 */
export function getTenantId(): string | null {
  return localStorage.getItem(LocalStorageEnum.TenantId);
}

export function getCurrentInfo() {
  const token = this.getAccessToken();
  if (!token) {
    return of(null as any);
  }

  // Decode JWT token
  const payload = this.decodeJwtToken(token);
  if (!payload) {
    return of(null as any);
  }

  // Map token payload to UserProfile
  const userProfile: UserProfile = {
    preferred_username: payload.preferred_username || "",
    given_name: payload.given_name || "",
    family_name: payload.family_name,
    name: payload.name,
    email: payload.email,
    email_verified: payload.email_verified,
  };

  return of(userProfile);
}

export function decodeJwtToken(token: string): any {
  try {
    const payload = token
      .split(".")[1]
      .replaceAll("-", "+")
      .replaceAll("_", "/");

    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
      bytes[i] = <number>binary.codePointAt(i);
    }

    const decoded = new TextDecoder("utf-8").decode(bytes);
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}
