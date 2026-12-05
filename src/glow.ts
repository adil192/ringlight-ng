import Cairo from 'cairo';
import { color_from_temp } from './color_temp.js';

/** The glow size as a fraction of the screen size. */
export const GLOW_FRACTION = { small: 1 / 16, medium: 2 / 16, large: 3 / 16 } as const;

/**
 * Rendering time is O(n^2) in the long dimension,
 * so render no larger than RENDER_MAX pixels and let the GPU scale it up.
 *
 * For a 1080p screen, this is 1/2 resolution for 1/4 of the work.
 */
export const RENDER_MAX = 1024;
const CURSOR_MASK_RADIUS = 200;

function glowWidth(width: number, height: number, size: keyof typeof GLOW_FRACTION) {
	return Math.min(width, height) * (GLOW_FRACTION[size] ?? GLOW_FRACTION.medium);
}

/** Easing function from https://easings.net/#easeInOutQuad */
function easeInOutQuad(x: number): number {
	return x < 0.5 ? 2 * x * x : 1 - Math.pow(2 - 2 * x, 2) / 2;
}

/**
 * Draws a glow around the 4 edges of the screen.
 *
 * @param context The Cairo context to paint onto.
 * @param width The width of the area to paint.
 * @param height The height of the area to paint.
 * @param r The red component of the glow color, between 0 and 1.
 * @param g The green component of the glow color, between 0 and 1.
 * @param b The blue component of the glow color, between 0 and 1.
 * @param alpha The alpha (opacity) of the glow, between 0 and 1.
 * @param glowWidth The width/size of the glow band in pixels.
 */
function drawEdges(
	context: Cairo.Context,
	width: number,
	height: number,
	r: number,
	g: number,
	b: number,
	alpha: number,
	glowWidth: number,
) {
	context.setOperator(Cairo.Operator.OVER);
	// Create a path with two rounded rectangles such that the band in between is filled.
	const appendRoundedRectangle = (x: number, y: number, w: number, h: number, radius: number) => {
		const r = Math.min(radius, w / 2, h / 2);
		context.moveTo(x + r, y);
		context.lineTo(x + w - r, y);
		context.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
		context.lineTo(x + w, y + h - r);
		context.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
		context.lineTo(x + r, y + h);
		context.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
		context.lineTo(x, y + r);
		context.arc(x + r, y + r, r, Math.PI, (3 * Math.PI) / 2);
		context.closePath();
	};

	const outerMargin = 1;
	const innerRadius = glowWidth / 2;

	context.newPath();
	// outer rrect
	appendRoundedRectangle(
		outerMargin,
		outerMargin,
		width - 2 * outerMargin,
		height - 2 * outerMargin,
		innerRadius + glowWidth,
	);
	// inner rrect
	appendRoundedRectangle(
		glowWidth,
		glowWidth,
		width - 2 * glowWidth,
		height - 2 * glowWidth,
		innerRadius,
	);
	context.setFillRule(Cairo.FillRule.EVEN_ODD);
	context.setSourceRGBA(r, g, b, alpha);
	context.fill();
	context.setFillRule(Cairo.FillRule.WINDING);
}

/** Cuts out a circular hole around the cursor position. */
function drawCursorMask(context: Cairo.Context, x: number, y: number) {
	const gradient = new Cairo.RadialGradient(x, y, 0, x, y, CURSOR_MASK_RADIUS);
	for (let x = 0; x <= 8; ++x) {
		const t = x / 8;
		const alpha = 1 - easeInOutQuad(t);
		gradient.addColorStopRGBA(t, 0, 0, 0, alpha);
	}

	context.setOperator(Cairo.Operator.DEST_OUT);
	context.setSource(gradient);
	context.arc(x, y, CURSOR_MASK_RADIUS, 0, 2 * Math.PI);
	context.fill();
	context.setOperator(Cairo.Operator.OVER);
}

/**
 * Paint the glow onto `context`, which is assumed to cover `width` x `height`.
 *
 * @param context The Cairo context to paint onto.
 * @param width The width of the area to paint.
 * @param height The height of the area to paint.
 * @param pointer_x The current mouse X position as a fraction of the screen width, or null if unknown.
 * @param pointer_y The current mouse Y position as a fraction of the screen height, or null if unknown.
 * @param state The state of the glow { brightness, colorTemp, glowSize }.
 */
export function drawGlow(
	context: Cairo.Context,
	width: number,
	height: number,
	pointer_x: number | null,
	pointer_y: number | null,
	state: { brightness: number; colorTemp: number; glowSize: keyof typeof GLOW_FRACTION },
) {
	context.setOperator(Cairo.Operator.SOURCE);
	context.setSourceRGBA(0, 0, 0, 0);
	context.paint();

	const [r, g, b] = color_from_temp(state.colorTemp);
	const glowWidthPx = glowWidth(width, height, state.glowSize);

	context.setOperator(Cairo.Operator.OVER);
	drawEdges(context, width, height, r, g, b, state.brightness, glowWidthPx);

	if (
		pointer_x !== null
		&& pointer_x >= 0
		&& pointer_x <= 1
		&& pointer_y !== null
		&& pointer_y >= 0
		&& pointer_y <= 1
	) {
		drawCursorMask(context, pointer_x * width, pointer_y * height);
	}
}
