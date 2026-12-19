import {
  Context,
  ContextActivities,
  Statement,
  StatementObject,
  SubStatement,
} from ".";
import { Activity } from "../activities/Activity";

/**
 * Context Activities as they may be sent to an LRS. xAPI 1.0.3 (Data
 * 2.4.6.2.s4.b2) allows each value to be a single Activity or an array of
 * Activities, although arrays are recommended (2.4.6.2.s4.b5). The LRS
 * returns every value as an array.
 */
export type SendableContextActivities = {
  [K in keyof ContextActivities]?: Activity | Activity[];
};

export interface SendableContext extends Omit<Context, "contextActivities"> {
  contextActivities?: SendableContextActivities;
}

export interface SendableSubStatement extends Omit<SubStatement, "context"> {
  context?: SendableContext;
}

/**
 * A Statement as it may be sent to an LRS. Any `Statement` is a valid
 * `SendableStatement`; this type additionally accepts a single Activity for
 * each Context Activities value.
 */
export interface SendableStatement extends Omit<
  Statement,
  "context" | "object"
> {
  object: Exclude<StatementObject, SubStatement> | SendableSubStatement;
  context?: SendableContext;
}
