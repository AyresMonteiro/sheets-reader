import { Readable } from "stream";
import { FileReader } from "../interfaces/file-reader.interface";

export type CsvSheetReaderConstructorProps = {
  input: string | Readable;
  FileReaderConstructor: new (...args: any[]) => FileReader;
  fileReaderConstructorArgs?: any[];
  escapeCharacter?: string;
  splitterCharacter?: string;
  delimeterCharacter?: string;
  lineReaderHighwatermark?: number;
  lineReaderEncoding?: BufferEncoding;
};

export type CsvSheetReaderProps = Required<CsvSheetReaderConstructorProps>;
