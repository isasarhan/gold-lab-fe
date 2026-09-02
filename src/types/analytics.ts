export interface ICustomerOrderTypePoint {
  type: string;
  count: number;
  totalQuantity: number;
  totalWeight: number;
  totalCash: number;
}

export type OrderTypeMetric = "count" | "totalQuantity" | "totalWeight" | "totalCash";
