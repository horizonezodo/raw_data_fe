/**
 * Map task activity status codes to Vietnamese for display in "Lưu vết tác vụ".
 * Used only in product-process (fe_loan); fe_lib_core is not modified.
 */

const COMMENT_STATUS_VI: Record<string, string> = {
  COMPLETE: 'Hoàn thành',
  REJECT: 'Từ chối',
  CANCEL: 'Hủy',
};

const TRACKING_STATUS_VI: Record<string, string> = {
  UNASSIGNED: 'Chờ thực hiện',
  COMPLETE: 'Hoàn thành',
  ACTIVE: 'Đang thực hiện',
};

/** Map comment status to Vietnamese for display in comments list */
export function mapTaskCommentsStatusToVi(comments: any[] | undefined): any[] {
  if (!comments?.length) return comments ?? [];
  return comments.map((c) => ({
    ...c,
    status: COMMENT_STATUS_VI[c?.status] ?? c?.status ?? '',
  }));
}

/** Map tracking status to Vietnamese for display in tracking list */
export function mapTaskTrackingsStatusToVi(trackings: any[] | undefined): any[] {
  if (!trackings?.length) return trackings ?? [];
  return trackings.map((t) => ({
    ...t,
    status: TRACKING_STATUS_VI[t?.status] ?? t?.status ?? '',
  }));
}
