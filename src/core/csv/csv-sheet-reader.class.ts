import { ISheetReader } from "../interfaces/sheet-reader.interface";
import { LineReader } from "../line-reader/line-reader.class";
import { PropertyNameSanitizer } from "../sanitizer/prototype-name-sanitizer.class";
import { TLine } from "../types/line.type";
import { CsvLineSplitter } from "./csv-line-splitter.class";
import {
  CsvSheetReaderConstructorProps,
  CsvSheetReaderProps,
} from "./csv-sheet-reader.types";
import { Readable } from "stream";

export class CsvSheetReader<K extends keyof any, V>
  implements ISheetReader<K, V>
{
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
  async asArray<CustomK extends keyof any = K, CustomV = V>(): Promise<
    TLine<CustomK, CustomV>[]
  > {
    const lines: TLine<CustomK, CustomV>[] = [];

    const generator = await this.asGenerator<CustomK, CustomV>();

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
  async asGenerator<CustomK extends keyof any = K, CustomV = V>(): Promise<
    AsyncGenerator<TLine<CustomK, CustomV>, any, any>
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
      const headers: CustomK[] = [];

      for await (let line of ctx.lineReader.lines()) {
        lineIndex++;

        const splitted = splitter.split(line) as CustomK[];

        if (headers.length === 0) {
          const sanitized = sanitizer.validateKeysOrThrow<CustomK>(splitted);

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

        yield Object.fromEntries(lineEntries) as TLine<CustomK, CustomV>;
      }
    };

    return generatorFunction();
  }

  async initialize(props: CsvSheetReaderProps) {
    this.lineReader = await this.resolveLineReader(props);

    this.initialized = true;
  }

  async resolveLineReader(props: CsvSheetReaderProps) {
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

      return new LineReader(stream);
    } else if (typeof input === "string") {
      return new LineReader(Readable.from([input]));
    } else {
      return new LineReader(input);
    }
  }
}
