import type { Metadata } from "next";
import { SwpCalculator } from "@/components/calculators/SwpCalculator";
import { company } from "@/config/company";

export const metadata: Metadata = {
	title: `SWP Calculator | ${company.name}`,
	description:
		"Calculate regular monthly income and remaining mutual fund corpus via a Systematic Withdrawal Plan.",
};

export default function SwpPage() {
	return <SwpCalculator />;
}

