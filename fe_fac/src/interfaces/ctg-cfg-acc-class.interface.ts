import { ColumnsTbfeConfig } from '@epas/core';
import { Observable } from 'rxjs';

export interface CtgCfgAccClass {
  id: number;
  accClassCode: string;
  accClassName: string;
  accClassType: string;
  accSideType: string;
  accNature: string;
  description: string;
}

export interface PageableService<T> {
  searchAll(params?: any): Observable<{
    data: {
      content: T[];
      totalElements: number;
    };
  }>;
}

export interface SelectTableDialogData<T> {
  title: string;
  columns: ColumnsTbfeConfig[];
  service: PageableService<T>;
}
