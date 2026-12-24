import type { Metadata } from "next";
import { GoalLumpsumCalculator } from "@/components/calculators/GoalLumpsumCalculator";
import { company } from "@/config/company";

export const metadata: Metadata = {
	title: `Goal-Based Lumpsum Calculator | ${company.name}`,
	description:
		"Calculate the exact one-time mutual fund investment needed today to achieve your target financial goal.",
};

export default function GoalLumpsumPage() {
	return <GoalLumpsumCalculator />;
}

