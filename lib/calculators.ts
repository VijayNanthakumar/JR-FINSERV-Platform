export type CalculatorSlug =
	| "monthly-sip"
	| "daily-sip"
	| "lumpsum"
	| "swp"
	| "stp"
	| "sip-topup"
	| "goal-lumpsum";

export type CalculatorIconKey =
	| "calculator"
	| "calendar-clock"
	| "coins"
	| "repeat"
	| "arrow-right-left"
	| "trending-up"
	| "target";

export interface CalculatorMeta {
	slug: CalculatorSlug;
	title: string;
	shortName: string;
	description: string;
	badge: string;
	icon: CalculatorIconKey;
	href: string;
}

export const CALCULATORS_BASE_PATH = "/services/mutual-funds/calculators";

export const CALCULATOR_ITEMS: CalculatorMeta[] = [
	{
		slug: "monthly-sip",
		title: "Monthly SIP Calculator",
		shortName: "Monthly SIP",
		description: "Calculate expected returns on your monthly Systematic Investment Plans.",
		badge: "Monthly Savings",
		icon: "calculator",
		href: `${CALCULATORS_BASE_PATH}/monthly-sip`,
	},
	{
		slug: "daily-sip",
		title: "Daily SIP Calculator",
		shortName: "Daily SIP",
		description: "Estimate wealth growth with daily SIPs across bank working days or calendar schedules.",
		badge: "Daily Discipline",
		icon: "calendar-clock",
		href: `${CALCULATORS_BASE_PATH}/daily-sip`,
	},
	{
		slug: "lumpsum",
		title: "Lumpsum Calculator",
		shortName: "Lumpsum",
		description: "Calculate expected wealth growth on one-time lump sum investments.",
		badge: "One-Time",
		icon: "coins",
		href: `${CALCULATORS_BASE_PATH}/lumpsum`,
	},
	{
		slug: "swp",
		title: "SWP Calculator",
		shortName: "SWP",
		description: "Calculate regular monthly income and remaining balance via Systematic Withdrawal.",
		badge: "Monthly Income",
		icon: "repeat",
		href: `${CALCULATORS_BASE_PATH}/swp`,
	},
	{
		slug: "stp",
		title: "STP Calculator",
		shortName: "STP",
		description: "Calculate returns when systematically transferring funds from liquid to equity.",
		badge: "Fund Transfer",
		icon: "arrow-right-left",
		href: `${CALCULATORS_BASE_PATH}/stp`,
	},
	{
		slug: "sip-topup",
		title: "SIP Top-Up Calculator",
		shortName: "SIP Top-Up",
		description: "Calculate returns with annual step-up increases in your monthly SIP.",
		badge: "Annual Step-Up",
		icon: "trending-up",
		href: `${CALCULATORS_BASE_PATH}/sip-topup`,
	},
	{
		slug: "goal-lumpsum",
		title: "Goal-Based Lumpsum Calculator",
		shortName: "Goal Lumpsum",
		description: "Calculate the exact one-time investment needed to achieve your target goal.",
		badge: "Goal Planning",
		icon: "target",
		href: `${CALCULATORS_BASE_PATH}/goal-lumpsum`,
	},
];

// ---------------------------------------------------------------------------
// Formatting & Export Helpers
// ---------------------------------------------------------------------------

export function formatINR(val: number): string {
	if (!Number.isFinite(val)) return "₹0";
	return new Intl.NumberFormat("en-IN", {
		style: "currency",
		currency: "INR",
		maximumFractionDigits: 0,
	}).format(Math.round(val));
}

export function formatNumberIN(val: number): string {
	if (!Number.isFinite(val)) return "0";
	return new Intl.NumberFormat("en-IN", {
		maximumFractionDigits: 0,
	}).format(Math.round(val));
}

export function numberToWordsINR(amount: number): string {
	if (!amount || !Number.isFinite(amount)) return "";
	if (amount >= 10000000) {
		return `(${(amount / 10000000).toFixed(2)} Crores)`;
	}
	if (amount >= 100000) {
		return `(${(amount / 100000).toFixed(2)} Lakhs)`;
	}
	if (amount >= 1000) {
		return `(${(amount / 1000).toFixed(1)} Thousand)`;
	}
	return "";
}

export function formatDateDisplay(isoDate: string): string {
	const parsed = parseISODate(isoDate);
	if (!parsed) return isoDate;
	return parsed.toLocaleDateString("en-GB", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	});
}

export function getTodayISO(): string {
	const now = new Date();
	const y = now.getFullYear();
	const m = String(now.getMonth() + 1).padStart(2, "0");
	const d = String(now.getDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

export function parseISODate(value: string): Date | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
	if (!match) return null;
	const year = Number(match[1]);
	const month = Number(match[2]) - 1;
	const day = Number(match[3]);
	const date = new Date(year, month, day);
	if (
		date.getFullYear() !== year ||
		date.getMonth() !== month ||
		date.getDate() !== day
	) {
		return null;
	}
	return date;
}

export function toISODate(date: Date): string {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, "0");
	const d = String(date.getDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

export function downloadCSV(
	filename: string,
	headers: string[],
	rows: Array<Array<string | number>>,
): void {
	const escapeCell = (cell: string | number) => {
		const str = String(cell);
		if (str.includes(",") || str.includes('"') || str.includes("\n")) {
			return `"${str.replace(/"/g, '""')}"`;
		}
		return str;
	};

	const csvLines = [
		headers.map(escapeCell).join(","),
		...rows.map((row) => row.map(escapeCell).join(",")),
	];
	const blob = new Blob([`\uFEFF${csvLines.join("\r\n")}`], {
		type: "text/csv;charset=utf-8;",
	});
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.setAttribute("download", filename);
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	URL.revokeObjectURL(url);
}

// ---------------------------------------------------------------------------
// Shared Result Types
// ---------------------------------------------------------------------------

export interface StandardYearlyRow {
	year: number;
	totalInvested: number;
	estimatedGrowth: number;
	estimatedValue: number;
	extraCol?: string;
}

export interface StandardCalculationResult {
	totalInvested: number;
	totalGrowth: number;
	totalFutureValue: number;
	investedPct: number;
	growthPct: number;
	yearlyRows: StandardYearlyRow[];
}

// ---------------------------------------------------------------------------
// 1. Monthly SIP Calculator (reuses MutualFundCalculatorsSection.tsx formula)
// ---------------------------------------------------------------------------

export function calculateMonthlySIP(
	monthlyAmount: number,
	years: number,
	annualRate: number,
): StandardCalculationResult {
	const monthly = Math.max(0, monthlyAmount);
	const safeYears = Math.max(1, Math.floor(years));
	const i = Math.max(0, annualRate) / 12 / 100;
	const n = safeYears * 12;

	const calcFV = (months: number) => {
		if (i === 0) return monthly * months;
		return monthly * (((Math.pow(1 + i, months) - 1) / i) * (1 + i));
	};

	const totalInvested = monthly * n;
	const totalFutureValue = calcFV(n);
	const totalGrowth = Math.max(0, totalFutureValue - totalInvested);

	const yearlyRows: StandardYearlyRow[] = [];
	for (let yr = 1; yr <= safeYears; yr++) {
		const months = yr * 12;
		const invested = monthly * months;
		const value = calcFV(months);
		yearlyRows.push({
			year: yr,
			totalInvested: invested,
			estimatedGrowth: Math.max(0, value - invested),
			estimatedValue: value,
			extraCol: formatINR(monthly),
		});
	}

	return {
		totalInvested,
		totalGrowth,
		totalFutureValue,
		investedPct: totalFutureValue > 0 ? (totalInvested / totalFutureValue) * 100 : 50,
		growthPct: totalFutureValue > 0 ? (totalGrowth / totalFutureValue) * 100 : 50,
		yearlyRows,
	};
}

// ---------------------------------------------------------------------------
// 2. Daily SIP Calculator (calendar-based daily compounding)
// ---------------------------------------------------------------------------

export type DailySipDayMode =
	| "bank-working-days"
	| "mon-fri"
	| "mon-sat"
	| "all-days";

export interface DailySipInput {
	dailyAmount: number;
	annualReturnRate: number;
	stepUpPercent: number;
	years: number;
	additionalMonths: number;
	startDate: string; // YYYY-MM-DD
	dayMode: DailySipDayMode;
	customHolidays: string[]; // YYYY-MM-DD[]
}

export interface DailySipYearlyRow {
	year: number;
	sipDays: number;
	dailySip: number;
	totalInvested: number;
	estimatedValue: number;
}

export interface DailySipResult {
	totalInvested: number;
	estimatedGain: number;
	totalFutureValue: number;
	investedPct: number;
	growthPct: number;
	totalInstallments: number;
	skippedDays: number;
	firstYearAvgMonthly: number;
	endDateISO: string;
	yearlyRows: DailySipYearlyRow[];
}

export const DAILY_SIP_MODE_OPTIONS: Array<{
	value: DailySipDayMode;
	label: string;
	helperText: string;
}> = [
	{
		value: "bank-working-days",
		label: "Bank Working Days",
		helperText:
			"Bank rule: 2nd & 4th Saturdays, all Sundays, and national holidays (26 Jan, 15 Aug, 2 Oct) excluded.",
	},
	{
		value: "mon-fri",
		label: "Monday to Friday",
		helperText: "Excludes all Saturdays and Sundays.",
	},
	{
		value: "mon-sat",
		label: "Monday to Saturday",
		helperText: "Excludes all Sundays only.",
	},
	{
		value: "all-days",
		label: "All Calendar Days",
		helperText: "Includes every day of the week (except custom holidays added below).",
	},
];

function isSecondOrFourthSaturday(date: Date): boolean {
	if (date.getDay() !== 6) return false;
	const weekOfMonth = Math.ceil(date.getDate() / 7);
	return weekOfMonth === 2 || weekOfMonth === 4;
}

function isIndianNationalHoliday(date: Date): boolean {
	const month = date.getMonth() + 1;
	const day = date.getDate();
	return (
		(month === 1 && day === 26) || // Republic Day
		(month === 8 && day === 15) || // Independence Day
		(month === 10 && day === 2) // Gandhi Jayanti
	);
}

function isSipEligibleDay(
	date: Date,
	dayMode: DailySipDayMode,
	holidaySet: Set<string>,
): boolean {
	const iso = toISODate(date);
	if (holidaySet.has(iso)) return false;

	const dow = date.getDay();
	switch (dayMode) {
		case "bank-working-days":
			if (dow === 0) return false;
			if (isSecondOrFourthSaturday(date)) return false;
			if (isIndianNationalHoliday(date)) return false;
			return true;
		case "mon-fri":
			return dow !== 0 && dow !== 6;
		case "mon-sat":
			return dow !== 0;
		case "all-days":
			return true;
	}
}

function addMonthsClamped(date: Date, months: number): Date {
	const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
	const targetMonth = d.getMonth() + months;
	const targetDay = d.getDate();
	d.setDate(1);
	d.setMonth(targetMonth);
	const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
	d.setDate(Math.min(targetDay, maxDay));
	return d;
}

export function calculateDailySIP(input: DailySipInput): DailySipResult {
	const baseDaily = Math.max(0, input.dailyAmount);
	const rate = Math.max(0, input.annualReturnRate);
	const stepUp = Math.max(0, input.stepUpPercent);
	const totalMonths = Math.max(
		1,
		Math.floor(input.years) * 12 + Math.floor(input.additionalMonths),
	);

	const start = parseISODate(input.startDate) ?? new Date();
	const startDateNormalized = new Date(
		start.getFullYear(),
		start.getMonth(),
		start.getDate(),
	);
	const exclusiveEnd = addMonthsClamped(startDateNormalized, totalMonths);
	const inclusiveEnd = new Date(
		exclusiveEnd.getFullYear(),
		exclusiveEnd.getMonth(),
		exclusiveEnd.getDate() - 1,
	);

	const holidaySet = new Set(
		input.customHolidays.map((h) => h.trim()).filter((h) => Boolean(parseISODate(h))),
	);

	// Effective daily compounding rate derived from annual effective rate
	const dailyRate = rate > 0 ? Math.pow(1 + rate / 100, 1 / 365) - 1 : 0;

	let balance = 0;
	let cumulativeInvested = 0;
	let totalInstallments = 0;
	let skippedDays = 0;
	let firstYearInvested = 0;

	const yearlyRows: DailySipYearlyRow[] = [];
	let currentYearIndex = 0;
	let nextYearBoundary = addMonthsClamped(startDateNormalized, 12);
	let currentYearDailyAmount = baseDaily;
	let yearSipDays = 0;

	const cursor = new Date(startDateNormalized.getTime());

	while (cursor <= inclusiveEnd) {
		// Advance anniversary year if reached
		if (cursor >= nextYearBoundary) {
			yearlyRows.push({
				year: currentYearIndex + 1,
				sipDays: yearSipDays,
				dailySip: currentYearDailyAmount,
				totalInvested: cumulativeInvested,
				estimatedValue: balance,
			});
			currentYearIndex += 1;
			nextYearBoundary = addMonthsClamped(startDateNormalized, (currentYearIndex + 1) * 12);
			currentYearDailyAmount = currentYearDailyAmount * (1 + stepUp / 100);
			yearSipDays = 0;
		}

		// Daily compounding on existing balance, then add eligible installment at end of day
		balance = balance * (1 + dailyRate);
		if (isSipEligibleDay(cursor, input.dayMode, holidaySet)) {
			balance += currentYearDailyAmount;
			cumulativeInvested += currentYearDailyAmount;
			totalInstallments += 1;
			yearSipDays += 1;
			if (currentYearIndex === 0) {
				firstYearInvested += currentYearDailyAmount;
			}
		} else {
			skippedDays += 1;
		}

		cursor.setDate(cursor.getDate() + 1);
	}

	// Push final partial or full year
	if (yearSipDays > 0 || yearlyRows.length === 0) {
		yearlyRows.push({
			year: currentYearIndex + 1,
			sipDays: yearSipDays,
			dailySip: currentYearDailyAmount,
			totalInvested: cumulativeInvested,
			estimatedValue: balance,
		});
	}

	const firstYearMonths = Math.min(12, totalMonths);
	const firstYearAvgMonthly = firstYearMonths > 0 ? firstYearInvested / firstYearMonths : 0;
	const estimatedGain = Math.max(0, balance - cumulativeInvested);

	return {
		totalInvested: cumulativeInvested,
		estimatedGain,
		totalFutureValue: balance,
		investedPct: balance > 0 ? (cumulativeInvested / balance) * 100 : 50,
		growthPct: balance > 0 ? (estimatedGain / balance) * 100 : 50,
		totalInstallments,
		skippedDays,
		firstYearAvgMonthly,
		endDateISO: toISODate(inclusiveEnd),
		yearlyRows,
	};
}

// ---------------------------------------------------------------------------
// 3. Lumpsum Calculator (reuses MutualFundCalculatorsSection.tsx formula)
// ---------------------------------------------------------------------------

export function calculateLumpsum(
	amount: number,
	years: number,
	annualRate: number,
): StandardCalculationResult {
	const principal = Math.max(0, amount);
	const safeYears = Math.max(1, Math.floor(years));
	const r = Math.max(0, annualRate) / 100;

	const totalFutureValue = principal * Math.pow(1 + r, safeYears);
	const totalGrowth = Math.max(0, totalFutureValue - principal);

	const yearlyRows: StandardYearlyRow[] = [];
	for (let yr = 1; yr <= safeYears; yr++) {
		const value = principal * Math.pow(1 + r, yr);
		yearlyRows.push({
			year: yr,
			totalInvested: principal,
			estimatedGrowth: Math.max(0, value - principal),
			estimatedValue: value,
		});
	}

	return {
		totalInvested: principal,
		totalGrowth,
		totalFutureValue,
		investedPct: totalFutureValue > 0 ? (principal / totalFutureValue) * 100 : 50,
		growthPct: totalFutureValue > 0 ? (totalGrowth / totalFutureValue) * 100 : 50,
		yearlyRows,
	};
}

// ---------------------------------------------------------------------------
// 4. SWP Calculator (reuses MutualFundCalculatorsSection.tsx formula)
// ---------------------------------------------------------------------------

export interface SwpYearlyRow {
	year: number;
	yearlyWithdrawn: number;
	totalWithdrawn: number;
	remainingBalance: number;
}

export interface SwpCalculationResult {
	initialCorpus: number;
	totalWithdrawn: number;
	remainingBalance: number;
	investedPct: number;
	withdrawnPct: number;
	yearlyRows: SwpYearlyRow[];
}

export function calculateSWP(
	initialInvestment: number,
	monthlyWithdrawal: number,
	years: number,
	annualRate: number,
): SwpCalculationResult {
	const corpus = Math.max(0, initialInvestment);
	const safeYears = Math.max(1, Math.floor(years));
	const i = Math.max(0, annualRate) / 12 / 100;
	const monthly = Math.max(0, monthlyWithdrawal);

	let balance = corpus;
	let totalWithdrawn = 0;
	const yearlyRows: SwpYearlyRow[] = [];

	for (let yr = 1; yr <= safeYears; yr++) {
		let yearlyWithdrawn = 0;
		for (let month = 0; month < 12; month++) {
			balance = balance * (1 + i);
			const withdrawal = Math.min(balance, monthly);
			balance -= withdrawal;
			totalWithdrawn += withdrawal;
			yearlyWithdrawn += withdrawal;
		}
		yearlyRows.push({
			year: yr,
			yearlyWithdrawn,
			totalWithdrawn,
			remainingBalance: Math.max(0, balance),
		});
	}

	const finalBalance = Math.max(0, balance);
	const totalValue = totalWithdrawn + finalBalance;

	return {
		initialCorpus: corpus,
		totalWithdrawn,
		remainingBalance: finalBalance,
		investedPct: totalValue > 0 ? (corpus / totalValue) * 100 : 50,
		withdrawnPct: totalValue > 0 ? (totalWithdrawn / totalValue) * 100 : 50,
		yearlyRows,
	};
}

// ---------------------------------------------------------------------------
// 5. STP Calculator (reuses MutualFundCalculatorsSection.tsx formula)
// ---------------------------------------------------------------------------

export interface StpYearlyRow {
	year: number;
	sourceBalance: number;
	targetBalance: number;
	consolidatedValue: number;
}

export interface StpCalculationResult {
	initialSourceAmount: number;
	totalGrowth: number;
	totalConsolidated: number;
	sourceRemaining: number;
	targetFinal: number;
	investedPct: number;
	growthPct: number;
	yearlyRows: StpYearlyRow[];
}

export function calculateSTP(
	sourceAmount: number,
	monthlyTransfer: number,
	years: number,
	sourceRate: number,
	targetRate: number,
): StpCalculationResult {
	const initial = Math.max(0, sourceAmount);
	const transferAmt = Math.max(0, monthlyTransfer);
	const safeYears = Math.max(1, Math.floor(years));
	const iSource = Math.max(0, sourceRate) / 12 / 100;
	const iTarget = Math.max(0, targetRate) / 12 / 100;

	let sourceBal = initial;
	let targetBal = 0;
	const yearlyRows: StpYearlyRow[] = [];

	for (let yr = 1; yr <= safeYears; yr++) {
		for (let m = 0; m < 12; m++) {
			sourceBal = sourceBal * (1 + iSource);
			const transfer = Math.min(sourceBal, transferAmt);
			sourceBal -= transfer;
			targetBal = (targetBal + transfer) * (1 + iTarget);
		}
		yearlyRows.push({
			year: yr,
			sourceBalance: Math.max(0, sourceBal),
			targetBalance: Math.max(0, targetBal),
			consolidatedValue: Math.max(0, sourceBal + targetBal),
		});
	}

	const totalConsolidated = sourceBal + targetBal;
	const totalGrowth = Math.max(0, totalConsolidated - initial);

	return {
		initialSourceAmount: initial,
		totalGrowth,
		totalConsolidated,
		sourceRemaining: Math.max(0, sourceBal),
		targetFinal: Math.max(0, targetBal),
		investedPct: totalConsolidated > 0 ? (initial / totalConsolidated) * 100 : 50,
		growthPct: totalConsolidated > 0 ? (totalGrowth / totalConsolidated) * 100 : 50,
		yearlyRows,
	};
}

// ---------------------------------------------------------------------------
// 6. SIP Top-Up Calculator (reuses MutualFundCalculatorsSection.tsx formula)
// ---------------------------------------------------------------------------

export function calculateSIPTopUp(
	initialMonthly: number,
	stepUpPercent: number,
	years: number,
	annualRate: number,
): StandardCalculationResult {
	const safeYears = Math.max(1, Math.floor(years));
	const i = Math.max(0, annualRate) / 12 / 100;
	const stepUp = Math.max(0, stepUpPercent);

	let currentMonthly = Math.max(0, initialMonthly);
	let totalInvested = 0;
	let fv = 0;
	const yearlyRows: StandardYearlyRow[] = [];

	for (let yr = 0; yr < safeYears; yr++) {
		const monthlyForYear = currentMonthly;
		for (let m = 0; m < 12; m++) {
			totalInvested += currentMonthly;
			fv = (fv + currentMonthly) * (1 + i);
		}
		yearlyRows.push({
			year: yr + 1,
			totalInvested,
			estimatedGrowth: Math.max(0, fv - totalInvested),
			estimatedValue: fv,
			extraCol: formatINR(monthlyForYear),
		});
		currentMonthly = currentMonthly * (1 + stepUp / 100);
	}

	const totalGrowth = Math.max(0, fv - totalInvested);

	return {
		totalInvested,
		totalGrowth,
		totalFutureValue: fv,
		investedPct: fv > 0 ? (totalInvested / fv) * 100 : 50,
		growthPct: fv > 0 ? (totalGrowth / fv) * 100 : 50,
		yearlyRows,
	};
}

// ---------------------------------------------------------------------------
// 7. Goal-Based Lumpsum Calculator (reuses MutualFundCalculatorsSection.tsx formula)
// ---------------------------------------------------------------------------

export function calculateGoalLumpsum(
	targetGoal: number,
	years: number,
	annualRate: number,
): StandardCalculationResult {
	const goal = Math.max(0, targetGoal);
	const safeYears = Math.max(1, Math.floor(years));
	const r = Math.max(0, annualRate) / 100;

	const requiredLumpsum = goal / Math.pow(1 + r, safeYears);
	const estimatedGrowth = Math.max(0, goal - requiredLumpsum);

	const yearlyRows: StandardYearlyRow[] = [];
	for (let yr = 1; yr <= safeYears; yr++) {
		const value = requiredLumpsum * Math.pow(1 + r, yr);
		yearlyRows.push({
			year: yr,
			totalInvested: requiredLumpsum,
			estimatedGrowth: Math.max(0, value - requiredLumpsum),
			estimatedValue: value,
		});
	}

	return {
		totalInvested: requiredLumpsum,
		totalGrowth: estimatedGrowth,
		totalFutureValue: goal,
		investedPct: goal > 0 ? (requiredLumpsum / goal) * 100 : 50,
		growthPct: goal > 0 ? (estimatedGrowth / goal) * 100 : 50,
		yearlyRows,
	};
}
