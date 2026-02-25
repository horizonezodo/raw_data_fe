import { CommentsModel } from './Comments.model';
import { LuuVetModel } from './LuuVet.model';

export interface LuuVetTacVuModel {
  listComments?: CommentsModel[];
  listLuuVet?: LuuVetModel[];
}
