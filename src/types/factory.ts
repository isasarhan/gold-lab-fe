
export type SectionKind = "vault" | "production" | "finished" | "external" | "loss";

export interface IFactorySection {
  code: string;
  lines: string[];
  kind: SectionKind;
  countMode: "none" | "origin" | "balanced";
  routesTo: string[];
  needsWorker: boolean;
}
