import type { Metadata } from "next";
import { DailySipCalculator } from "@/components/calculators/DailySipCalculator";
import { company } from "@/config/company";

export const metadata: Metadata = {
	title: `Daily SIP Calculator | ${company.name}`,
	description:
		"Estimate daily SIP mutual fund returns with bank working day rules, 2nd & 4th Saturday exclusions, annual step-up, and custom holidays.",
};

export default function DailySipPage() {
	return <DailySipCalculator />;
}

