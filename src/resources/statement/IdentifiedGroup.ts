import { Agent, InverseFunctionalIdentifier } from ".";

export type IdentifiedGroup = InverseFunctionalIdentifier & {
  objectType: "Group";
  name?: string;
  member?: Agent[];
};
