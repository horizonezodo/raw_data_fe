export interface EmailTemplateModel {
  id?: number;
  mailTemplateCode?: string;
  mailTemplateName?: string;
  mailSubject?: string;
  mailBody?: string;
  toEmails?: string;
  ccEmails?: string;
  bccEmails?: string;
  mailCode?: string;
}
