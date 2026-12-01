import { describe, expect, it } from "vitest";
import { formatDuration, parseDurationFilter, parseIsoDuration, parseWatchFilter } from "./duration";

describe("parseIsoDuration", () => {
  it.each([
    ["PT45S", 45],
    ["PT12M3S", 723],
    ["PT1H2M3S", 3723],
    ["PT2H", 7200],
    ["P1DT1H", 90000],
    ["P0D", 0],
    ["garbage", 0],
  ])("%s → %i", (input, expected) => {
    expect(parseIsoDuration(input)).toBe(expected);
  });
});

describe("formatDuration", () => {
  it("formats minutes and hours", () => {
    expect(formatDuration(723)).toBe("12:03");
    expect(formatDuration(3723)).toBe("1:02:03");
    expect(formatDuration(59)).toBe("0:59");
  });
});

describe("parseDurationFilter", () => {
  it("defaults to all durations", () => {
    expect(parseDurationFilter(undefined)).toBe("hepsi");
    expect(parseDurationFilter("nope")).toBe("hepsi");
    expect(parseDurationFilter("60+")).toBe("60+");
    expect(parseDurationFilter("20+")).toBe("20+");
  });
});

describe("parseWatchFilter", () => {
  it("defaults to all", () => {
    expect(parseWatchFilter(undefined)).toBe("hepsi");
    expect(parseWatchFilter("nope")).toBe("hepsi");
    expect(parseWatchFilter("izlenen")).toBe("izlenen");
  });
});
