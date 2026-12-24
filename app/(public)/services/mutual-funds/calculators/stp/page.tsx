import type { Metadata } from "next";
import { StpCalculator } from "@/components/calculators/StpCalculator";
import { company } from "@/config/company";

export const metadata: Metadata = {
	title: `STP Calculator | ${company.name}`,
	description:
		"Calculate returns when systematically transferring funds from a source fund to a target fund.",
};

export default function StpPage() {
	return <StpCalculator />;
}

