import { describe, expect, it } from 'vitest';
import { buildNerdLogo } from './nerdLogo';
import { DIGIT_PATHS } from './logoPaths';

const digitsIn = (svg: string) =>
	[...svg.matchAll(/ d="([^"]+)"/g)].slice(1).map((m) => DIGIT_PATHS.indexOf(m[1]));

describe('buildNerdLogo', () => {
	it('draws the digits of the year in order', () => {
		expect(digitsIn(buildNerdLogo(2026))).toEqual([2, 0, 2, 6]);
		expect(digitsIn(buildNerdLogo(2031))).toEqual([2, 0, 3, 1]);
	});

	it('has no background by default', () => {
		const svg = buildNerdLogo(2026);
		expect(svg).not.toContain('<rect');
		expect(svg).toContain('<g fill="#000"');
	});

	it('uses white artwork on a black background', () => {
		const svg = buildNerdLogo(2026, 'black');
		expect(svg).toContain('<rect width="100%" height="100%" fill="#000"/>');
		expect(svg).toContain('<g fill="#fff"');
	});

	it('rejects years that do not fit the logo', () => {
		expect(() => buildNerdLogo(99)).toThrow();
	});
});
