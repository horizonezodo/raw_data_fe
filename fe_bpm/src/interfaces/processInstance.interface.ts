export interface ProcessInstanceModel {
   id ?:string;
   processDefinitionId ?:string;
   businessKey ?:string;
   ended ?:boolean;
   suspended ?:boolean;
}
