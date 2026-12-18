import { describe, expect, it } from "vitest";
import {
  calcConcreteQuantity,
  calcConsolidation,
  calcDarcyWeisbach,
  calcDistanceBearing,
  calcEarthworkVolume,
  calcEngEconomy,
  calcEulerBuckling,
  calcHorizontalCurve,
  calcManningChannel,
  calcMatrix3x3Det,
  calcMohrsCircle,
  calcPumpPower,
  calcQuadratic,
  calcRankineEarthPressure,
  calcRCBeamFlexure,
  calcSimplySupportedBeam,
  calcSoilPhase,
  calcStoppingSightDistance,
  convertUnit,
} from "./index";

describe("CELE Engineering Calculation Benchmarks", () => {
  it("solves quadratic equations accurately (real and complex)", () => {
    const res = calcQuadratic(1, -5, 6);
    expect(Number(res.outputs[1].value)).toBeCloseTo(3, 5);
    expect(Number(res.outputs[2].value)).toBeCloseTo(2, 5);

    const complex = calcQuadratic(1, 0, 4);
    expect(complex.outputs[1].value).toContain("2.0000i");
  });

  it("computes 3x3 matrix determinant", () => {
    const res = calcMatrix3x3Det([
      [2, 1, 3],
      [0, 4, 5],
      [1, 0, 2],
    ]);
    expect(Number(res.outputs[0].value)).toBeCloseTo(9, 4);
  });

  it("computes engineering economy capital recovery", () => {
    const res = calcEngEconomy(500000, 8, 5);
    expect(Number(res.outputs[1].value)).toBeCloseTo(125228.23, 1);
  });

  it("computes simple horizontal curve elements (R=300m, I=36°)", () => {
    const res = calcHorizontalCurve(300, 36, 10450);
    expect(Number(res.outputs[0].value)).toBeCloseTo(97.476, 2); // T
    expect(Number(res.outputs[1].value)).toBeCloseTo(188.496, 2); // L
  });

  it("computes distance and bearing between coordinates", () => {
    const res = calcDistanceBearing(0, 0, 30, 40);
    expect(Number(res.outputs[0].value)).toBeCloseTo(50, 4);
    expect(res.outputs[2].value).toContain("N 53.1301° E");
  });

  it("computes prismoidal earthwork volume", () => {
    const res = calcEarthworkVolume(20, 42, 50, 64);
    expect(Number(res.outputs[0].value)).toBeCloseTo(1020, 2);
  });

  it("computes simply supported beam moment and deflection (UDL)", () => {
    const res = calcSimplySupportedBeam(6, 12, 0, 200, 100);
    expect(Number(res.outputs[0].value)).toBeCloseTo(36, 3); // R = 36 kN
    expect(Number(res.outputs[2].value)).toBeCloseTo(54, 3); // Mmax = 54 kN·m
    expect(Number(res.outputs[3].value)).toBeCloseTo(10.125, 2); // δ = 10.125 mm
  });

  it("computes Mohr's Circle principal stresses (3-4-5 benchmark)", () => {
    const res = calcMohrsCircle(80, 20, 40);
    expect(Number(res.outputs[0].value)).toBeCloseTo(100, 3);
    expect(Number(res.outputs[1].value)).toBeCloseTo(0, 3);
    expect(Number(res.outputs[2].value)).toBeCloseTo(50, 3);
  });

  it("computes Euler critical buckling load", () => {
    const res = calcEulerBuckling(200, 10, 1, 4);
    expect(Number(res.outputs[1].value)).toBeCloseTo(1233.7, 1);
  });

  it("computes NSCP 2015 singly reinforced concrete beam φMn", () => {
    const res = calcRCBeamFlexure(300, 500, 1500, 28, 415);
    expect(Number(res.outputs[0].value)).toBeCloseTo(87.18, 1); // a
    expect(Number(res.outputs[5].value)).toBeCloseTo(255.67, 1); // φMn
  });

  it("computes Darcy-Weisbach friction head loss", () => {
    const res = calcDarcyWeisbach(0.02, 500, 0.3, 2);
    expect(Number(res.outputs[0].value)).toBeCloseTo(6.796, 2);
  });

  it("computes Manning's open channel discharge (most efficient rectangle)", () => {
    const res = calcManningChannel(3, 1.5, 0, 0.015, 0.001);
    expect(Number(res.outputs[4].value)).toBeCloseTo(7.831, 2);
  });

  it("computes pump brake power", () => {
    const res = calcPumpPower(0.05, 29, 80);
    expect(Number(res.outputs[0].value)).toBeCloseTo(14.225, 2);
    expect(Number(res.outputs[1].value)).toBeCloseTo(17.781, 2);
  });

  it("computes soil phase relationships (Gs=2.68, w=18%, S=80%)", () => {
    const res = calcSoilPhase(2.68, 18, 80);
    expect(Number(res.outputs[0].value)).toBeCloseTo(0.603, 3); // e
    expect(Number(res.outputs[2].value)).toBeCloseTo(16.401, 2); // γd
  });

  it("computes 1D consolidation settlement", () => {
    const res = calcConsolidation(4, 0.9, 0.3, 100, 50);
    expect(Number(res.outputs[0].value)).toBeCloseTo(111.22, 1); // mm
  });

  it("computes Rankine active/passive earth pressure (φ'=30°)", () => {
    const res = calcRankineEarthPressure(30, 18, 5, 0);
    expect(Number(res.outputs[0].value)).toBeCloseTo(0.3333, 3);
    expect(Number(res.outputs[1].value)).toBeCloseTo(3.0, 3);
    expect(Number(res.outputs[2].value)).toBeCloseTo(75.0, 2);
  });

  it("computes AASHTO Stopping Sight Distance on -3% grade", () => {
    const res = calcStoppingSightDistance(80, 2.5, 0.35, -3);
    expect(Number(res.outputs[2].value)).toBeCloseTo(134.34, 2);
  });

  it("computes DPWH Class A concrete mix quantities", () => {
    const res = calcConcreteQuantity(10, "A");
    expect(res.outputs[1].value).toBe("90");
    expect(res.outputs[2].value).toBe("5.00");
    expect(res.outputs[3].value).toBe("10.00");
  });

  it("validates unit conversions and rejects invalid inputs", () => {
    expect(convertUnit(1, "pressure", "MPa", "psi")).toBeCloseTo(145.0377, 2);
    expect(convertUnit(100, "force", "kN", "kip")).toBeCloseTo(22.4809, 2);
    expect(() => calcHorizontalCurve(-100, 30)).toThrow();
    expect(() => calcSoilPhase(2.7, 20, 120)).toThrow();
  });
});
