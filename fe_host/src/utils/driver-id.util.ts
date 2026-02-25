// driver-id.util.ts
// -------------------------------------------------------------------
// Sinh và lưu "driverId" – đại diện cho 1 browser (1 trình duyệt).
// - Lưu ở localStorage → cùng 1 browser / nhiều tab = cùng driverId
// - Khác browser / khác máy → driverId khác nhau
// -------------------------------------------------------------------

const DRIVER_ID_KEY = 'naas_driver_id';

export function getOrCreateDriverId(): string {
  let id = localStorage.getItem(DRIVER_ID_KEY);

  if (!id) {
    // Nếu browser support có thể dùng crypto.randomUUID()
    if ('crypto' in globalThis && 'randomUUID' in crypto) {
      id = crypto.randomUUID();
    } else {
      // fallback đơn giản
      id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }
    localStorage.setItem(DRIVER_ID_KEY, id);
  }

  return id;
}
