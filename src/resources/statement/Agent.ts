import { InverseFunctionalIdentifier } from ".";

export type Agent = InverseFunctionalIdentifier & {
  objectType?: "Agent";
  name?: string;
};
