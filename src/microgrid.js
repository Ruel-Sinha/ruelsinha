// The battery-charging rule from the microgrid controller, ported from charge_battery.cpp
// (github.com/Ruel-Sinha/wec-programming) line for line, so the demo on the project card runs the real rule.
// It also returns the numbers it worked out on the way, which the C++ keeps to itself, for the demo's caption.

export const GENERATOR_FAIL = 2;
export const BATTERY_MAX = 100;

// C++ integer division and static_cast<int> both drop the fraction.
const int = Math.trunc;

// One controller for one day. `state.hour` and `state.battery` belong to the caller, as the C++ globals do.
export function createController() {
	const state = { hour: 0, battery: 0, lectureDemand: Array(12).fill(0), nonLectureDemand: Array(12).fill(0) };

	// How much the generator should charge the battery by this hour.
	// `cloudyForecast` is the forecast for the next hour, `event` this hour's random event,
	// and `buildings` this hour's loads: [{ isLectureHall, load }].
	function chargeBattery(cloudyForecast, event, buildings) {
		const { hour, battery, lectureDemand, nonLectureDemand } = state;

		let numLectures = 0;
		let numNonLectures = 0;
		if (hour < 12) {
			for (const building of buildings) {
				if (building.isLectureHall) {
					lectureDemand[hour] += building.load;
					numLectures++;
				} else {
					nonLectureDemand[hour] += building.load;
					numNonLectures++;
				}
			}
		}

		if (event === GENERATOR_FAIL || hour === 23) {
			return { charge: 0, rule: event === GENERATOR_FAIL ? 'generator' : 'last' };
		}

		let needLecture = 0;
		let needNonLecture = 0;
		let rule;
		if (hour === 0) {
			// One reading so far: a straight line from it to 65 per building at hour 11.
			needLecture = lectureDemand[0] + int((65 * numLectures - lectureDemand[0]) / 11);
			needNonLecture = nonLectureDemand[0] + int((65 * numNonLectures - nonLectureDemand[0]) / 11);
			rule = 'first';
		} else if (hour < 12) {
			// The morning: carry on in a straight line from the last two readings.
			needLecture = 2 * lectureDemand[hour] - lectureDemand[hour - 1];
			needNonLecture = 2 * nonLectureDemand[hour] - nonLectureDemand[hour - 1];
			rule = 'line';
		} else if (hour < 23) {
			// After noon: the day mirrors the morning.
			needLecture = lectureDemand[23 - (hour + 1)];
			needNonLecture = nonLectureDemand[23 - (hour + 1)];
			rule = 'mirror';
		}

		let chargeTo;
		let solar = false;
		if (hour < 20 || (hour < 23 && cloudyForecast)) {
			chargeTo = needLecture + needNonLecture;
		} else if (needNonLecture < 200) {
			chargeTo = needLecture;
			solar = true;
		} else {
			chargeTo = needLecture + needNonLecture - 200;
			solar = true;
		}

		const base = chargeTo; // before the evening scaling and the battery's limit, for the demo's caption
		let chance = null;
		if (hour > 19) {
			const chanceBatteryUnneeded = 7 / 15; // chance that the grid is cheaper or there is a battery failure
			chance = 1 - Math.pow(chanceBatteryUnneeded, 24 - hour);
			chargeTo = int(chance * chargeTo);
		}

		chargeTo = Math.min(BATTERY_MAX, chargeTo);
		const charge = Math.max(0, chargeTo - battery);

		return { charge, chargeTo, base, needLecture, needNonLecture, chance, solar, rule, mirrorOf: 23 - (hour + 1) };
	}

	return { state, chargeBattery };
}
