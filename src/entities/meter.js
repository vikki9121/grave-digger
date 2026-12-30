// The DISEASE / CURE puzzle rules. Phaser-free.
export const createMeter = () => ({ disease: 0, vials: 0 });

// Returns true when the disease takes hold.
export function stepMeter(meter, dtMs, { fillMs }) {
  meter.disease = Math.min(1, meter.disease + dtMs / fillMs);
  return meter.disease >= 1;
}

export function takeVial(meter, { relief }) {
  meter.vials += 1;
  meter.disease = Math.max(0, meter.disease - relief);
}

export const cureLevel = (meter, needed) => Math.min(1, meter.vials / needed);
