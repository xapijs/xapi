import { SendableStatement } from "..";

export interface SendStatementParams {
  statement: SendableStatement;
  attachments?: ArrayBuffer[];
}
