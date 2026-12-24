"use client";

import React from "react";
import Link from "next/link";
import {
	ArrowLeft,
	Printer,
	Download,
	AlertTriangle,
	Info,
} from "lucide-react";
import { CALCULATORS_BASE_PATH } from "@/lib/calculators";

export interface ResultMetricRow {
	label: string;
	value: string;
}

export interface TableColumn {
	key: string;
	label: string;
	align?: "left" | "right";
	highlight?: boolean;
}

export interface CalculatorShellProps {
	title: string;
	description: string;
	breadcrumbName: string;
	inputsTitle?: string;
	resultsTitle?: string;
	inputsContent: React.ReactNode;
	heroLabel: string;
	heroValue: string;
	heroSubtitle: string;
	primaryCardLabel: string;
	primaryCardValue: string;
	secondaryCardLabel: string;
	secondaryCardValue: string;
	barPrimaryPct: number;
	barPrimaryLabel: string;
	barSecondaryLabel: string;
	extraRows?: ResultMetricRow[];
	tableTitle?: string;
	tableColumns: TableColumn[];
	tableRows: Array<Record<string, string | number>>;
	onExportCSV: () => void;
	assumptions?: string[];
}

export function CalculatorShell({
	title,
	inputsTitle = "Investment Details",
	resultsTitle = "Investment Estimate",
	inputsContent,
	heroLabel,
	heroValue,
	heroSubtitle,
	primaryCardLabel,
	primaryCardValue,
	secondaryCardLabel,
	secondaryCardValue,
	barPrimaryPct,
	barPrimaryLabel,
	barSecondaryLabel,
	extraRows = [],
	tableTitle = "Year-Wise Investment Breakdown",
	tableColumns,
	tableRows,
	onExportCSV,
	assumptions = [],
}: CalculatorShellProps) {
	const safePct = Math.max(0, Math.min(100, Number.isFinite(barPrimaryPct) ? barPrimaryPct : 50));

	return (
		<div className="flex flex-col w-full bg-neutral-50/70">
			<section className="pt-[104px] md:pt-[116px] lg:pt-[184px] pb-10 sm:pb-14">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
					{/* Compact Back Navigation + Page Heading */}
					<div className="flex flex-col gap-3 border-b border-neutral-200/80 pb-4 print:hidden">
						<Link
							href={CALCULATORS_BASE_PATH}
							className="inline-flex items-center gap-2 self-start rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-navy-900 shadow-2xs transition-all hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
						>
							<ArrowLeft className="h-4 w-4 text-emerald-700" />
							<span>Back to Calculators</span>
						</Link>
						<h1 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
							{title}
						</h1>
					</div>

					{/* Print Header */}
					<div className="hidden print:block border-b border-neutral-300 pb-4 mb-2">
						<h1 className="font-display text-2xl font-bold text-navy-900">
							{title} — JR FINSERV
						</h1>
						<p className="text-xs text-neutral-600 mt-1">
							Generated on {new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
						</p>
					</div>

					{/* Desktop 2-Column Split (Input Left | Results Right) */}
					<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
						{/* Left Panel: Inputs */}
						<div className="lg:col-span-5 rounded-2xl border border-neutral-200/90 bg-white p-5 sm:p-7 shadow-[0_2px_14px_rgba(10,27,51,0.03)]">
							<h2 className="font-display text-lg sm:text-xl font-bold text-navy-900 mb-5 pb-3 border-b border-neutral-100">
								{inputsTitle}
							</h2>
							<div className="flex flex-col gap-4">{inputsContent}</div>
						</div>

						{/* Right Panel: Results */}
						<div className="lg:col-span-7 rounded-2xl border border-neutral-200/90 bg-white p-5 sm:p-7 shadow-[0_2px_14px_rgba(10,27,51,0.03)] flex flex-col gap-5">
							<h2 className="font-display text-lg sm:text-xl font-bold text-navy-900 pb-3 border-b border-neutral-100">
								{resultsTitle}
							</h2>

							{/* Dark Navy-Emerald Hero Result Box */}
							<div className="rounded-2xl bg-gradient-to-br from-navy-900 via-[#0C2F3A] to-[#064E3B] p-5 sm:p-6 text-white shadow-sm">
								<p className="text-xs font-medium text-emerald-100/90 uppercase tracking-wider">
									{heroLabel}
								</p>
								<p className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-white break-words">
									{heroValue}
								</p>
								<p className="mt-2 text-xs text-neutral-200/90">
									{heroSubtitle}
								</p>
							</div>

							{/* Primary & Secondary Metric Sub-Cards */}
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
								<div className="rounded-xl bg-neutral-50 border border-neutral-100 p-4">
									<p className="text-xs font-medium text-neutral-500">
										{primaryCardLabel}
									</p>
									<p className="mt-1 text-lg sm:text-xl font-bold text-navy-900 break-words">
										{primaryCardValue}
									</p>
								</div>
								<div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-4">
									<p className="text-xs font-medium text-emerald-800">
										{secondaryCardLabel}
									</p>
									<p className="mt-1 text-lg sm:text-xl font-bold text-emerald-700 break-words">
										{secondaryCardValue}
									</p>
								</div>
							</div>

							{/* Horizontal Stacked Proportion Bar */}
							<div className="flex flex-col gap-2">
								<div className="h-2.5 w-full overflow-hidden rounded-full bg-emerald-100 flex">
									<div
										className="h-full bg-navy-900 transition-all duration-300"
										style={{ width: `${safePct}%` }}
									/>
									<div
										className="h-full bg-emerald-500 transition-all duration-300"
										style={{ width: `${100 - safePct}%` }}
									/>
								</div>
								<div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-neutral-600">
									<span className="inline-flex items-center gap-1.5">
										<span className="h-2.5 w-2.5 rounded-full bg-navy-900" />
										{barPrimaryLabel} ({safePct.toFixed(1)}%)
									</span>
									<span className="inline-flex items-center gap-1.5">
										<span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
										{barSecondaryLabel} ({(100 - safePct).toFixed(1)}%)
									</span>
								</div>
							</div>

							{/* Optional Extra Metric Rows (e.g., Daily SIP summary stats) */}
							{extraRows.length > 0 && (
								<div className="divide-y divide-neutral-100 border-t border-b border-neutral-100">
									{extraRows.map((row) => (
										<div
											key={row.label}
											className="flex items-center justify-between gap-4 py-2.5 text-xs sm:text-sm"
										>
											<span className="text-neutral-600">{row.label}</span>
											<span className="font-semibold text-navy-900 text-right">
												{row.value}
											</span>
										</div>
									))}
								</div>
							)}

							{/* Action Buttons: Print / PDF & CSV Download */}
							<div className="flex flex-wrap items-center gap-3 pt-1 print:hidden">
								<button
									type="button"
									onClick={() => window.print()}
									className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-navy-900 transition-colors hover:border-navy-300 hover:bg-neutral-50 cursor-pointer"
								>
									<Printer className="h-4 w-4 text-navy-700" />
									<span>Print / Save as PDF</span>
								</button>
								<button
									type="button"
									onClick={onExportCSV}
									className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:border-emerald-300 hover:bg-emerald-100 cursor-pointer"
								>
									<Download className="h-4 w-4 text-emerald-700" />
									<span>CSV Download</span>
								</button>
							</div>
						</div>
					</div>

					{/* Full-Width Year-Wise Investment Breakdown Table */}
					<div className="rounded-2xl border border-neutral-200/90 bg-white p-5 sm:p-7 shadow-[0_2px_14px_rgba(10,27,51,0.03)]">
						<div className="flex flex-wrap items-center justify-between gap-2 mb-4">
							<h3 className="font-display text-lg sm:text-xl font-bold text-navy-900">
								{tableTitle}
							</h3>
							<span className="text-xs text-neutral-500">
								{tableRows.length} {tableRows.length === 1 ? "year" : "years"} shown
							</span>
						</div>

						<div className="overflow-x-auto -mx-2 px-2">
							<table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-sm">
								<thead>
									<tr className="bg-neutral-100/90 text-navy-900">
										{tableColumns.map((col) => (
											<th
												key={col.key}
												className={`px-3.5 py-3 font-semibold whitespace-nowrap first:rounded-l-lg last:rounded-r-lg ${
													col.align === "right" ? "text-right" : "text-left"
												}`}
											>
												{col.label}
											</th>
										))}
									</tr>
								</thead>
								<tbody className="divide-y divide-neutral-100">
									{tableRows.map((row, idx) => (
										<tr
											key={idx}
											className="hover:bg-neutral-50/80 transition-colors"
										>
											{tableColumns.map((col) => (
												<td
													key={col.key}
													className={`px-3.5 py-3 whitespace-nowrap ${
														col.align === "right" ? "text-right" : "text-left"
													} ${
														col.highlight
															? "font-bold text-emerald-700"
															: "font-medium text-navy-900"
													}`}
												>
													{row[col.key]}
												</td>
											))}
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</div>

					{/* Assumptions & Risk Disclaimer */}
					<div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 sm:p-5 flex flex-col gap-2.5 text-xs text-neutral-700 leading-relaxed">
						{assumptions.length > 0 && (
							<div className="flex flex-col gap-1">
								<p className="font-semibold text-navy-900 inline-flex items-center gap-1.5">
									<Info className="h-3.5 w-3.5 text-blue-700 shrink-0" />
									Calculation Assumptions
								</p>
								<ul className="list-disc pl-5 space-y-0.5 text-neutral-600">
									{assumptions.map((item, i) => (
										<li key={i}>{item}</li>
									))}
								</ul>
							</div>
						)}
						<p className="flex items-start gap-2 text-neutral-700">
							<AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
							<span>
								<strong>Disclaimer:</strong> Mutual fund investments are subject to
								market risks. Calculations shown here are strictly for illustrative
								and educational purposes based on assumed constant return rates.
								Actual returns are not guaranteed and may vary depending on market
								conditions, scheme expenses, taxes, and exit loads. Please consult
								a qualified financial advisor before investing.
							</span>
						</p>
					</div>
				</div>
			</section>
		</div>
	);
}

