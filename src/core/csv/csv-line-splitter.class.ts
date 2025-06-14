import { CsvLineSplitterProps } from "./csv-line-splitter.types";

export class CsvLineSplitter {
  private readonly props: CsvLineSplitterProps;

  constructor(props: Partial<CsvLineSplitterProps> = {}) {
    const fixedProps = {
      stringDelimeterCharacter: props.stringDelimeterCharacter || '"',
      stringSplitterCharacter: props.stringSplitterCharacter || ",",
      stringEscapeCharacter: props.stringEscapeCharacter || "\\",
    } as CsvLineSplitterProps;

    this.props = fixedProps;
  }

  /**
   * Splits a CSV line into fields.
   * Supports quoted fields and escaped quotes.
   * @param line A single line of CSV text
   * @returns Array of fields as strings
   */
  split(line: string): string[] {
    const {
      stringDelimeterCharacter,
      stringSplitterCharacter,
      stringEscapeCharacter,
    } = this.props;

    const fields: string[] = [];

    let currentField = "";
    let insideQuotes = false;
    let escapeNext = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (escapeNext) {
        currentField += char;
        escapeNext = false;
      } else if (char === stringEscapeCharacter) {
        escapeNext = true;
      } else if (char === stringDelimeterCharacter) {
        insideQuotes = !insideQuotes;
      } else if (char === stringSplitterCharacter && !insideQuotes) {
        fields.push(currentField);
        currentField = "";
      } else {
        currentField += char;
      }
    }

    fields.push(currentField);

    return fields;
  }
}
