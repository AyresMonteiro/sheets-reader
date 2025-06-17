export interface ISheetReader<T extends Object> {
  asGenerator<CustomT extends Object = T>(): Promise<AsyncGenerator<CustomT>>;
  asArray<CustomT extends Object = T>(): Promise<CustomT[]>;
}
