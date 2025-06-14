import { Readable } from "stream";

export interface FileReader {
  toStream(): Promise<Readable>;
  toString(): Promise<string>;
}
