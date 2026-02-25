
import { Injectable } from '@angular/core';
import { ProcessFileDto } from '@epas/core';

@Injectable({ providedIn: 'root' })
export class TabManagerService {

  private componentInstance: any = null;


  registerComponent(instance: any): void {
    this.componentInstance = instance;

  }

  unregisterComponent(): void {
    this.componentInstance = null;

  }


  requestSave(files: ProcessFileDto[]): boolean {

    if (this.componentInstance && typeof this.componentInstance.onSave === 'function') {
      return this.componentInstance.onSave(files);
    }
    return false;
  }


  isComponentAvailable(): boolean {
    return !!this.componentInstance && typeof this.componentInstance.onSave === 'function';
  }
}
