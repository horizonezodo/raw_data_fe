import { TtinChungModel } from './TtinChung.model';
import { TtinMoRongModel } from './TtinMoRong.model';
import { HoSoDinhKemModel } from './HoSoDinhKem.model';
import { LuuVetTacVuModel } from './LuuVetTacVu.model';

export interface CrmTxnCustomerModel {
  processInstanceId?: string;
  taskId?: string;
  choiceApproval?: number;
  processInstanceCode?:string;

  ttinChungDto?: TtinChungModel;
  ttinMoRongDto?: TtinMoRongModel;
  hoSoDinhKemDto?: HoSoDinhKemModel;
  luuVetTacDto?: LuuVetTacVuModel;
}
