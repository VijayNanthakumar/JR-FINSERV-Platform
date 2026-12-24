"use client";

import React, { useMemo, useState, useId } from "react";
import { CalculatorShell } from "@/components/calculators/CalculatorShell";
import {
	NumberInputField,
	QuickAmountPresets,
	CalculatorActions,
} from "@/components/calculators/CalculatorInputs";
import {
	calculateGoalLumpsum,
	downloadCSV,
	formatINR,
	numberToWordsINR,
} from "@/lib/calculators";

interface GoalLumpsumState {
	targetGoal: number;
	years: number;
	rate: number;
}

const DEFAULT_STATE: GoalLumpsumState = {
	targetGoal: 5000000,
	years: 15,
	rate: 12,
};
const GOAL_PRESETS = [1000000, 2500000, 5000000, 10000000];

export function GoalLumpsumCalculator() {
	const [form, setForm] = useState<GoalLumpsumState>(DEFAULT_STATE);
	const [applied, setApplied] = useState<GoalLumpsumState>(DEFAULT_STATE);

	const targetGoalId = useId();
	const yearsId = useId();
	const rateId = useId();

	const result = useMemo(
		() => calculateGoalLumpsum(applied.targetGoal, applied.years, applied.rate),
		[applied],
	);

	const handleCalculate = () => {
		const next = {
			targetGoal: Math.max(10000, form.targetGoal),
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
			"jr-finserv-goal-lumpsum-breakdown.csv",
			["Year", "Required Lumpsum (INR)", "Estimated Growth (INR)", "Projected Value (INR)"],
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
			title="Goal-Based Lumpsum Calculator"
			description="Find the exact one-time investment needed today to reach your target financial goal within your chosen time horizon."
			breadcrumbName="Goal-Based Lumpsum"
			inputsContent={
				<>
					<NumberInputField
						id={targetGoalId}
						label="Target Financial Goal (₹)"
						value={form.targetGoal}
						onChange={(v) => setForm((p) => ({ ...p, targetGoal: v }))}
						min={10000}
						step={50000}
						prefix="₹"
						helperText={numberToWordsINR(form.targetGoal)}
					/>

					<QuickAmountPresets
						presets={GOAL_PRESETS}
						activeValue={form.targetGoal}
						onSelect={(amt) => setForm((p) => ({ ...p, targetGoal: amt }))}
					/>

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<NumberInputField
							id={yearsId}
							label="Time Horizon (Years)"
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
			heroLabel="Required One-Time Investment"
			heroValue={formatINR(result.totalInvested)}
			heroSubtitle={`To reach ${formatINR(applied.targetGoal)} in ${applied.years} ${applied.years === 1 ? "Year" : "Years"} at ${applied.rate}% p.a.`}
			primaryCardLabel="Target Financial Goal"
			primaryCardValue={formatINR(result.totalFutureValue)}
			secondaryCardLabel="Expected Returns Growth"
			secondaryCardValue={formatINR(result.totalGrowth)}
			barPrimaryPct={result.investedPct}
			barPrimaryLabel="Required Investment"
			barSecondaryLabel="Expected Growth"
			tableColumns={[
				{ key: "year", label: "Year" },
				{ key: "totalInvested", label: "Initial Investment", align: "right" },
				{ key: "estimatedGrowth", label: "Estimated Growth", align: "right" },
				{ key: "estimatedValue", label: "Projected Value", align: "right", highlight: true },
			]}
			tableRows={result.yearlyRows.map((row) => ({
				year: row.year,
				totalInvested: formatINR(row.totalInvested),
				estimatedGrowth: formatINR(row.estimatedGrowth),
				estimatedValue: formatINR(row.estimatedValue),
			}))}
			onExportCSV={handleExportCSV}
			assumptions={[
				"Uses present-value discounting: Required Lumpsum = Target Goal ÷ (1 + r)^t.",
				"Assumes annual compounding and does not account for inflation or taxes.",
			]}
		/>
	);
}

