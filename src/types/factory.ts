import { Karat } from "./invoice";

/** Codes come from the API and can grow in the settings: show them with `useFactoryName`. */
export interface IFactoryLine {
  code: string;
  mode: "handover" | "job" | "pure";
}

export type SectionKind = "vault" | "production" | "finished" | "external" | "loss";

export interface IFactorySection {
  code: string;
  lines: string[];
  kind: SectionKind;
  countMode: "none" | "origin" | "balanced";
  routesTo: string[];
  needsWorker: boolean;
  /** Loss above this % is highlighted. Missing or null: no limit. */
  allowedLossPct?: number | null;
  active: boolean;
}

export interface IFactorySettings {
  karatRanges: { group: Karat; defaultKarat: number; min: number; max: number }[];
  colors: string[];
  forms: string[];
  goLiveDate: string | null;
}

export interface IPerson {
  _id: string;
  name: string;
}

/** Grams; `karat` is the average and `pure` is in 995. */
interface IGoldAmounts {
  weight: number;
  pure: number;
  karat: number;
  count: number;
}

export interface IGoldBalance extends IGoldAmounts {
  section: string;
  /** Null when the section itself holds the gold. */
  employee: IPerson | null;
  karatGroup: Karat;
}

export interface IGoldContent extends IGoldAmounts {
  line: string;
  karatGroup: Karat;
  form: string;
  color: string | null;
}

export interface IGoldHolder {
  section: string;
  employee: IPerson | null;
}

export interface IGoldMovement {
  _id: string;
  no: number;
  kind: string;
  from: IGoldHolder | null;
  to: IGoldHolder | null;
  line: string;
  karatGroup: Karat;
  weight: number;
  karat: number;
  pure: number;
  count: number | null;
  form: string;
  color: string | null;
  batchNo: string | null;
  note: string | null;
  date: string;
  createdBy: IPerson | null;
  reversalOf: string | null;
  reversedBy: string | null;
  /** Part of a melt or a closing count: only reversed together. */
  meltId: string | null;
  closingId: string | null;
  recoveredFrom: string | null;
}

interface ISaveHolder {
  section: string;
  employee?: string;
}

export interface ISaveGold {
  line: string;
  weight: number;
  karatGroup?: Karat;
  /** Only for gold from outside, and for the opening balance. */
  karat?: number;
  count?: number;
  form: string;
  color?: string;
  batchNo?: string;
  note?: string;
}

export interface ISaveMovement extends ISaveGold {
  requestId: string;
  date?: string;
  from: ISaveHolder;
  to: ISaveHolder;
}

export interface ISaveOpening {
  requestId: string;
  date?: string;
  items: (ISaveGold & { to: ISaveHolder })[];
}

export interface IMelt {
  _id: string;
  no: number;
  date: string;
  line: string;
  employee: IPerson | null;
  inputs: {
    section: string; karatGroup: Karat; form: string; color: string | null; weight: number; pure: number; karat: number; count: number | null;
  }[];
  weightIn: number;
  alloy: number;
  expectedKarat: number;
  output: IGoldHolder & { karatGroup: Karat; karat: number; color: string | null; weight: number; pure: number };
  loss: number;
  lossPure: number;
  batchNo: string | null;
  note: string | null;
  createdBy: IPerson | null;
  reversedAt: string | null;
}

export interface ISaveMelt {
  requestId: string;
  date?: string;
  line: string;
  employee?: string;
  inputs: (Pick<ISaveGold, "karatGroup" | "weight" | "form" | "color" | "count"> & { from: ISaveHolder })[];
  alloy: number;
  output: Pick<ISaveGold, "karatGroup" | "karat" | "weight" | "color"> & { to: ISaveHolder };
  batchNo?: string;
  note?: string;
}

interface ICounted {
  weight: number;
  count: number;
}

/** جرد: what a holder should have, against what was weighed. */
export interface IClosing extends IGoldHolder {
  _id: string;
  no: number;
  date: string;
  lines: { karatGroup: Karat; expected: ICounted; weighed: ICounted; loss: number; lossPure: number }[];
  reason: string | null;
  createdBy: IPerson | null;
  reversedAt: string | null;
}

export interface ISaveClosing {
  requestId: string;
  holder: ISaveHolder;
  lines: { karatGroup: Karat; expected: ICounted; weighed: ICounted }[];
  reason?: string;
}

export interface ILatestClosing {
  section: string;
  /** The worker's id. */
  employee: string | null;
  date: string;
}

export interface ISaveBroken {
  requestId: string;
  holder: ISaveHolder;
  line: string;
  karatGroup: Karat;
  form: string;
  count: number;
  reason: string;
}

export interface ISaveRecovery {
  requestId: string;
  /** Where the dust came from. */
  section: string;
  line: string;
  weight: number;
  karatGroup?: Karat;
  karat?: number;
  note?: string;
}

interface IWeightPure {
  weight: number;
  pure: number;
}

export interface ILossTotals {
  loss: IWeightPure;
  recovered: IWeightPure;
  /** Pure gold that is really gone: lost − recovered. */
  net: number;
  /** Broken or missing pieces. */
  count: number;
}

export interface ISectionLoss extends ILossTotals {
  section: string;
  received: IWeightPure;
  /** % of the pure gold received. Null when nothing was received. */
  lossPct: number | null;
  allowedLossPct: number | null;
  overLimit: boolean;
}

export interface IHolderLoss extends ISectionLoss {
  line: string;
  employee: IPerson | null;
}

export interface ILossReport {
  total: ILossTotals;
  lines: (ILossTotals & { line: string })[];
  sections: ISectionLoss[];
  holders: IHolderLoss[];
}

export type ISaveSection = Pick<
  IFactorySection,
  "code" | "lines" | "countMode" | "needsWorker" | "routesTo" | "allowedLossPct"
>;

/** Descriptions that are counted as well as weighed. The API has the same list in factory.constants.ts. */
export const COUNTED_FORMS = ["rings", "pieces"];
