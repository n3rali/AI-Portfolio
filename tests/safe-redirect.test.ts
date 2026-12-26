import { describe, expect, it } from "vitest";
import { safeInternalPath } from "@/lib/auth/safe-redirect";

describe("safeInternalPath", () => {
  it("accepts internal app routes", () => {
    expect(safeInternalPath("/dashboard")).toBe("/dashboard");
    expect(safeInternalPath("/dashboard/projects?x=1")).toBe(
      "/dashboard/projects?x=1",
    );
    expect(safeInternalPath("/portfolio")).toBe("/portfolio");
    expect(safeInternalPath("/resume")).toBe("/resume");
    expect(safeInternalPath("/settings")).toBe("/settings");
  });

  it("falls back for external or protocol-relative targets", () => {
    expect(safeInternalPath("https://evil.example")).toBe("/dashboard");
    expect(safeInternalPath("//evil.example")).toBe("/dashboard");
    expect(safeInternalPath("/\\evil.example")).toBe("/dashboard");
    expect(safeInternalPath("/login")).toBe("/dashboard");
  });

  it("rejects control-character redirect tricks", () => {
    expect(safeInternalPath("/\t/evil.example")).toBe("/dashboard");
    expect(safeInternalPath("/\n/evil.example")).toBe("/dashboard");
    expect(safeInternalPath("/%09/evil.example")).toBe("/dashboard");
  });

  it("handles duplicate query values and non-string input", () => {
    expect(safeInternalPath(["/dashboard", "/settings"])).toBe("/dashboard");
    expect(safeInternalPath(undefined)).toBe("/dashboard");
    expect(safeInternalPath(null)).toBe("/dashboard");
    expect(safeInternalPath(42)).toBe("/dashboard");
  });
});
