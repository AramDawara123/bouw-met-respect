// @ts-ignore -- bun:test is built into the bun test runner
import { describe, expect, test } from "bun:test";
import { getLoginDestination, loginSchema } from "./loginAccess";

describe("dashboard access", () => {
  test("only a confirmed admin gets the admin dashboard", () => {
    expect(getLoginDestination(true, false)).toBe("/dashboard");
    expect(getLoginDestination("true", false)).toBeNull();
  });
  test("a paid partner only gets the partner dashboard", () => {
    expect(getLoginDestination(false, true)).toBe("/partner-dashboard");
  });
  test("unverified users are denied", () => {
    expect(getLoginDestination(null, false)).toBeNull();
    expect(getLoginDestination(false, false)).toBeNull();
  });
  test("login requires a valid email and nonempty password", () => {
    expect(loginSchema.safeParse({ email: "invalid", password: "" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "test@example.com", password: "example-input" }).success).toBe(true);
  });
});