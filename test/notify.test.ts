import { describe, expect, it } from "vitest";
import {
  isValidEmail,
  normalizeEmail,
  signupDocId,
  validateSignup,
} from "@/lib/notify";

describe("normalizeEmail", () => {
  it("trims spaces and lowercases", () => {
    expect(normalizeEmail("  Ada@Example.COM  ")).toBe("ada@example.com");
  });
});

describe("isValidEmail", () => {
  it("accepts a normal address", () => {
    expect(isValidEmail("ada@example.com")).toBe(true);
  });

  it("rejects things that are not emails", () => {
    expect(isValidEmail("")).toBe(false);
    expect(isValidEmail("not an email")).toBe(false);
    expect(isValidEmail("ada@")).toBe(false);
    expect(isValidEmail("@example.com")).toBe(false);
  });
});

describe("validateSignup", () => {
  it("rejects an invalid email", () => {
    expect(validateSignup({ email: "nope", agreed: true }).ok).toBe(false);
  });

  it("rejects when the agreement is not ticked", () => {
    expect(validateSignup({ email: "ada@example.com", agreed: false }).ok).toBe(
      false,
    );
  });

  it("accepts a valid email with agreement", () => {
    expect(validateSignup({ email: "ada@example.com", agreed: true }).ok).toBe(
      true,
    );
  });
});

describe("signupDocId", () => {
  it("is the same for the same email and username regardless of case and spaces", () => {
    expect(signupDocId(" Ada@Example.com ", "Octocat")).toBe(
      signupDocId("ada@example.com", "octocat"),
    );
  });

  it("differs for a different username", () => {
    expect(signupDocId("ada@example.com", "octocat")).not.toBe(
      signupDocId("ada@example.com", "torvalds"),
    );
  });
});
