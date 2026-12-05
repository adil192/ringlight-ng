/**
 * @module ColorTemp
 * @description Converts a color temperature (K) into an RGB color.
 *
 * This implementation is based on Tanner Helland's pseudocode,
 * https://tannerhelland.com/2012/09/18/convert-temperature-rgb-algorithm-code.html,
 * distributed under the CC BY-SA 4.0 license
 * https://creativecommons.org/licenses/by-sa/4.0/.
 */

/**
 * Given a color temperature (in Kelvin), estimate an RGB equivalent.
 * @param temperature - Color temperature in Kelvin, typically between 3000K and 8000K.
 * @returns [R,G,B] - An RGB triple with each component in the range 0-1.
 */
export function color_from_temp(temperature: number): [number, number, number] {
	if (temperature <= 1.0) {
		// Legacy prefs had a range of 0-1: map to Kelvin.
		temperature = 3000 + temperature * 5000;
	}

	let red: number;
	if (temperature <= 6600) {
		red = 255;
	} else {
		red = 329.698727446 * Math.pow(temperature / 100 - 60, -0.1332047592);
	}

	let green: number;
	if (temperature <= 6600) {
		green = 99.4708025861 * Math.log(temperature / 100) - 161.1195681661;
	} else {
		green = 288.1221695283 * Math.pow(temperature / 100 - 60, -0.0755148492);
	}

	let blue: number;
	if (temperature >= 6600) {
		blue = 255;
	} else if (temperature <= 1900) {
		blue = 0;
	} else {
		blue = 138.5177312231 * Math.log(temperature / 100 - 10) - 305.0447927307;
	}

	red = Math.clamp(red, 0, 255);
	green = Math.clamp(green, 0, 255);
	blue = Math.clamp(blue, 0, 255);

	return [red / 255, green / 255, blue / 255];
}
