import { describe, expect, it } from 'vitest';
import { createMeter, cureLevel, stepMeter, takeVial } from '../src/entities/meter.js';

const rules = { fillMs: 1000, relief: 0.3 };

describe('cure meter', () => {
  it('disease rises with time and takes hold when full', () => {
    const meter = createMeter();
    expect(stepMeter(meter, 600, rules)).toBe(false);
    expect(stepMeter(meter, 600, rules)).toBe(true);
    expect(meter.disease).toBe(1);
  });

  it('a vial adds cure and pushes the disease back', () => {
    const meter = createMeter();
    stepMeter(meter, 500, rules);
    takeVial(meter, rules);
    expect(meter.disease).toBeCloseTo(0.2);
    expect(cureLevel(meter, 5)).toBeCloseTo(0.2);
  });
});
