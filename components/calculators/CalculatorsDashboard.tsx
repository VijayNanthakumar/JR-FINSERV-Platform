"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CALCULATOR_ITEMS } from "@/lib/calculators";
import { CalculatorIcon } from "@/components/calculators/CalculatorIcons";

export function CalculatorsDashboard() {
	return (
		<div className="flex flex-col w-full bg-neutral-50/70">
			<section className="pt-[104px] md:pt-[116px] lg:pt-[184px] pb-12 sm:pb-16">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-7">
					{/* Compact Page Heading + Back Link */}
					<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/80 pb-5">
						<div className="flex flex-col gap-1">
							<Link
								href="/services/mutual-funds"
								className="inline-flex items-center gap-1.5 self-start text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800 transition-colors mb-1"
							>
								<ArrowLeft className="h-4 w-4" />
								<span>Back to Mutual Funds</span>
							</Link>
							<h1 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
								Investment Calculators
							</h1>
						</div>
					</div>

					{/* Responsive Card Grid (3 Desktop | 2 Tablet | 1 Mobile) */}
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
						{CALCULATOR_ITEMS.map((calc) => (
							<Link
								key={calc.slug}
								href={calc.href}
								className="group flex flex-col justify-between rounded-2xl border border-neutral-200/90 bg-white p-6 shadow-[0_2px_12px_rgba(10,27,51,0.03)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-[0_14px_30px_rgba(10,27,51,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
							>
								<div className="flex flex-col gap-3">
									{/* Top Title & Badge */}
									<div className="flex items-start justify-between gap-3">
										<h3 className="font-display text-lg font-bold text-navy-900 group-hover:text-emerald-700 transition-colors leading-snug">
											{calc.title}
										</h3>
										<span className="shrink-0 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
											{calc.badge}
										</span>
									</div>

									{/* Short Description */}
									<p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed min-h-[38px]">
										{calc.description}
									</p>
								</div>

								{/* Bottom Row: Icon Left + Green Try Now Button Right */}
								<div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between gap-4">
									<div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-navy-100 bg-navy-100/50 text-navy-800 transition-all duration-300 group-hover:scale-105 group-hover:border-emerald-200 group-hover:bg-emerald-50 group-hover:text-emerald-700">
										<CalculatorIcon icon={calc.icon} className="h-7 w-7 stroke-[1.75]" />
									</div>

									<span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-all duration-200 group-hover:bg-emerald-700">
										<span>Try Now</span>
										<ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
									</span>
								</div>
							</Link>
						))}
					</div>

					{/* Disclaimer */}
					<p className="text-xs text-neutral-500 text-center max-w-3xl mx-auto leading-relaxed">
						All calculations are for illustrative purposes based on user-entered
						assumptions. Mutual fund investments are subject to market risks and
						returns are not guaranteed.
					</p>
				</div>
			</section>
		</div>
	);
}

