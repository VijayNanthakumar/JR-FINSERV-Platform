import type { Metadata } from "next";
import { LumpsumCalculator } from "@/components/calculators/LumpsumCalculator";
import { company } from "@/config/company";

export const metadata: Metadata = {
	title: `Lumpsum Calculator | ${company.name}`,
	description:
		"Calculate expected returns and year-wise compounding on one-time lump sum mutual fund investments.",
};

export default function LumpsumPage() {
	return <LumpsumCalculator />;
}

