"use client";

import React, { useMemo, useState, useId } from "react";
import { CalculatorShell } from "@/components/calculators/CalculatorShell";
import {
	NumberInputField,
	QuickAmountPresets,
	CalculatorActions,
} from "@/components/calculators/CalculatorInputs";
import {
	calculateSTP,
	downloadCSV,
	formatINR,
	numberToWordsINR,
} from "@/lib/calculators";

interface StpState {
	sourceAmount: number;
	monthlyTransfer: number;
	years: number;
	sourceRate: number;
	targetRate: number;
}

const DEFAULT_STATE: StpState = {
	sourceAmount: 1000000,
	monthlyTransfer: 20000,
	years: 5,
	sourceRate: 6,
	targetRate: 12,
};
const SOURCE_PRESETS = [500000, 1000000, 2500000, 5000000];

export function StpCalculator() {
	const [form, setForm] = useState<StpState>(DEFAULT_STATE);
	const [applied, setApplied] = useState<StpState>(DEFAULT_STATE);

	const sourceAmountId = useId();
	const monthlyTransferId = useId();
	const yearsId = useId();
	const sourceRateId = useId();
	const targetRateId = useId();

	const result = useMemo(
		() =>
			calculateSTP(
				applied.sourceAmount,
				applied.monthlyTransfer,
				applied.years,
				applied.sourceRate,
				applied.targetRate,
			),
		[applied],
	);

	const handleCalculate = () => {
		const next = {
			sourceAmount: Math.max(10000, form.sourceAmount),
			monthlyTransfer: Math.max(500, form.monthlyTransfer),
			years: Math.max(1, Math.min(30, Math.floor(form.years))),
			sourceRate: Math.max(0, Math.min(25, form.sourceRate)),
			targetRate: Math.max(0, Math.min(35, form.targetRate)),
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
			"jr-finserv-stp-breakdown.csv",
			["Year", "Source Balance (INR)", "Target Balance (INR)", "Consolidated Value (INR)"],
			result.yearlyRows.map((row) => [
				row.year,
				Math.round(row.sourceBalance),
				Math.round(row.targetBalance),
				Math.round(row.consolidatedValue),
			]),
		);
	};

	return (
		<CalculatorShell
			title="STP Calculator"
			description="Estimate returns when systematically transferring funds each month from a source (liquid/debt) fund to a target (equity) fund."
			breadcrumbName="STP"
			inputsContent={
				<>
					<NumberInputField
						id={sourceAmountId}
						label="Source Fund Initial Amount (₹)"
						value={form.sourceAmount}
						onChange={(v) => setForm((p) => ({ ...p, sourceAmount: v }))}
						min={10000}
						step={50000}
						prefix="₹"
						helperText={numberToWordsINR(form.sourceAmount)}
					/>

					<QuickAmountPresets
						presets={SOURCE_PRESETS}
						activeValue={form.sourceAmount}
						onSelect={(amt) => setForm((p) => ({ ...p, sourceAmount: amt }))}
					/>

					<NumberInputField
						id={monthlyTransferId}
						label="Monthly Transfer Amount (₹)"
						value={form.monthlyTransfer}
						onChange={(v) => setForm((p) => ({ ...p, monthlyTransfer: v }))}
						min={500}
						step={1000}
						prefix="₹"
					/>

					<div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
						<NumberInputField
							id={yearsId}
							label="Years"
							value={form.years}
							onChange={(v) => setForm((p) => ({ ...p, years: v }))}
							min={1}
							max={30}
						/>
						<NumberInputField
							id={sourceRateId}
							label="Source Rate (%)"
							value={form.sourceRate}
							onChange={(v) => setForm((p) => ({ ...p, sourceRate: v }))}
							min={0}
							max={25}
							step={0.5}
							suffix="%"
						/>
						<NumberInputField
							id={targetRateId}
							label="Target Rate (%)"
							value={form.targetRate}
							onChange={(v) => setForm((p) => ({ ...p, targetRate: v }))}
							min={0}
							max={35}
							step={0.5}
							suffix="%"
						/>
					</div>

					<CalculatorActions onCalculate={handleCalculate} onReset={handleReset} />
				</>
			}
			heroLabel="Total Consolidated Portfolio Value"
			heroValue={formatINR(result.totalConsolidated)}
			heroSubtitle={`${applied.years} ${applied.years === 1 ? "Year" : "Years"} | Source ${applied.sourceRate}% p.a. → Target ${applied.targetRate}% p.a.`}
			primaryCardLabel="Initial Transferring Fund"
			primaryCardValue={formatINR(result.initialSourceAmount)}
			secondaryCardLabel="Net Yield & Growth"
			secondaryCardValue={formatINR(result.totalGrowth)}
			barPrimaryPct={result.investedPct}
			barPrimaryLabel="Initial Fund"
			barSecondaryLabel="Net Growth"
			extraRows={[
				{ label: "Remaining Source Fund Balance", value: formatINR(result.sourceRemaining) },
				{ label: "Accumulated Target Fund Balance", value: formatINR(result.targetFinal) },
			]}
			tableColumns={[
				{ key: "year", label: "Year" },
				{ key: "sourceBalance", label: "Source Balance", align: "right" },
				{ key: "targetBalance", label: "Target Balance", align: "right" },
				{ key: "consolidatedValue", label: "Consolidated Value", align: "right", highlight: true },
			]}
			tableRows={result.yearlyRows.map((row) => ({
				year: row.year,
				sourceBalance: formatINR(row.sourceBalance),
				targetBalance: formatINR(row.targetBalance),
				consolidatedValue: formatINR(row.consolidatedValue),
			}))}
			onExportCSV={handleExportCSV}
			assumptions={[
				"Each month, the source balance compounds at (source rate / 12), transfers the fixed amount to the target fund, and the target balance compounds at (target rate / 12).",
				"If the source fund balance drops below the scheduled transfer amount, only the available balance is transferred.",
			]}
		/>
	);
}

