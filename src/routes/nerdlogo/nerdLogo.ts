import { DIGIT_PATHS, LOGO_PATH } from './logoPaths';

export type LogoBackground = 'transparent' | 'black';

export const LOGO_WIDTH = 162.22;
export const LOGO_HEIGHT = 134.68;

// Placement of the year, measured from the original 2022 artwork.
const DIGIT_SCALE = 6.617 / 800;
const DIGIT_ADVANCE = 880 * DIGIT_SCALE;
const YEAR_LEFT = 86.215 - 40 * DIGIT_SCALE;
const CENTURY_BASELINE = 37.594;
const YEAR_BASELINE = 77.027;

function digitPair(digits: string, baseline: number): string {
	return [...digits]
		.map((digit, i) => {
			const x = (YEAR_LEFT + i * DIGIT_ADVANCE).toFixed(3);
			const scale = DIGIT_SCALE.toFixed(6);
			return `<path transform="matrix(${scale} 0 0 -${scale} ${x} ${baseline})" d="${
				DIGIT_PATHS[Number(digit)]
			}"/>`;
		})
		.join('');
}

/** Builds a standalone SVG: black artwork when transparent, white artwork on black. */
export function buildNerdLogo(year: number, background: LogoBackground = 'transparent'): string {
	const digits = String(year);
	if (!/^\d{4}$/.test(digits)) {
		throw new Error(`Expected a four digit year, got ${year}`);
	}

	const onBlack = background === 'black';
	return (
		`<svg xmlns="http://www.w3.org/2000/svg" width="${LOGO_WIDTH}" height="${LOGO_HEIGHT}" viewBox="0 0 ${LOGO_WIDTH} ${LOGO_HEIGHT}">` +
		`<title>N.E.R.D. New England Robotics Derby ${digits}</title>` +
		(onBlack ? '<rect width="100%" height="100%" fill="#000"/>' : '') +
		`<g fill="${onBlack ? '#fff' : '#000'}" transform="matrix(1.3333 0 0 1.3333 -43.108 -4.66)">` +
		`<path d="${LOGO_PATH}"/>` +
		digitPair(digits.slice(0, 2), CENTURY_BASELINE) +
		digitPair(digits.slice(2), YEAR_BASELINE) +
		'</g></svg>'
	);
}
