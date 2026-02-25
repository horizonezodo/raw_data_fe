import { Injectable } from '@angular/core';

@Injectable()
export class SheetProcessStateService {
  private getDataFn?: () => any;
  private setDataFn?: (data: any) => void;
  private data: any = null;

  register(handlers: { getData: () => any; setData: (data: any) => void }) {
    this.getDataFn = handlers.getData;
    this.setDataFn = handlers.setData;

    if (this.data && this.setDataFn) {
      this.setDataFn(this.data);
    }
  }

  getFormData() {
    if (this.getDataFn) {
      this.data = this.getDataFn();
    }
    return this.data;
  }

  setData(data: any) {
    this.data = data;
    this.setDataFn?.(data);
  }

  unregister() {
    this.getDataFn = undefined;
    this.setDataFn = undefined;
  }
}
