"use client";

import React, { useMemo, useState, useId } from "react";
import { CalculatorShell } from "@/components/calculators/CalculatorShell";
import {
	NumberInputField,
	QuickAmountPresets,
	CalculatorActions,
} from "@/components/calculators/CalculatorInputs";
import {
	calculateMonthlySIP,
	downloadCSV,
	formatINR,
	numberToWordsINR,
} from "@/lib/calculators";

interface MonthlySipState {
	monthly: number;
	years: number;
	rate: number;
}

const DEFAULT_STATE: MonthlySipState = { monthly: 25000, years: 10, rate: 12 };
const MONTHLY_PRESETS = [5000, 10000, 25000, 50000];

export function MonthlySipCalculator() {
	const [form, setForm] = useState<MonthlySipState>(DEFAULT_STATE);
	const [applied, setApplied] = useState<MonthlySipState>(DEFAULT_STATE);

	const monthlyId = useId();
	const yearsId = useId();
	const rateId = useId();

	const result = useMemo(
		() => calculateMonthlySIP(applied.monthly, applied.years, applied.rate),
		[applied],
	);

	const handleCalculate = () => {
		const next = {
			monthly: Math.max(500, form.monthly),
			years: Math.max(1, Math.min(40, Math.floor(form.years))),
			rate: Math.max(0, Math.min(35, form.rate)),
		};
		setForm(next);
		setApplied(next);
	};

	const handleReset = () => {
		setForm(DEFAULT_STATE);
		setApplied(DEFAULT_STATE);
	};

	const handleExportCSV = () => {
		downloadCSV(
			"jr-finserv-monthly-sip-breakdown.csv",
			["Year", "Monthly SIP (INR)", "Total Invested (INR)", "Estimated Growth (INR)", "Estimated Value (INR)"],
			result.yearlyRows.map((row) => [
				row.year,
				Math.round(applied.monthly),
				Math.round(row.totalInvested),
				Math.round(row.estimatedGrowth),
				Math.round(row.estimatedValue),
			]),
		);
	};

	return (
		<CalculatorShell
			title="Monthly SIP Calculator"
			description="Calculate expected wealth growth on your monthly Systematic Investment Plans with instant year-wise breakdowns."
			breadcrumbName="Monthly SIP"
			inputsContent={
				<>
					<NumberInputField
						id={monthlyId}
						label="Monthly SIP Investment (₹)"
						value={form.monthly}
						onChange={(v) => setForm((p) => ({ ...p, monthly: v }))}
						min={500}
						step={500}
						prefix="₹"
						helperText={numberToWordsINR(form.monthly)}
					/>

					<QuickAmountPresets
						presets={MONTHLY_PRESETS}
						activeValue={form.monthly}
						onSelect={(amt) => setForm((p) => ({ ...p, monthly: amt }))}
					/>

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<NumberInputField
							id={yearsId}
							label="Investment Period (Years)"
							value={form.years}
							onChange={(v) => setForm((p) => ({ ...p, years: v }))}
							min={1}
							max={40}
						/>
						<NumberInputField
							id={rateId}
							label="Expected Return (% p.a.)"
							value={form.rate}
							onChange={(v) => setForm((p) => ({ ...p, rate: v }))}
							min={0}
							max={35}
							step={0.5}
							suffix="%"
						/>
					</div>

					<CalculatorActions onCalculate={handleCalculate} onReset={handleReset} />
				</>
			}
			heroLabel="Total Future Value"
			heroValue={formatINR(result.totalFutureValue)}
			heroSubtitle={`${applied.years} ${applied.years === 1 ? "Year" : "Years"} (${applied.years * 12} Months) | ${applied.rate}% p.a. assumed return`}
			primaryCardLabel="Total SIP Invested"
			primaryCardValue={formatINR(result.totalInvested)}
			secondaryCardLabel="Total Expected Growth"
			secondaryCardValue={formatINR(result.totalGrowth)}
			barPrimaryPct={result.investedPct}
			barPrimaryLabel="Invested"
			barSecondaryLabel="Growth"
			extraRows={[
				{ label: "Monthly Contribution", value: formatINR(applied.monthly) },
				{ label: "Total Installments", value: `${applied.years * 12} months` },
			]}
			tableColumns={[
				{ key: "year", label: "Year" },
				{ key: "monthly", label: "Monthly SIP", align: "right" },
				{ key: "totalInvested", label: "Total Invested", align: "right" },
				{ key: "estimatedGrowth", label: "Estimated Growth", align: "right" },
				{ key: "estimatedValue", label: "Estimated Value", align: "right", highlight: true },
			]}
			tableRows={result.yearlyRows.map((row) => ({
				year: row.year,
				monthly: row.extraCol ?? formatINR(applied.monthly),
				totalInvested: formatINR(row.totalInvested),
				estimatedGrowth: formatINR(row.estimatedGrowth),
				estimatedValue: formatINR(row.estimatedValue),
			}))}
			onExportCSV={handleExportCSV}
			assumptions={[
				"Assumes monthly SIP installments invested at the beginning of each month (annuity-due formula).",
				"Monthly compounding rate is calculated as expected annual return / 12.",
			]}
		/>
	);
}

