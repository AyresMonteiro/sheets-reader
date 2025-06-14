export type TLine<K extends keyof any, V> = {
  [P in K]: V;
};
