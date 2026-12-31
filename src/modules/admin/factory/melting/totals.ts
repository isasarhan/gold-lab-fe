import { factoryPure, karatOf, sumGrams } from "@/lib/factory-gold";
import { IGoldBalance } from "@/types/factory";

/** A melt whose karat is further off than this gets a warning. */
export const KARAT_TOLERANCE = 2;
/** The API asks for a reason above the same gain of pure gold (melt.service.ts). */
const PURE_GAIN_TOLERANCE = 0.005;

export interface MeltAmounts {
  inputs: { row?: IGoldBalance; weight: number }[];
  alloy: number;
  output: { weight: number; karat: number };
}

/** What the API will calculate, while the form is being filled in. */
export const meltTotals = ({ inputs, alloy, output }: MeltAmounts) => {
  const weightIn = sumGrams(inputs.map(({ weight }) => weight));
  // Gold leaves with the average karat of whoever holds it.
  const pureIn = sumGrams(inputs.map(({ row, weight }) => (row?.weight ? (row.pure * weight) / row.weight : 0)));
  const loss = sumGrams([weightIn, alloy, -output.weight]);
  const lossPure = sumGrams([pureIn, -factoryPure(output.weight, output.karat)]);
  return {
    weightIn,
    expectedKarat: karatOf(weightIn + alloy, pureIn),
    loss,
    lossPure,
    isGain: loss < 0 || -lossPure > pureIn * PURE_GAIN_TOLERANCE,
  };
};
