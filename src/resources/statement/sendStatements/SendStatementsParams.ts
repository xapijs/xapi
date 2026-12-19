import { SendableStatement } from "..";

export interface SendStatementsParams {
  statements: SendableStatement[];
  attachments?: ArrayBuffer[];
}
