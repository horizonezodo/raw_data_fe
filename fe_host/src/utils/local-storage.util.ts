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
