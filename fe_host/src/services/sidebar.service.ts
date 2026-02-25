import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SidebarService {
  private readonly isOpen$ = new BehaviorSubject<boolean>(true);

  getIsOpen(): Observable<boolean> {
    return this.isOpen$.asObservable();
  }

  toggle(): void {
    this.isOpen$.next(!this.isOpen$.value);
  }

  open(): void {
    this.isOpen$.next(true);
  }

  close(): void {
    this.isOpen$.next(false);
  }
}

