export interface ListBranch {
  orgCode: string;
  orgName: string;
}

export interface TemplateResponses {
  id: number;
  mailTemplateName: string;
  mailTemplateCode: string;
}

export interface EmailSenderConfig {
  id: number;
  orgCode?: string;
  mailCode?: string;
  mailFrom?: string;
  mailFromName?: string;
  mailPassword?: string;
  isEncrypted?: boolean;
  host?: string;
  port?: number;
  isUseSsl?: boolean;
  mailProtocol?: string;
  templateIds?: number[];
  templateResponses?: TemplateResponses[];
}


