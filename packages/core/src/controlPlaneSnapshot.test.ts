import { describe, expect, it } from "vitest";
import {
  buildViewerControlPlaneSnapshot,
  createEmptyStudy,
  type DicomSeriesRef,
  type OverlayRef,
} from "./index";

const base: DicomSeriesRef = { uid: "ct", label: "CT", role: "base", instanceCount: 3 };
const functional: DicomSeriesRef = { uid: "pt", label: "PT", role: "functional", instanceCount: 3 };
const overlay: OverlayRef = { uid: "mask", label: "Mask", kind: "rtstruct" };

describe("control plane fusion states", () => {
  it("builds an empty snapshot with all optional inputs absent", () => {
    const study = createEmptyStudy("study", "Empty");
    const snapshot = buildViewerControlPlaneSnapshot({ study });
    expect(snapshot).toEqual({
      controlPlaneVersion: 1,
      study,
      activeScanId: undefined,
      activeSeriesUid: undefined,
      baseSeriesUid: undefined,
      functionalSeriesUid: undefined,
      activeSliceIndex: undefined,
      sliceCount: undefined,
      visibleLayers: [],
      fusionContext: {
        status: "empty", baseSeriesUid: undefined, functionalSeriesUid: undefined, overlayUids: [],
      },
    });
    expect(snapshot.study).toBe(study);
  });

  it("describes a base-only view without inventing a visible functional layer", () => {
    const snapshot = buildViewerControlPlaneSnapshot({
      study: createEmptyStudy("study", "Study"), baseSeries: base,
    });
    expect(snapshot.baseSeriesUid).toBe("ct");
    expect(snapshot.visibleLayers).toEqual([]);
    expect(snapshot.fusionContext).toEqual({
      status: "base-only", baseSeriesUid: "ct", functionalSeriesUid: undefined, overlayUids: [],
    });
  });

  it("plans a functional layer above the base without classifying it as an overlay", () => {
    const snapshot = buildViewerControlPlaneSnapshot({
      study: createEmptyStudy("study", "Study"), baseSeries: base, functionalSeries: functional,
    });
    expect(snapshot.visibleLayers).toEqual([
      { uid: "pt", label: "PT", kind: "functional", role: "functional" },
    ]);
    expect(snapshot.fusionContext).toEqual({
      status: "planned-overlays", baseSeriesUid: "ct", functionalSeriesUid: "pt", overlayUids: [],
    });
  });

  it("plans overlays above the base and copies their visible-layer data", () => {
    const overlays = Object.freeze([Object.freeze(overlay)]);
    const snapshot = buildViewerControlPlaneSnapshot({
      study: createEmptyStudy("study", "Study"), baseSeries: base, visibleOverlays: overlays,
    });
    expect(snapshot.visibleLayers).toEqual([
      { uid: "mask", label: "Mask", kind: "rtstruct", role: "overlay" },
    ]);
    expect(snapshot.fusionContext).toEqual({
      status: "planned-overlays", baseSeriesUid: "ct", functionalSeriesUid: undefined, overlayUids: ["mask"],
    });
    expect(snapshot.visibleLayers[0]).not.toBe(overlay);
    expect(overlays).toEqual([overlay]);
  });

  it("keeps fusion empty without a base even when visible layers have been supplied", () => {
    const snapshot = buildViewerControlPlaneSnapshot({
      study: createEmptyStudy("study", "Study"), functionalSeries: functional, visibleOverlays: [overlay],
    });
    expect(snapshot.visibleLayers.map((layer) => layer.uid)).toEqual(["pt", "mask"]);
    expect(snapshot.fusionContext).toEqual({
      status: "empty", baseSeriesUid: undefined, functionalSeriesUid: "pt", overlayUids: ["mask"],
    });
  });
});

describe("control plane integer metadata", () => {
  it.each([
    { value: 0, expected: 0 },
    { value: 7, expected: 7 },
    { value: -1, expected: -1 },
    { value: 1.5, expected: undefined },
    { value: Number.NaN, expected: undefined },
    { value: Number.POSITIVE_INFINITY, expected: undefined },
    { value: Number.NEGATIVE_INFINITY, expected: undefined },
    { value: undefined, expected: undefined },
  ])("sanitizes integer metadata $value to $expected without range validation", ({ value, expected }) => {
    const snapshot = buildViewerControlPlaneSnapshot({
      study: createEmptyStudy("study", "Study"), activeSliceIndex: value, sliceCount: value,
    });
    expect(snapshot.activeSliceIndex).toBe(expected);
    expect(snapshot.sliceCount).toBe(expected);
  });
});
