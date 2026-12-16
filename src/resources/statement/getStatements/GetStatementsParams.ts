import { Agent, IdentifiedGroup } from "../../../XAPI";
import { Timestamp } from "..";
import { StatementParamsBase } from "../StatementParamsBase";

interface GetStatementsParamsBase extends StatementParamsBase {
  /**
   * JSON encoded object containing an IFI to match an agent or group.
   */
  agent?: Agent | IdentifiedGroup;
  /**
   * String matching the statement’s verb identifier.
   */
  verb?: string;
  /**
   * String matching the statement’s object identifier.
   */
  activity?: string;
  /**
   * String matching the statement’s registration from the context.
   */
  registration?: string;
  /**
   * Applies the activity filter to any activity in the statement when `true`. Defaults to `false`.
   */
  related_activities?: boolean;
  /**
   * Applies the activity filter to any agent/group in the statement when `true`. Defaults to `false`.
   */
  related_agents?: boolean;
  /**
   * String that returns statements stored after the given timestamp (exclusive).
   */
  since?: Timestamp;
  /**
   * String that returns statements stored before the given timestamp (inclusive).
   */
  until?: Timestamp;
  /**
   * Number of statements to return. Defaults to `0` which returns the maximum the server will allow.
   */
  limit?: number;
  /**
   * Boolean determining if the statements should be returned in ascending stored order. Defaults to `false`.
   */
  ascending?: boolean;
}

export interface GetStatementsParamsWithAttachments extends GetStatementsParamsBase {
  attachments: true;
}

export interface GetStatementsParamsWithoutAttachments extends GetStatementsParamsBase {
  attachments?: false;
}

export type GetStatementsParams =
  GetStatementsParamsWithAttachments | GetStatementsParamsWithoutAttachments;
