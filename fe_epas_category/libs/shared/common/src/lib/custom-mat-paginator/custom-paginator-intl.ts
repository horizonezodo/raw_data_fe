import { MatPaginatorIntl } from '@angular/material/paginator';

export function CustomPaginator(): MatPaginatorIntl {
  const customIntl = new MatPaginatorIntl();

  customIntl.itemsPerPageLabel = 'Số dòng/trang:';

  customIntl.getRangeLabel = (page: number, pageSize: number, length: number): string => {
    if (length === 0 || pageSize === 0) {
      return `0 trong ${length}`;
    }

    // Khi pageSize = -1 thì hiển thị tất cả
    if (pageSize === -1) {
      return `1 – ${length} trong ${length}`;
    }

    const startIndex = page * pageSize;
    const endIndex = Math.min(startIndex + pageSize, length);

    return `${startIndex + 1} – ${endIndex} trong ${length}`;
  };

  return customIntl;
}
