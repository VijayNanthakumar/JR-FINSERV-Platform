import type { Metadata } from "next";
import { SipTopUpCalculator } from "@/components/calculators/SipTopUpCalculator";
import { company } from "@/config/company";

export const metadata: Metadata = {
	title: `SIP Top-Up Calculator | ${company.name}`,
	description:
		"Calculate accelerated wealth creation with annual step-up increases in your monthly SIP.",
};

export default function SipTopUpPage() {
	return <SipTopUpCalculator />;
}

