import { Actor, Agent, IdentifiedGroup } from ".";

// These tests are checked at compile time by ts-jest: each
// `@ts-expect-error` fails the build if the line below it type-checks.
describe("InverseFunctionalIdentifier", () => {
  test("allows an agent with exactly one identifier", () => {
    const agents: Agent[] = [
      { mbox: "mailto:hello@example.com" },
      { mbox_sha1sum: "ebd31e95054c018b10727ccffd2ef2ec3a016ee9" },
      { openid: "http://example.com/openid" },
      { account: { homePage: "http://example.com", name: "jest" } },
    ];
    expect(agents).toHaveLength(4);
  });

  test("allows an identified group with exactly one identifier", () => {
    const group: IdentifiedGroup = {
      objectType: "Group",
      mbox: "mailto:group@example.com",
    };
    expect(group.objectType).toBe("Group");
  });

  test("rejects an agent with no identifier", () => {
    // @ts-expect-error an Agent requires an identifier
    const agent: Agent = { objectType: "Agent", name: "Jest" };
    expect(agent).toBeDefined();
  });

  test("rejects an agent with more than one identifier", () => {
    const agent: Agent = {
      mbox: "mailto:hello@example.com",
      // @ts-expect-error an Agent must have exactly one identifier
      openid: "http://example.com/openid",
    };
    expect(agent).toBeDefined();
  });

  test("rejects an identified group with no identifier and no members", () => {
    // @ts-expect-error an IdentifiedGroup requires an identifier
    const group: IdentifiedGroup = { objectType: "Group" };
    // @ts-expect-error neither an Agent nor a Group
    const actor: Actor = { objectType: "Group", name: "Jest" };
    expect([group, actor]).toHaveLength(2);
  });
});
