import { describe, expect, it } from "vitest";
import { stitchPath } from "@/lib/stitch";

describe("cross-stitch paths", () => {
  it("draws one cross per x, inside its own cell", () => {
    expect(stitchPath([".x"], 10)).toBe("M11.5 1.5l7 7m0-7l-7 7");
    expect(stitchPath(["x.x", "..."]).match(/M/g)).toHaveLength(2);
  });
});
