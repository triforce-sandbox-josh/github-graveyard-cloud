import { describe, expect, it } from "vitest";
import { flowersLabel, graveKey } from "@/lib/flowers";

describe("flowersLabel", () => {
  it("reads zero as plural", () => {
    expect(flowersLabel(0)).toBe("0 flowers left");
  });

  it("reads exactly one in the singular", () => {
    expect(flowersLabel(1)).toBe("1 flower left");
  });

  it("reads many as plural", () => {
    expect(flowersLabel(2)).toBe("2 flowers left");
    expect(flowersLabel(12)).toBe("12 flowers left");
  });
});

describe("graveKey", () => {
  it("is the same for the same user and repo", () => {
    expect(graveKey("octocat", "hello")).toBe(graveKey("octocat", "hello"));
  });

  it("differs per repo and per user", () => {
    expect(graveKey("octocat", "hello")).not.toBe(graveKey("octocat", "world"));
    expect(graveKey("octocat", "hello")).not.toBe(graveKey("other", "hello"));
  });

  it("does not collide when names shift across the separator", () => {
    expect(graveKey("a", "b-c")).not.toBe(graveKey("a-b", "c"));
  });

  it("ignores letter case of user and repo", () => {
    expect(graveKey("OctoCat", "Hello")).toBe(graveKey("octocat", "hello"));
  });
});
