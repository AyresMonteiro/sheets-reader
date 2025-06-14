import { Readable } from "stream";
import { LINE_READER_DEFAULT_MAX_BUFFER_SIZE_IN_BYTES } from "./line-reader.consts";

export class LineReader {
  private stream: Readable;
  private encoding: BufferEncoding;
  private buffer: string;
  private initialized: boolean;
  private highWatermark: number;

  constructor(
    stream: Readable,
    encoding: BufferEncoding = "utf8",
    highWatermark: number = LINE_READER_DEFAULT_MAX_BUFFER_SIZE_IN_BYTES
  ) {
    this.stream = stream;
    this.encoding = encoding;
    this.buffer = "";
    this.initialized = false;
    this.highWatermark = highWatermark;
  }

  private init(): void {
    if (!this.initialized) {
      this.stream.setEncoding(this.encoding);
      this.initialized = true;
    }
  }

  async *lines(): AsyncGenerator<string, void, unknown> {
    this.init();

    const lineEndRegex = /\r?\n/;

    for await (const chunk of this.stream) {
      this.buffer += chunk;

      const length = Buffer.from(this.buffer, "utf16le").byteLength;

      if (length > this.highWatermark) {
        throw new Error("Exceeded max line size");
      }

      if (!lineEndRegex.test(this.buffer)) {
        continue;
      }

      const lines = this.buffer.split(lineEndRegex);
      this.buffer = lines.pop() || "";

      for (const line of lines) {
        yield line;
      }
    }

    if (this.buffer.length > 0) {
      yield this.buffer;
    }
  }
}
