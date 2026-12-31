export interface ICustomerOrderTypePoint {
  type: string;
  count: number;
  totalQuantity: number;
  totalWeight: number;
  totalCash: number;
}

export type OrderTypeMetric = "count" | "totalQuantity" | "totalWeight" | "totalCash";

export interface ICustomerRevenuePoint {
  month: string;
  totalCash: number;
  totalWeight: number;
}

export interface ICustomerReceiptsPoint {
  month: string;
  totalCash: number;
  totalWeight18k: number;
  totalWeight21k: number;
  totalWeight995: number;
  totalWeight999: number;
  totalWeightOther: number;
  /** 24K gold, as taken off the balance. */
  totalGold: number;
}
