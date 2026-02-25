import { Action } from '../enums/action.enum';

export interface DataDialog<T> {
  data: T;
  action: Action;
}
