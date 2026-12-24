"use client";

import {
	Calculator,
	CalendarClock,
	Coins,
	Repeat,
	ArrowRightLeft,
	TrendingUp,
	Target,
} from "lucide-react";
import type { CalculatorIconKey } from "@/lib/calculators";

export function CalculatorIcon({
	icon,
	className,
}: {
	icon: CalculatorIconKey;
	className?: string;
}) {
	switch (icon) {
		case "calculator":
			return <Calculator className={className} />;
		case "calendar-clock":
			return <CalendarClock className={className} />;
		case "coins":
			return <Coins className={className} />;
		case "repeat":
			return <Repeat className={className} />;
		case "arrow-right-left":
			return <ArrowRightLeft className={className} />;
		case "trending-up":
			return <TrendingUp className={className} />;
		case "target":
			return <Target className={className} />;
	}
}

