import type { Metadata } from "next";
import { MonthlySipCalculator } from "@/components/calculators/MonthlySipCalculator";
import { company } from "@/config/company";

export const metadata: Metadata = {
	title: `Monthly SIP Calculator | ${company.name}`,
	description:
		"Calculate expected wealth growth on your monthly Systematic Investment Plans with year-wise projections.",
};

export default function MonthlySipPage() {
	return <MonthlySipCalculator />;
}

