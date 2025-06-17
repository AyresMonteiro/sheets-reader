import { ISheetReader } from "../interfaces/sheet-reader.interface";
import { LineReader } from "../line-reader/line-reader.class";
import { PropertyNameSanitizer } from "../sanitizer/prototype-name-sanitizer.class";
import { CsvLineSplitter } from "./csv-line-splitter.class";
import {
  CsvSheetReaderConstructorProps,
  CsvSheetReaderProps,
} from "./csv-sheet-reader.types";
import { Readable } from "stream";

export class CsvSheetReader<T extends Object> implements ISheetReader<T> {
  private initialized: boolean = false;
  private lineReader: LineReader;
  private props: CsvSheetReaderProps;

  constructor(props: CsvSheetReaderConstructorProps) {
    props.splitterCharacter ||= ",";
    props.delimeterCharacter ||= '"';
    props.escapeCharacter ||= "\\";

    this.props = {
      ...props,
    } as CsvSheetReaderProps;

    this.lineReader = undefined as any as LineReader;
  }

  /**
   * Uses stream API underlying.
   *
   * **NOT** RECOMMENDED FOR BETTER MEMORY PERFORMANCE.
   * @returns
   */
  async asArray<CustomT extends Object = T>(): Promise<CustomT[]> {
    const lines: CustomT[] = [];

    const generator = await this.asGenerator<CustomT>();

    for await (let line of generator) {
      lines.push(line);
    }

    return lines;
  }

  /**
   * Uses stream API underlying.
   *
   * RECOMMENDED FOR BETTER MEMORY PERFORMANCE.
   * @returns
   */
  async asGenerator<CustomT extends Object = T>(): Promise<
    AsyncGenerator<CustomT, any, any>
  > {
    if (!this.initialized) {
      await this.initialize(this.props);
    }

    const { delimeterCharacter, escapeCharacter, splitterCharacter } =
      this.props;

    const ctx = this;
    const splitter = new CsvLineSplitter({
      stringDelimeterCharacter: delimeterCharacter,
      stringEscapeCharacter: escapeCharacter,
      stringSplitterCharacter: splitterCharacter,
    });
    const sanitizer = new PropertyNameSanitizer();

    let lineIndex = -1;

    const generatorFunction = async function* () {
      const headers: (keyof CustomT)[] = [];

      for await (let line of ctx.lineReader.lines()) {
        lineIndex++;

        const splitted = splitter.split(line);

        if (headers.length === 0) {
          const sanitized = sanitizer.validateKeysOrThrow<keyof CustomT>(
            splitted as (keyof CustomT)[]
          );

          headers.push(...sanitized);

          continue;
        }

        if (splitted.length !== headers.length) {
          throw new Error(
            "Invalid CSV: different number of columns at line " +
              (lineIndex + 1)
          );
        }

        const lineEntries = splitted.map((value, index) => [
          headers[index],
          value,
        ]);

        yield Object.fromEntries(lineEntries) as CustomT;
      }
    };

    return generatorFunction();
  }

  async initialize(props: CsvSheetReaderProps) {
    const stream = await this.resolveLineReaderStream(props);

    this.lineReader = new LineReader({
      stream,
      encoding: this.props.lineReaderEncoding,
      highWatermark: this.props.lineReaderHighwatermark,
    });

    this.initialized = true;
  }

  async resolveLineReaderStream(props: CsvSheetReaderProps) {
    const {
      input,
      FileReaderConstructor,
      fileReaderConstructorArgs = [input],
      splitterCharacter,
    } = props;

    const inputIsStringPath =
      typeof input === "string" && !input.includes(splitterCharacter);

    if (inputIsStringPath) {
      const fileReader = new FileReaderConstructor(
        ...fileReaderConstructorArgs
      );

      const stream = await fileReader.toStream();

      return stream;
    }

    if (typeof input === "string") {
      return Readable.from([input]);
    }

    return input;
  }
}
