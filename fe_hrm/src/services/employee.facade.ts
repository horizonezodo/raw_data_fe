import { Injectable, signal } from '@angular/core';
import { Observable, take } from 'rxjs';

import {
  AuthorizedInfoTab,
  FamilyInfoTab,
  GeneralInfoTab,
  GeneralInfoTabState,
} from '@/interfaces/employee-tabs.interface';

@Injectable({
  providedIn: 'root',
})
export class EmployeeFacade {
  private readonly generalInfoTabSignal = signal<GeneralInfoTab | null>(null);
  private readonly generalInfoTabStateSignal = signal<GeneralInfoTabState | null>(null);
  private readonly familyInfoTabSignal = signal<FamilyInfoTab | null>(null);
  private readonly authorizedInfoTabSignal = signal<AuthorizedInfoTab | null>(null);

  get generalInfoTab() {
    return this.generalInfoTabSignal.asReadonly();
  }

  get generalInfoTabState() {
    return this.generalInfoTabStateSignal.asReadonly();
  }

  get familyInfoTab() {
    return this.familyInfoTabSignal.asReadonly();
  }

  get authorizedInfoTab() {
    return this.authorizedInfoTabSignal.asReadonly();
  }

  setGeneralInfoTab(data: GeneralInfoTab): void {
    this.generalInfoTabSignal.set(data);
  }

  setGeneralInfoTabState(state: GeneralInfoTabState): void {
    this.generalInfoTabStateSignal.set(state);
  }

  setFamilyInfoTab(data: FamilyInfoTab): void {
    this.familyInfoTabSignal.set(data);
  }

  setAuthorizedInfoTab(data: AuthorizedInfoTab): void {
    this.authorizedInfoTabSignal.set(data);
  }

  getFormDataSnapshot(): {
    generalInfoTab: GeneralInfoTab | null;
    familyInfoTab: FamilyInfoTab | null;
    authorizedInfoTab: AuthorizedInfoTab | null;
  } {
    return {
      generalInfoTab: this.generalInfoTabSignal(),
      familyInfoTab: this.familyInfoTabSignal(),
      authorizedInfoTab: this.authorizedInfoTabSignal(),
    };
  }
}

