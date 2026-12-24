"use client";

import React, { useMemo, useState, useId } from "react";
import { ChevronDown, ChevronUp, Plus, X } from "lucide-react";
import { CalculatorShell } from "@/components/calculators/CalculatorShell";
import {
	NumberInputField,
	QuickAmountPresets,
	CalculatorActions,
} from "@/components/calculators/CalculatorInputs";
import {
	calculateDailySIP,
	DAILY_SIP_MODE_OPTIONS,
	downloadCSV,
	formatDateDisplay,
	formatINR,
	formatNumberIN,
	getTodayISO,
	type DailySipDayMode,
	type DailySipInput,
} from "@/lib/calculators";

const DAILY_PRESETS = [100, 200, 500, 1000];

function createDefaultInput(): DailySipInput {
	return {
		dailyAmount: 100,
		annualReturnRate: 12,
		stepUpPercent: 0,
		years: 10,
		additionalMonths: 0,
		startDate: getTodayISO(),
		dayMode: "bank-working-days",
		customHolidays: [],
	};
}

export function DailySipCalculator() {
	const [form, setForm] = useState<DailySipInput>(() => createDefaultInput());
	const [applied, setApplied] = useState<DailySipInput>(() => createDefaultInput());
	const [holidaysOpen, setHolidaysOpen] = useState(false);
	const [holidayDraft, setHolidayDraft] = useState("");

	const dailyAmountId = useId();
	const rateId = useId();
	const stepUpId = useId();
	const yearsId = useId();
	const monthsId = useId();
	const startDateId = useId();
	const dayModeId = useId();
	const holidayInputId = useId();

	const result = useMemo(() => calculateDailySIP(applied), [applied]);

	const activeModeInfo =
		DAILY_SIP_MODE_OPTIONS.find((m) => m.value === form.dayMode) ??
		DAILY_SIP_MODE_OPTIONS[0];

	const updateField = <K extends keyof DailySipInput>(
		key: K,
		value: DailySipInput[K],
	) => {
		setForm((prev) => ({ ...prev, [key]: value }));
	};

	const handleAddHoliday = () => {
		const trimmed = holidayDraft.trim();
		if (!trimmed) return;
		if (!form.customHolidays.includes(trimmed)) {
			setForm((prev) => ({
				...prev,
				customHolidays: [...prev.customHolidays, trimmed].sort(),
			}));
		}
		setHolidayDraft("");
	};

	const handleRemoveHoliday = (date: string) => {
		setForm((prev) => ({
			...prev,
			customHolidays: prev.customHolidays.filter((d) => d !== date),
		}));
	};

	const handleCalculate = () => {
		const normalized: DailySipInput = {
			...form,
			dailyAmount: Math.max(10, form.dailyAmount),
			annualReturnRate: Math.max(0, Math.min(50, form.annualReturnRate)),
			stepUpPercent: Math.max(0, Math.min(100, form.stepUpPercent)),
			years: Math.max(0, Math.min(50, Math.floor(form.years))),
			additionalMonths: Math.max(0, Math.min(11, Math.floor(form.additionalMonths))),
		};
		if (normalized.years === 0 && normalized.additionalMonths === 0) {
			normalized.years = 1;
		}
		setForm(normalized);
		setApplied(normalized);
	};

	const handleReset = () => {
		const defaults = createDefaultInput();
		setForm(defaults);
		setApplied(defaults);
		setHolidayDraft("");
	};

	const durationLabel = [
		applied.years > 0 ? `${applied.years} ${applied.years === 1 ? "Year" : "Years"}` : "",
		applied.additionalMonths > 0
			? `${applied.additionalMonths} ${applied.additionalMonths === 1 ? "Month" : "Months"}`
			: "",
	]
		.filter(Boolean)
		.join(" ");

	const handleExportCSV = () => {
		downloadCSV(
			"jr-finserv-daily-sip-breakdown.csv",
			["Year", "SIP Days", "Daily SIP (INR)", "Total Invested (INR)", "Estimated Value (INR)"],
			result.yearlyRows.map((row) => [
				row.year,
				row.sipDays,
				Math.round(row.dailySip),
				Math.round(row.totalInvested),
				Math.round(row.estimatedValue),
			]),
		);
	};

	return (
		<CalculatorShell
			title="Daily SIP Calculator"
			description="Plan daily mutual fund investments with calendar-based daily compounding, bank working day schedules, 2nd & 4th Saturday exclusions, annual step-up, and custom holidays."
			breadcrumbName="Daily SIP"
			inputsTitle="Investment Details"
			resultsTitle="Investment Estimate"
			inputsContent={
				<>
					<NumberInputField
						id={dailyAmountId}
						label="Daily Investment (₹)"
						value={form.dailyAmount}
						onChange={(v) => updateField("dailyAmount", v)}
						min={10}
						step={50}
						prefix="₹"
					/>

					<QuickAmountPresets
						presets={DAILY_PRESETS}
						activeValue={form.dailyAmount}
						onSelect={(amt) => updateField("dailyAmount", amt)}
					/>

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<NumberInputField
							id={rateId}
							label="Expected Annual Return (%)"
							value={form.annualReturnRate}
							onChange={(v) => updateField("annualReturnRate", v)}
							min={0}
							max={50}
							step={0.5}
							suffix="%"
						/>
						<NumberInputField
							id={stepUpId}
							label="Annual SIP Step-Up (%)"
							value={form.stepUpPercent}
							onChange={(v) => updateField("stepUpPercent", v)}
							min={0}
							max={100}
							step={1}
							suffix="%"
						/>
					</div>

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<NumberInputField
							id={yearsId}
							label="Investment Duration (Years)"
							value={form.years}
							onChange={(v) => updateField("years", v)}
							min={0}
							max={50}
							step={1}
						/>
						<NumberInputField
							id={monthsId}
							label="Additional Months"
							value={form.additionalMonths}
							onChange={(v) => updateField("additionalMonths", v)}
							min={0}
							max={11}
							step={1}
						/>
					</div>

					<div className="flex flex-col gap-1.5">
						<label
							htmlFor={startDateId}
							className="text-xs sm:text-[13px] font-semibold text-navy-900"
						>
							Start Date
						</label>
						<input
							id={startDateId}
							type="date"
							value={form.startDate}
							onChange={(e) => updateField("startDate", e.target.value)}
							className="w-full rounded-xl border border-neutral-200 bg-neutral-50/70 px-3.5 py-2.5 text-sm font-semibold text-navy-900 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
						/>
					</div>

					<div className="flex flex-col gap-1.5">
						<label
							htmlFor={dayModeId}
							className="text-xs sm:text-[13px] font-semibold text-navy-900"
						>
							SIP Investment Days
						</label>
						<select
							id={dayModeId}
							value={form.dayMode}
							onChange={(e) =>
								updateField("dayMode", e.target.value as DailySipDayMode)
							}
							className="w-full rounded-xl border border-neutral-200 bg-neutral-50/70 px-3.5 py-2.5 text-sm font-semibold text-navy-900 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
						>
							{DAILY_SIP_MODE_OPTIONS.map((opt) => (
								<option key={opt.value} value={opt.value}>
									{opt.label}
								</option>
							))}
						</select>
						<span className="text-[11px] text-neutral-500 leading-snug">
							{activeModeInfo.helperText}
						</span>
					</div>

					{/* Collapsible Custom Bank Holidays */}
					<div className="border-t border-neutral-100 pt-3">
						<button
							type="button"
							onClick={() => setHolidaysOpen((prev) => !prev)}
							className="flex w-full items-center justify-between text-left text-xs sm:text-[13px] font-semibold text-navy-900 hover:text-emerald-700 transition-colors cursor-pointer"
						>
							<span>
								Additional Bank Holidays
								{form.customHolidays.length > 0 && (
									<span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
										{form.customHolidays.length}
									</span>
								)}
							</span>
							{holidaysOpen ? (
								<ChevronUp className="h-4 w-4 text-neutral-500" />
							) : (
								<ChevronDown className="h-4 w-4 text-neutral-500" />
							)}
						</button>

						{holidaysOpen && (
							<div className="mt-3 flex flex-col gap-2.5">
								<div className="flex gap-2">
									<label htmlFor={holidayInputId} className="sr-only">
										Select custom holiday date
									</label>
									<input
										id={holidayInputId}
										type="date"
										value={holidayDraft}
										onChange={(e) => setHolidayDraft(e.target.value)}
										className="flex-1 rounded-xl border border-neutral-200 bg-neutral-50/70 px-3 py-2 text-xs font-medium text-navy-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
									/>
									<button
										type="button"
										onClick={handleAddHoliday}
										className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
									>
										<Plus className="h-3.5 w-3.5" />
										Add
									</button>
								</div>

								{form.customHolidays.length === 0 ? (
									<p className="text-[11px] text-neutral-500">
										No custom holidays added yet. Add specific dates to exclude from SIP installments.
									</p>
								) : (
									<div className="flex flex-wrap gap-1.5">
										{form.customHolidays.map((date) => (
											<span
												key={date}
												className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-medium text-navy-900"
											>
												{formatDateDisplay(date)}
												<button
													type="button"
													onClick={() => handleRemoveHoliday(date)}
													aria-label={`Remove holiday ${date}`}
													className="text-neutral-400 hover:text-red-600 cursor-pointer"
												>
													<X className="h-3 w-3" />
												</button>
											</span>
										))}
									</div>
								)}
							</div>
						)}
					</div>

					<CalculatorActions onCalculate={handleCalculate} onReset={handleReset} />
				</>
			}
			heroLabel="Estimated Future Value"
			heroValue={formatINR(result.totalFutureValue)}
			heroSubtitle={`${durationLabel} | ${applied.annualReturnRate}% p.a. assumed return${applied.stepUpPercent > 0 ? ` | ${applied.stepUpPercent}% annual step-up` : ""}`}
			primaryCardLabel="Total Invested"
			primaryCardValue={formatINR(result.totalInvested)}
			secondaryCardLabel="Estimated Gain / Loss"
			secondaryCardValue={formatINR(result.estimatedGain)}
			barPrimaryPct={result.investedPct}
			barPrimaryLabel="Invested"
			barSecondaryLabel="Estimated Gain"
			extraRows={[
				{
					label: "Total SIP Installments",
					value: formatNumberIN(result.totalInstallments),
				},
				{
					label: "Skipped Days",
					value: formatNumberIN(result.skippedDays),
				},
				{
					label: "First-Year Avg. Monthly Investment",
					value: formatINR(result.firstYearAvgMonthly),
				},
				{
					label: "Calculation End Date",
					value: formatDateDisplay(result.endDateISO),
				},
			]}
			tableTitle="Year-Wise Investment Breakdown"
			tableColumns={[
				{ key: "year", label: "Year" },
				{ key: "sipDays", label: "SIP Days", align: "right" },
				{ key: "dailySip", label: "Daily SIP", align: "right" },
				{ key: "totalInvested", label: "Total Invested", align: "right" },
				{
					key: "estimatedValue",
					label: "Estimated Value",
					align: "right",
					highlight: true,
				},
			]}
			tableRows={result.yearlyRows.map((row) => ({
				year: row.year,
				sipDays: formatNumberIN(row.sipDays),
				dailySip: formatINR(row.dailySip),
				totalInvested: formatINR(row.totalInvested),
				estimatedValue: formatINR(row.estimatedValue),
			}))}
			onExportCSV={handleExportCSV}
			assumptions={[
				"Uses calendar-based daily compounding with an effective daily rate derived from (1 + annual return)^(1/365) - 1.",
				"In Bank Working Days mode, all Sundays, 2nd & 4th Saturdays, fixed national holidays (26 Jan, 15 Aug, 2 Oct), and any custom holidays you add are excluded.",
				"Existing balance compounds daily before adding each eligible installment; annual step-up applies on each investment anniversary.",
			]}
		/>
	);
}
