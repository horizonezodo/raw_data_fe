import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class InterestProcessAuditTableService {
  private originalData: any;

  setOriginal(data: any): void {
    this.originalData = structuredClone(data);
  }

  getOriginalValue(path: string): any {
    return path
      .split('.')
      .reduce((obj, key) => obj?.[key], this.originalData);
  }
}
