import {
  StatementRef,
  Extensions,
  RFC5646LanguageCodes,
  Actor,
  Group,
} from ".";
import { Activity } from "../activities/Activity";

/**
 * Context Activities as returned by an LRS. xAPI 1.0.3 (Data 2.4.6.2.s4.b3)
 * requires the LRS to return every value as an array, even if it arrived as a
 * single Activity. To send a single Activity, see `SendableContextActivities`.
 */
export interface ContextActivities {
  parent?: Activity[];
  grouping?: Activity[];
  category?: Activity[];
  other?: Activity[];
}

export interface Context {
  registration?: string;
  instructor?: Actor;
  team?: Group;
  contextActivities?: ContextActivities;
  statement?: StatementRef;
  revision?: string;
  platform?: string;
  language?: RFC5646LanguageCodes;
  extensions?: Extensions;
}
