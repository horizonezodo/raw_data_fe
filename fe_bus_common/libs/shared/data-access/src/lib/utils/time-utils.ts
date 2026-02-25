/**
 * So sánh hai thời gian dưới dạng chuỗi theo định dạng "HH:MM:SS".
 *
 * @param startTime - Thời gian bắt đầu dưới dạng chuỗi (HH:MM:SS).
 * @param endTime - Thời gian kết thúc dưới dạng chuỗi (HH:MM:SS).
 * @returns {boolean} - Trả về `true` nếu thời gian kết thúc lớn hơn thời gian bắt đầu,
 *                      ngược lại trả về `false`. Nếu định dạng không hợp lệ, trả về `true`.
 */
export function compareTimes(startTime: string, endTime: string): boolean {
  if (
    !startTime ||
    !endTime ||
    !/^\d{2}:\d{2}:\d{2}$/.test(startTime) ||
    !/^\d{2}:\d{2}:\d{2}$/.test(endTime)
  ) {
    return true;
  }

  const start = startTime.split(':').map(Number);
  const end = endTime.split(':').map(Number);
  const startSeconds = start[0] * 3600 + start[1] * 60 + start[2];
  const endSeconds = end[0] * 3600 + end[1] * 60 + end[2];

  return endSeconds > startSeconds;
}

/**
 * Định dạng thời gian thành HH:mm:ss
 * @param time Thời gian cần định dạng
 * @returns Chuỗi thời gian HH:mm:ss
 */
export function formatTime(time: string): string {
  if (!time || !/^\d{2}:\d{2}:\d{2}$/.test(time)) {
    return '00:00:00';
  }
  return time;
}

/**
 * Chuyển thời gian HH:mm:ss thành giây
 * @param time Thời gian HH:mm:ss
 * @returns Số giây
 */
export function timeToSeconds(time: string): number {
  if (!time || !/^\d{2}:\d{2}:\d{2}$/.test(time)) {
    return 0;
  }
  const [hours, minutes, seconds] = time.split(':').map(Number);
  return hours * 3600 + minutes * 60 + seconds;
}