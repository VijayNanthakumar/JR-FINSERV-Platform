import type { Metadata } from "next";
import { CalculatorsDashboard } from "@/components/calculators/CalculatorsDashboard";
import { company } from "@/config/company";

export const metadata: Metadata = {
	title: `Investment Calculators | ${company.name}`,
	description:
		"Plan your mutual fund investments with JR FINSERV's Monthly SIP, Daily SIP, Lumpsum, SWP, STP, SIP Top-Up, and Goal-Based Lumpsum calculators.",
};

export default function InvestmentCalculatorsPage() {
	return <CalculatorsDashboard />;
}

