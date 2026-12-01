import { describe, expect, it } from "vitest";
import { assembleClinicalStudy, normalizeScanId, type DicomSeriesRef, type OverlayRef } from "./index";

describe("study assembly inputs", () => {
  it("accepts omitted collections", () => {
    expect(assembleClinicalStudy({ uid: "study", label: "Empty" })).toEqual({
      uid: "study", label: "Empty", series: [], overlays: [], scans: [],
    });
  });

  it("copies caller-owned arrays and leaves their entries intact", () => {
    const base = Object.freeze<DicomSeriesRef>({
      uid: "ct", label: "CT", scanId: "Scan2", role: "base", instanceCount: 2,
    });
    const overlay = Object.freeze<OverlayRef>({ uid: "mask", label: "Mask", kind: "mask", scanId: "Scan2" });
    const series = Object.freeze([base]);
    const overlays = Object.freeze([overlay]);

    const study = assembleClinicalStudy({ uid: "study", label: "Study", series, overlays });

    expect(study.series).toEqual([base]);
    expect(study.overlays).toEqual([overlay]);
    expect(study.series).not.toBe(series);
    expect(study.overlays).not.toBe(overlays);
    expect(study.series[0]).toBe(base);
    expect(study.overlays[0]).toBe(overlay);
    expect(study.scans).toEqual([
      { id: "Scan2", label: "Scan2", baseSeriesUid: "ct", overlayUids: ["mask"] },
    ]);
  });

  it("keeps the first candidate for each display role and retains dose/unknown series", () => {
    const series: DicomSeriesRef[] = [
      { uid: "dose", label: "Dose", role: "dose", instanceCount: 1 },
      { uid: "other", label: "Other", role: "unknown", instanceCount: 1 },
      { uid: "ct-first", label: "CT", role: "base", instanceCount: 1 },
      { uid: "ct-second", label: "CT repeated", role: "base", instanceCount: 1 },
      { uid: "pt-first", label: "PT", role: "functional", instanceCount: 1 },
      { uid: "pt-second", label: "PT repeated", role: "functional", instanceCount: 1 },
    ];

    const study = assembleClinicalStudy({ uid: "study", label: "Study", series });

    expect(study.series).toEqual(series);
    expect(study.overlays).toEqual([]);
    expect(study.scans).toEqual([
      { id: "Study", label: "Study", baseSeriesUid: "ct-first", functionalSeriesUid: "pt-first", overlayUids: [] },
    ]);
  });

  it("allows an overlay-only scan without inventing an anatomical series", () => {
    const overlay: OverlayRef = { uid: "dose", label: "Scan3 dose", kind: "dose" };
    const study = assembleClinicalStudy({ uid: "study", label: "Study", overlays: [overlay] });

    expect(study.series).toEqual([]);
    expect(study.overlays).toEqual([overlay]);
    expect(study.scans).toEqual([{ id: "Scan3", label: "Scan3", overlayUids: ["dose"] }]);
  });
});

describe("scan identity and ordering", () => {
  it.each([
    [" SCAN 002 ", "Scan2"],
    [" scan0 ", "Scan0"],
    [" Baseline A ", "Baseline A"],
    ["   ", ""],
  ])("normalizes %j to %j", (input, expected) => {
    expect(normalizeScanId(input)).toBe(expected);
  });

  it.each(["/data/scan002/image", String.raw`C:\data\SCAN002\image`, "subject:scan002:CT"])(
    "extracts a numeric scan from the label %j",
    (label) => {
      const study = assembleClinicalStudy({
        uid: "study", label: "Study",
        series: [{ uid: "ct", label, role: "base", instanceCount: 1 }],
      });
      expect(study.scans).toEqual([{ id: "Scan2", label: "Scan2", baseSeriesUid: "ct", overlayUids: [] }]);
    },
  );

  it("groups ids case-insensitively and maps an explicit blank series id to Study", () => {
    const study = assembleClinicalStudy({
      uid: "study", label: "Study",
      series: [
        { uid: "ct", label: "Scan99 CT", scanId: " Baseline ", role: "base", instanceCount: 1 },
        { uid: "pt", label: "PT", scanId: "baseline", role: "functional", instanceCount: 1 },
        { uid: "blank", label: "Scan7 CT", scanId: " ", role: "base", instanceCount: 1 },
      ],
    });
    expect(study.scans).toEqual([
      { id: "Baseline", label: "Baseline", baseSeriesUid: "ct", functionalSeriesUid: "pt", overlayUids: [] },
      { id: "Study", label: "Study", baseSeriesUid: "blank", overlayUids: [] },
    ]);
  });

  it("orders by numeric component, then label for ties and ids without numbers", () => {
    const overlays: OverlayRef[] = [
      { uid: "z", label: "Mask", scanId: "Zulu", kind: "mask" },
      { uid: "ten", label: "Mask", scanId: "Scan10", kind: "mask" },
      { uid: "beta", label: "Mask", scanId: "Beta2", kind: "mask" },
      { uid: "two", label: "Mask", scanId: "Scan2", kind: "mask" },
      { uid: "alpha", label: "Mask", scanId: "Alpha2", kind: "mask" },
      { uid: "a", label: "Mask", scanId: "Alpha", kind: "mask" },
    ];
    const study = assembleClinicalStudy({ uid: "study", label: "Study", overlays });
    expect(study.scans.map((scan) => scan.id)).toEqual(["Alpha2", "Beta2", "Scan2", "Scan10", "Alpha", "Zulu"]);
    expect(study.overlays).toEqual(overlays);
  });
});
