import { InterestHistoryDraft, InterestHistoryDTO } from "@/interfaces/interest-process.interface";
import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

@Injectable({
  providedIn: 'root',
})
export class InterestHistoryStateService {

  /* ================== STATE ================== */

  private readonly initialState: InterestHistoryDraft = {
    rateName: null,
    applyName: null,
    groups: [],
    baseGroups: undefined,
  };

  private readonly state$ = new BehaviorSubject<InterestHistoryDraft>(
    this.initialState
  );

  readonly data$ = this.state$.asObservable();

  get snapshot(): InterestHistoryDraft {
    return this.state$.value;
  }

  /* ================== BASE SNAPSHOT ================== */

  get baseSnapshot(): InterestHistoryDTO[] | undefined {
    return this.state$.value.baseGroups;
  }

  setBaseGroups(
    rateName: string,
    applyName: string,
    groups: InterestHistoryDTO[]
  ): void {
    const current = this.state$.value;

    if (current.baseGroups?.length) return;

    this.state$.next({
      ...current,
      rateName,
      applyName,
      baseGroups: structuredClone(groups),
    });
  }

  /* ================== CURRENT DATA ================== */

  setData(
    rateName: string,
    applyName: string,
    groups: InterestHistoryDTO[]
  ): void {
    this.updateState(rateName, applyName, groups);
  }

  updateGroups(
    rateName: string,
    applyName: string,
    groups: InterestHistoryDTO[]
  ): void {
    this.updateState(rateName, applyName, groups);
  }

  resetByMode(
    rateName: string,
    applyName: string
  ): void {
    const prev = this.state$.value;

    this.state$.next({
      ...prev,
      rateName,
      applyName,
      groups: [],
    });
  }


  /* ================== CORE UPDATE ================== */

  private updateState(
    rateName: string | null,
    applyName: string | null,
    groups: InterestHistoryDTO[]
  ): void {
    const current = this.state$.value;

    this.state$.next({
      ...current,
      rateName,
      applyName,
      groups,
    });
  }

  /* ================== VALID STATE ================== */

  private readonly isValid$ = new BehaviorSubject<boolean>(true);
  readonly viewMode$ = this.isValid$.asObservable();

  get isValid(): boolean {
    return this.isValid$.value;
  }

  setIsValid(isValid: boolean): void {
    this.isValid$.next(isValid);
  }

  /* ================== CLEAR ================== */

  clear(): void {
    this.state$.next(this.initialState);
    this.isValid$.next(true);
  }
}
