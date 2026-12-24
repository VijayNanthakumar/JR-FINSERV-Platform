"use client";

import React, { useMemo, useState, useId } from "react";
import { CalculatorShell } from "@/components/calculators/CalculatorShell";
import {
	NumberInputField,
	QuickAmountPresets,
	CalculatorActions,
} from "@/components/calculators/CalculatorInputs";
import {
	calculateSWP,
	downloadCSV,
	formatINR,
	numberToWordsINR,
} from "@/lib/calculators";

interface SwpState {
	investment: number;
	withdrawal: number;
	years: number;
	rate: number;
}

const DEFAULT_STATE: SwpState = {
	investment: 1000000,
	withdrawal: 8000,
	years: 10,
	rate: 9,
};
const CORPUS_PRESETS = [500000, 1000000, 2500000, 5000000];

export function SwpCalculator() {
	const [form, setForm] = useState<SwpState>(DEFAULT_STATE);
	const [applied, setApplied] = useState<SwpState>(DEFAULT_STATE);

	const investmentId = useId();
	const withdrawalId = useId();
	const yearsId = useId();
	const rateId = useId();

	const result = useMemo(
		() =>
			calculateSWP(
				applied.investment,
				applied.withdrawal,
				applied.years,
				applied.rate,
			),
		[applied],
	);

	const handleCalculate = () => {
		const next = {
			investment: Math.max(10000, form.investment),
			withdrawal: Math.max(500, form.withdrawal),
			years: Math.max(1, Math.min(40, Math.floor(form.years))),
			rate: Math.max(0, Math.min(30, form.rate)),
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
			"jr-finserv-swp-breakdown.csv",
			["Year", "Yearly Withdrawn (INR)", "Cumulative Withdrawn (INR)", "Remaining Balance (INR)"],
			result.yearlyRows.map((row) => [
				row.year,
				Math.round(row.yearlyWithdrawn),
				Math.round(row.totalWithdrawn),
				Math.round(row.remainingBalance),
			]),
		);
	};

	return (
		<CalculatorShell
			title="SWP Calculator"
			description="Estimate your regular monthly income and remaining mutual fund corpus through a Systematic Withdrawal Plan."
			breadcrumbName="SWP"
			inputsContent={
				<>
					<NumberInputField
						id={investmentId}
						label="Initial Principal Corpus (₹)"
						value={form.investment}
						onChange={(v) => setForm((p) => ({ ...p, investment: v }))}
						min={10000}
						step={50000}
						prefix="₹"
						helperText={numberToWordsINR(form.investment)}
					/>

					<QuickAmountPresets
						presets={CORPUS_PRESETS}
						activeValue={form.investment}
						onSelect={(amt) => setForm((p) => ({ ...p, investment: amt }))}
					/>

					<NumberInputField
						id={withdrawalId}
						label="Monthly Withdrawal (₹)"
						value={form.withdrawal}
						onChange={(v) => setForm((p) => ({ ...p, withdrawal: v }))}
						min={500}
						step={1000}
						prefix="₹"
					/>

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<NumberInputField
							id={yearsId}
							label="Withdrawal Period (Years)"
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
							max={30}
							step={0.5}
							suffix="%"
						/>
					</div>

					<CalculatorActions onCalculate={handleCalculate} onReset={handleReset} />
				</>
			}
			heroLabel="Remaining Corpus Balance"
			heroValue={formatINR(result.remainingBalance)}
			heroSubtitle={`${applied.years} ${applied.years === 1 ? "Year" : "Years"} | ${formatINR(applied.withdrawal)}/month withdrawal | ${applied.rate}% p.a.`}
			primaryCardLabel="Initial Principal Corpus"
			primaryCardValue={formatINR(result.initialCorpus)}
			secondaryCardLabel="Total SWP Amount Withdrawn"
			secondaryCardValue={formatINR(result.totalWithdrawn)}
			barPrimaryPct={100 - result.withdrawnPct}
			barPrimaryLabel="Remaining Corpus"
			barSecondaryLabel="Withdrawn"
			extraRows={[
				{ label: "Planned Monthly Withdrawal", value: formatINR(applied.withdrawal) },
				{ label: "Total Withdrawal Months", value: `${applied.years * 12} months` },
			]}
			tableColumns={[
				{ key: "year", label: "Year" },
				{ key: "yearlyWithdrawn", label: "Withdrawn in Year", align: "right" },
				{ key: "totalWithdrawn", label: "Total Withdrawn", align: "right" },
				{ key: "remainingBalance", label: "Remaining Balance", align: "right", highlight: true },
			]}
			tableRows={result.yearlyRows.map((row) => ({
				year: row.year,
				yearlyWithdrawn: formatINR(row.yearlyWithdrawn),
				totalWithdrawn: formatINR(row.totalWithdrawn),
				remainingBalance: formatINR(row.remainingBalance),
			}))}
			onExportCSV={handleExportCSV}
			assumptions={[
				"Each month, the balance compounds at (annual return / 12) before deducting the scheduled withdrawal.",
				"If the corpus runs lower than the planned monthly withdrawal, only the remaining balance is withdrawn.",
			]}
		/>
	);
}
