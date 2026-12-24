"use client";

import React, { useMemo, useState, useId } from "react";
import { CalculatorShell } from "@/components/calculators/CalculatorShell";
import {
	NumberInputField,
	QuickAmountPresets,
	CalculatorActions,
} from "@/components/calculators/CalculatorInputs";
import {
	calculateLumpsum,
	downloadCSV,
	formatINR,
	numberToWordsINR,
} from "@/lib/calculators";

interface LumpsumState {
	amount: number;
	years: number;
	rate: number;
}

const DEFAULT_STATE: LumpsumState = { amount: 500000, years: 10, rate: 12 };
const LUMPSUM_PRESETS = [100000, 250000, 500000, 1000000];

export function LumpsumCalculator() {
	const [form, setForm] = useState<LumpsumState>(DEFAULT_STATE);
	const [applied, setApplied] = useState<LumpsumState>(DEFAULT_STATE);

	const amountId = useId();
	const yearsId = useId();
	const rateId = useId();

	const result = useMemo(
		() => calculateLumpsum(applied.amount, applied.years, applied.rate),
		[applied],
	);

	const handleCalculate = () => {
		const next = {
			amount: Math.max(1000, form.amount),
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
			"jr-finserv-lumpsum-breakdown.csv",
			["Year", "Principal Invested (INR)", "Estimated Growth (INR)", "Estimated Value (INR)"],
			result.yearlyRows.map((row) => [
				row.year,
				Math.round(row.totalInvested),
				Math.round(row.estimatedGrowth),
				Math.round(row.estimatedValue),
			]),
		);
	};

	return (
		<CalculatorShell
			title="Lumpsum Calculator"
			description="Calculate expected wealth growth on one-time lump sum mutual fund investments over your target horizon."
			breadcrumbName="Lumpsum"
			inputsContent={
				<>
					<NumberInputField
						id={amountId}
						label="One-Time Investment (₹)"
						value={form.amount}
						onChange={(v) => setForm((p) => ({ ...p, amount: v }))}
						min={1000}
						step={5000}
						prefix="₹"
						helperText={numberToWordsINR(form.amount)}
					/>

					<QuickAmountPresets
						presets={LUMPSUM_PRESETS}
						activeValue={form.amount}
						onSelect={(amt) => setForm((p) => ({ ...p, amount: amt }))}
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
			heroLabel="Estimated Future Corpus"
			heroValue={formatINR(result.totalFutureValue)}
			heroSubtitle={`${applied.years} ${applied.years === 1 ? "Year" : "Years"} | ${applied.rate}% p.a. compounded annually`}
			primaryCardLabel="Total One-Time Investment"
			primaryCardValue={formatINR(result.totalInvested)}
			secondaryCardLabel="Total Wealth Growth"
			secondaryCardValue={formatINR(result.totalGrowth)}
			barPrimaryPct={result.investedPct}
			barPrimaryLabel="Invested"
			barSecondaryLabel="Growth"
			tableColumns={[
				{ key: "year", label: "Year" },
				{ key: "totalInvested", label: "Principal Invested", align: "right" },
				{ key: "estimatedGrowth", label: "Estimated Growth", align: "right" },
				{ key: "estimatedValue", label: "Estimated Value", align: "right", highlight: true },
			]}
			tableRows={result.yearlyRows.map((row) => ({
				year: row.year,
				totalInvested: formatINR(row.totalInvested),
				estimatedGrowth: formatINR(row.estimatedGrowth),
				estimatedValue: formatINR(row.estimatedValue),
			}))}
			onExportCSV={handleExportCSV}
			assumptions={[
				"Assumes annual compounding: Future Value = Principal × (1 + r)^t.",
				"Does not deduct taxes, exit loads, or scheme expense ratios.",
			]}
		/>
	);
}

