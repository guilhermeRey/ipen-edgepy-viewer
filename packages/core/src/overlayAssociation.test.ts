import { describe, expect, it } from "vitest";
import { assembleClinicalStudy, type DicomSeriesRef, type OverlayRef } from "./index";

const series: DicomSeriesRef[] = [
  { uid: "ct-one", label: "Scan1 CT", scanId: "Scan1", role: "base", instanceCount: 1 },
  { uid: "ct-two", label: "Scan2 CT", scanId: "Scan2", role: "base", instanceCount: 1 },
];

describe("overlay destinations", () => {
  it("gives an explicit scan priority over both the target series and the label", () => {
    const study = assembleClinicalStudy({
      uid: "study", label: "Study", series,
      overlays: [{ uid: "mask", label: "Scan3 mask", scanId: "scan2", targetSeriesUid: "ct-one", kind: "mask" }],
    });
    expect(study.scans).toEqual([
      { id: "Scan1", label: "Scan1", baseSeriesUid: "ct-one", overlayUids: [] },
      { id: "Scan2", label: "Scan2", baseSeriesUid: "ct-two", overlayUids: ["mask"] },
    ]);
  });

  it("gives the target series scan priority over an overlay label", () => {
    const study = assembleClinicalStudy({
      uid: "study", label: "Study", series,
      overlays: [{ uid: "mask", label: "Scan2 mask", targetSeriesUid: "ct-one", kind: "rtstruct" }],
    });
    expect(study.scans.map((scan) => scan.overlayUids)).toEqual([["mask"], []]);
  });

  it("uses the overlay label when the target does not exist", () => {
    const study = assembleClinicalStudy({
      uid: "study", label: "Study", series,
      overlays: [{ uid: "mask", label: "/data/scan2/mask", targetSeriesUid: "missing", kind: "mask" }],
    });
    expect(study.scans.map((scan) => scan.overlayUids)).toEqual([[], ["mask"]]);
  });

  it("falls back to the overlay label when the target series has no explicit scan id", () => {
    const study = assembleClinicalStudy({
      uid: "study", label: "Study",
      series: [{ uid: "ct", label: "Scan1 CT", role: "base", instanceCount: 1 }],
      overlays: [{ uid: "mask", label: "Scan2 mask", targetSeriesUid: "ct", kind: "mask" }],
    });
    expect(study.scans).toEqual([
      { id: "Scan1", label: "Scan1", baseSeriesUid: "ct", overlayUids: [] },
      { id: "Scan2", label: "Scan2", overlayUids: ["mask"] },
    ]);
  });

  it("shares a destinationless overlay with all existing scans without duplicate references", () => {
    const overlay: OverlayRef = { uid: "shared", label: "Shared", kind: "derived" };
    const study = assembleClinicalStudy({
      uid: "study", label: "Study", series,
      overlays: [
        overlay, overlay,
        { uid: "target-missing", label: "Other", targetSeriesUid: "missing", kind: "dose" },
        { uid: "linked", label: "Linked", scanId: "Scan1", kind: "mask" },
        { uid: "linked", label: "Linked repeated", scanId: "Scan1", kind: "mask" },
      ],
    });
    expect(study.scans.map((scan) => scan.overlayUids)).toEqual([
      ["shared", "target-missing", "linked"],
      ["shared", "target-missing"],
    ]);
  });

  it("retains an unassigned overlay in the study when no scans exist", () => {
    const overlay: OverlayRef = { uid: "mask", label: "Mask", kind: "mask" };
    const study = assembleClinicalStudy({ uid: "study", label: "Study", overlays: [overlay] });
    expect(study.overlays).toEqual([overlay]);
    expect(study.scans).toEqual([]);
  });

  it("does not retroactively attach an unassigned overlay to a later overlay-created scan", () => {
    const study = assembleClinicalStudy({
      uid: "study", label: "Study",
      overlays: [
        { uid: "early", label: "Unassigned", kind: "mask" },
        { uid: "scan", label: "Scan1 mask", kind: "mask" },
        { uid: "late", label: "Shared", kind: "mask" },
      ],
    });
    expect(study.scans).toEqual([{ id: "Scan1", label: "Scan1", overlayUids: ["scan", "late"] }]);
  });
});
