"use client";

import React from "react";
import { RotateCcw, Calculator } from "lucide-react";
import { formatINR } from "@/lib/calculators";

interface NumberInputFieldProps {
	id: string;
	label: string;
	value: number;
	onChange: (value: number) => void;
	min?: number;
	max?: number;
	step?: number;
	prefix?: string;
	suffix?: string;
	helperText?: string;
}

export function NumberInputField({
	id,
	label,
	value,
	onChange,
	min = 0,
	max,
	step = 1,
	prefix,
	suffix,
	helperText,
}: NumberInputFieldProps) {
	return (
		<div className="flex flex-col gap-1.5">
			<label
				htmlFor={id}
				className="text-xs sm:text-[13px] font-semibold text-navy-900 leading-snug"
			>
				{label}
			</label>
			<div className="relative flex items-center">
				{prefix && (
					<span className="pointer-events-none absolute left-3.5 text-sm font-semibold text-neutral-500">
						{prefix}
					</span>
				)}
				<input
					id={id}
					type="number"
					min={min}
					max={max}
					step={step}
					value={Number.isFinite(value) ? value : 0}
					onChange={(e) => {
						const parsed = Number(e.target.value);
						onChange(Number.isFinite(parsed) ? parsed : 0);
					}}
					className={`w-full rounded-xl border border-neutral-200 bg-neutral-50/70 py-2.5 text-sm font-semibold text-navy-900 transition-colors focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 ${
						prefix ? "pl-8 pr-3.5" : suffix ? "pl-3.5 pr-9" : "px-3.5"
					}`}
				/>
				{suffix && (
					<span className="pointer-events-none absolute right-3.5 text-xs font-semibold text-neutral-500">
						{suffix}
					</span>
				)}
			</div>
			{helperText && (
				<span className="text-[11px] text-neutral-500 leading-snug">
					{helperText}
				</span>
			)}
		</div>
	);
}

interface QuickAmountPresetsProps {
	presets: number[];
	activeValue: number;
	onSelect: (amount: number) => void;
	formatter?: (amount: number) => string;
}

export function QuickAmountPresets({
	presets,
	activeValue,
	onSelect,
	formatter = formatINR,
}: QuickAmountPresetsProps) {
	return (
		<div className="flex flex-wrap gap-2">
			{presets.map((amount) => {
				const isActive = Math.round(activeValue) === amount;
				return (
					<button
						key={amount}
						type="button"
						onClick={() => onSelect(amount)}
						className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer ${
							isActive
								? "border-emerald-700 bg-emerald-700 text-white shadow-xs"
								: "border-emerald-100 bg-emerald-50/70 text-emerald-800 hover:border-emerald-300 hover:bg-emerald-100/70"
						}`}
					>
						{formatter(amount)}
					</button>
				);
			})}
		</div>
	);
}

interface CalculatorActionsProps {
	onCalculate: () => void;
	onReset: () => void;
}

export function CalculatorActions({
	onCalculate,
	onReset,
}: CalculatorActionsProps) {
	return (
		<div className="flex flex-wrap items-center gap-3 pt-2">
			<button
				type="button"
				onClick={onCalculate}
				className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 cursor-pointer"
			>
				<Calculator className="h-4 w-4" />
				<span>Calculate</span>
			</button>
			<button
				type="button"
				onClick={onReset}
				className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-navy-900 transition-colors hover:bg-neutral-50 hover:border-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-600 focus-visible:ring-offset-2 cursor-pointer"
			>
				<RotateCcw className="h-4 w-4" />
				<span>Reset</span>
			</button>
		</div>
	);
}

