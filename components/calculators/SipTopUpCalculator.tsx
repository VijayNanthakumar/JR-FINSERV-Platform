"use client";

import React, { useMemo, useState, useId } from "react";
import { CalculatorShell } from "@/components/calculators/CalculatorShell";
import {
	NumberInputField,
	QuickAmountPresets,
	CalculatorActions,
} from "@/components/calculators/CalculatorInputs";
import {
	calculateSIPTopUp,
	downloadCSV,
	formatINR,
	numberToWordsINR,
} from "@/lib/calculators";

interface SipTopUpState {
	monthly: number;
	stepUp: number;
	years: number;
	rate: number;
}

const DEFAULT_STATE: SipTopUpState = {
	monthly: 20000,
	stepUp: 10,
	years: 10,
	rate: 12,
};
const TOPUP_PRESETS = [5000, 10000, 20000, 50000];

export function SipTopUpCalculator() {
	const [form, setForm] = useState<SipTopUpState>(DEFAULT_STATE);
	const [applied, setApplied] = useState<SipTopUpState>(DEFAULT_STATE);

	const monthlyId = useId();
	const stepUpId = useId();
	const yearsId = useId();
	const rateId = useId();

	const result = useMemo(
		() =>
			calculateSIPTopUp(
				applied.monthly,
				applied.stepUp,
				applied.years,
				applied.rate,
			),
		[applied],
	);

	const handleCalculate = () => {
		const next = {
			monthly: Math.max(500, form.monthly),
			stepUp: Math.max(0, Math.min(100, form.stepUp)),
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
			"jr-finserv-sip-topup-breakdown.csv",
			["Year", "Monthly SIP (INR)", "Total Invested (INR)", "Estimated Growth (INR)", "Estimated Value (INR)"],
			result.yearlyRows.map((row) => [
				row.year,
				row.extraCol?.replace(/[^\d]/g, "") ?? "",
				Math.round(row.totalInvested),
				Math.round(row.estimatedGrowth),
				Math.round(row.estimatedValue),
			]),
		);
	};

	return (
		<CalculatorShell
			title="SIP Top-Up Calculator"
			description="Calculate how increasing your monthly SIP every year by a fixed percentage accelerates long-term wealth creation."
			breadcrumbName="SIP Top-Up"
			inputsContent={
				<>
					<NumberInputField
						id={monthlyId}
						label="Initial Monthly SIP (₹)"
						value={form.monthly}
						onChange={(v) => setForm((p) => ({ ...p, monthly: v }))}
						min={500}
						step={500}
						prefix="₹"
						helperText={numberToWordsINR(form.monthly)}
					/>

					<QuickAmountPresets
						presets={TOPUP_PRESETS}
						activeValue={form.monthly}
						onSelect={(amt) => setForm((p) => ({ ...p, monthly: amt }))}
					/>

					<NumberInputField
						id={stepUpId}
						label="Annual Top-Up Step-Up (% per year)"
						value={form.stepUp}
						onChange={(v) => setForm((p) => ({ ...p, stepUp: v }))}
						min={0}
						max={100}
						step={1}
						suffix="%"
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
			heroLabel="Total Accumulated Corpus"
			heroValue={formatINR(result.totalFutureValue)}
			heroSubtitle={`${applied.years} ${applied.years === 1 ? "Year" : "Years"} | ${applied.stepUp}% annual step-up | ${applied.rate}% p.a.`}
			primaryCardLabel="Total Step-Up Amount Invested"
			primaryCardValue={formatINR(result.totalInvested)}
			secondaryCardLabel="Total Accelerated Growth"
			secondaryCardValue={formatINR(result.totalGrowth)}
			barPrimaryPct={result.investedPct}
			barPrimaryLabel="Invested"
			barSecondaryLabel="Growth"
			extraRows={[
				{ label: "Starting Monthly SIP", value: formatINR(applied.monthly) },
				{ label: "Annual Step-Up Rate", value: `${applied.stepUp}%` },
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
				monthly: row.extraCol ?? "",
				totalInvested: formatINR(row.totalInvested),
				estimatedGrowth: formatINR(row.estimatedGrowth),
				estimatedValue: formatINR(row.estimatedValue),
			}))}
			onExportCSV={handleExportCSV}
			assumptions={[
				"Monthly SIP contribution increases by the selected annual step-up percentage after every 12 months.",
				"Each installment is invested at the start of the month and compounded at (expected annual return / 12).",
			]}
		/>
	);
}

