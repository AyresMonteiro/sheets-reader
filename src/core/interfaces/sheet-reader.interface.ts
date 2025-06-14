import { TLine } from "../types/line.type";

export interface ISheetReader<K extends keyof any, V> {
  asGenerator<CustomK extends keyof any = K, CustomV = V>(): Promise<
    AsyncGenerator<TLine<CustomK, CustomV>>
  >;
  asArray<CustomK extends keyof any = K, CustomV = V>(): Promise<
    TLine<CustomK, CustomV>[]
  >;
}
