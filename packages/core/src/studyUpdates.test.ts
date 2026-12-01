import { describe, expect, it } from "vitest";
import { addOverlay, addScan, addSeries, assembleClinicalStudy, type DicomSeriesRef, type OverlayRef } from "./index";

describe("immutable study updates", () => {
  it("moves a replaced series and its target-linked overlay to the new scan", () => {
    const originalSeries: DicomSeriesRef = {
      uid: "ct", label: "CT", scanId: "Scan1", role: "base", instanceCount: 2,
    };
    const overlay: OverlayRef = { uid: "mask", label: "Mask", targetSeriesUid: "ct", kind: "mask" };
    const study = assembleClinicalStudy({
      uid: "study", label: "Study", series: [originalSeries], overlays: [overlay],
    });
    const before = structuredClone(study);
    const replacement = { ...originalSeries, scanId: "Scan2", instanceCount: 3 };

    const updated = addSeries(study, replacement);

    expect(study).toEqual(before);
    expect(updated.series).toEqual([replacement]);
    expect(updated.overlays).toEqual([overlay]);
    expect(updated.scans).toEqual([
      { id: "Scan2", label: "Scan2", baseSeriesUid: "ct", overlayUids: ["mask"] },
    ]);
    expect(updated.series).not.toBe(study.series);
    expect(updated.overlays).not.toBe(study.overlays);
  });

  it("inserts and replaces overlays by uid while recalculating their scan membership", () => {
    const study = assembleClinicalStudy({
      uid: "study", label: "Study",
      series: [
        { uid: "ct-one", label: "CT1", scanId: "Scan1", role: "base", instanceCount: 1 },
        { uid: "ct-two", label: "CT2", scanId: "Scan2", role: "base", instanceCount: 1 },
      ],
      overlays: [{ uid: "existing", label: "Existing", scanId: "Scan1", kind: "mask" }],
    });
    const before = structuredClone(study);
    const inserted: OverlayRef = { uid: "moving", label: "New", scanId: "Scan1", kind: "mask" };
    const withOverlay = addOverlay(study, inserted);
    const replacement: OverlayRef = { uid: "moving", label: "Updated", targetSeriesUid: "ct-two", kind: "rtstruct" };
    const updated = addOverlay(withOverlay, replacement);

    expect(study).toEqual(before);
    expect(withOverlay.overlays).toEqual([...before.overlays, inserted]);
    expect(withOverlay.scans.map((scan) => scan.overlayUids)).toEqual([["existing", "moving"], []]);
    expect(updated.overlays).toEqual([...before.overlays, replacement]);
    expect(updated.scans.map((scan) => scan.overlayUids)).toEqual([["existing"], ["moving"]]);
    expect(updated.series).toEqual(study.series);
    expect(updated.scans).not.toBe(withOverlay.scans);
  });

  it("preserves unrelated series when upserting a uid", () => {
    const base: DicomSeriesRef = { uid: "ct", label: "CT", scanId: "Scan1", role: "base", instanceCount: 1 };
    const functional: DicomSeriesRef = { uid: "pt", label: "PT", scanId: "Scan1", role: "functional", instanceCount: 1 };
    const study = assembleClinicalStudy({ uid: "study", label: "Study", series: [base, functional] });
    const replacement = { ...base, label: "Updated CT" };
    const updated = addSeries(study, replacement);

    expect(study.series).toEqual([base, functional]);
    expect(updated.series).toEqual([functional, replacement]);
    expect(updated.scans).toEqual([
      { id: "Scan1", label: "Scan1", baseSeriesUid: "ct", functionalSeriesUid: "pt", overlayUids: [] },
    ]);
  });

  it("replaces a manually added scan without removing other scans or altering their contents", () => {
    const study = assembleClinicalStudy({
      uid: "study", label: "Study",
      overlays: [
        { uid: "one", label: "Scan1", kind: "mask" },
        { uid: "two", label: "Scan2", kind: "mask" },
      ],
    });
    const before = structuredClone(study);
    const replacement = { id: "Scan1", label: "Revised", overlayUids: ["one", "extra"] };
    const updated = addScan(study, replacement);

    expect(study).toEqual(before);
    expect(updated.scans).toEqual([before.scans[1], replacement]);
    expect(updated.series).toBe(study.series);
    expect(updated.overlays).toBe(study.overlays);
  });
});
