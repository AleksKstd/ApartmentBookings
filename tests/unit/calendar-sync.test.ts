import { describe, expect, it } from "vitest";
import { isPrivateAddress, validateFeedUrl } from "@/lib/calendar-sync";

describe("iCal feed URL validation", () => {
  it("accepts public https URLs", () => {
    expect(validateFeedUrl("https://www.airbnb.com/calendar/ical/123.ics?s=abc").hostname).toBe("www.airbnb.com");
    expect(validateFeedUrl("https://ical.booking.com/v1/export?t=abc").hostname).toBe("ical.booking.com");
  });

  it("rejects non-https, credentials and internal hosts", () => {
    for (const url of [
      "http://www.airbnb.com/x.ics",
      "https://user:pass@example.com/x.ics",
      "https://localhost/x.ics",
      "https://printer.local/x.ics",
      "https://10.0.0.5/x.ics",
      "https://172.20.1.1/x.ics",
      "https://192.168.1.1/x.ics",
      "https://169.254.169.254/latest",
      "https://100.64.0.1/x.ics",
      "https://[::1]/x.ics",
      "https://[fd00::1]/x.ics",
      "not a url",
    ]) {
      expect(() => validateFeedUrl(url), url).toThrow();
    }
  });

  it("classifies addresses", () => {
    expect(isPrivateAddress("8.8.8.8")).toBe(false);
    expect(isPrivateAddress("172.32.0.1")).toBe(false);
    expect(isPrivateAddress("2a00:1450:4001::1")).toBe(false);
    expect(isPrivateAddress("127.0.0.1")).toBe(true);
    expect(isPrivateAddress("::ffff:10.1.2.3")).toBe(true);
    expect(isPrivateAddress("fe80::1")).toBe(true);
  });
});
