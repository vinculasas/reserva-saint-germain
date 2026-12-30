
export type LotStatus = "available" | "reserved" | "sold";

export interface Lot {
  id: string;
  number: string;
  area: number;
  status: LotStatus;
  price?: number;
  description?: string;
  polygon: string;
}
