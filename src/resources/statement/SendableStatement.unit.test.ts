import { SendableStatement, Statement } from ".";
import { SendStatementParams } from "./sendStatement/SendStatementParams";

const actor = { mbox: "mailto:hello@example.com" };
const verb = { id: "http://adlnet.gov/expapi/verbs/attempted" };
const activity = { objectType: "Activity" as const, id: "http://example.com" };

// Type-level tests: each `@ts-expect-error` is an error under `tsc` if the
// line below it type-checks.
describe("SendableStatement", () => {
  test("accepts a single Activity for each context activities value", () => {
    const params: SendStatementParams = {
      statement: {
        actor,
        verb,
        object: activity,
        context: {
          contextActivities: {
            parent: activity,
            grouping: activity,
            category: activity,
            other: activity,
          },
        },
      },
    };
    expect(params.statement.context?.contextActivities?.parent).toBe(activity);
  });

  test("accepts a single Activity in a SubStatement's context", () => {
    const statement: SendableStatement = {
      actor,
      verb,
      object: {
        objectType: "SubStatement",
        actor,
        verb,
        object: activity,
        context: { contextActivities: { parent: activity } },
      },
    };
    expect(statement.object.objectType).toBe("SubStatement");
  });

  test("accepts any Statement", () => {
    const statement: Statement = {
      actor,
      verb,
      object: activity,
      context: { contextActivities: { parent: [activity] } },
    };
    const sendable: SendableStatement = statement;
    expect(sendable).toBe(statement);
  });

  test("keeps context activities as arrays on a returned Statement", () => {
    const statement: Statement = {
      actor,
      verb,
      object: activity,
      // @ts-expect-error an LRS returns context activities as arrays
      context: { contextActivities: { parent: activity } },
    };
    expect(statement).toBeDefined();
  });
});
