import { describe, expect, it } from 'vitest';
import { columnAhead, graveInPath, planDig } from '../src/entities/graves.js';

const base = {
  graves: [],
  body: { left: 100, right: 128 }, // columns 3 and 4
  facing: 1,
  tileSize: 32,
  maxOpen: 2,
  isSoft: () => true,
};

describe('graves', () => {
  it('digs just in front of the hero, never underfoot', () => {
    expect(columnAhead(base.body, 1, 32)).toBe(4);
    expect(columnAhead(base.body, -1, 32)).toBe(2);
    expect(planDig(base).grave).toEqual({ column: 4, width: 2 });
    expect(planDig({ ...base, facing: -1 }).grave).toEqual({ column: 1, width: 2 });
  });

  it('needs soft ground for the whole grave', () => {
    expect(planDig({ ...base, isSoft: (column) => column === 4 })).toBeNull();
  });

  it('fills a grave the hero is facing', () => {
    const graves = [{ column: 4, width: 2 }];
    expect(planDig({ ...base, graves })).toEqual({ type: 'fill', grave: graves[0] });
  });

  it('allows only so many open graves', () => {
    const graves = [{ column: 20, width: 2 }, { column: 30, width: 2 }];
    expect(planDig({ ...base, graves })).toEqual({ type: 'full' });
  });

  it('finds a grave behind a knocked enemy only in range', () => {
    const graves = [{ column: 4, width: 2 }]; // centre at x 160
    expect(graveInPath(graves, 100, 1, 80, 32)).toBe(graves[0]);
    expect(graveInPath(graves, 100, -1, 80, 32)).toBeNull();
    expect(graveInPath(graves, 20, 1, 80, 32)).toBeNull();
  });
});
