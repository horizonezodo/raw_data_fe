import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class RequestMapperService {
  public inputTableData = signal<any[]>([]);

  setRows(rows: any[]) {
    this.inputTableData.set(rows);
  }
}
