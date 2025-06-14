import * as fs from "fs";
import { Readable } from "stream";
import { FileReader } from "../../core/interfaces/file-reader.interface";

const { createReadStream, promises } = fs;
const { readFile, stat } = promises;

export class LocalFileReader implements FileReader {
  constructor(
    private filePath: string,
    private encoding: BufferEncoding = "utf8"
  ) {}

  async toStream(): Promise<Readable> {
    const fileStat = await stat(this.filePath);

    if (!fileStat) throw new Error(`File "${this.filePath}" doesn't exist`);

    const stream = createReadStream(this.filePath, {
      encoding: this.encoding,
    });

    return Promise.resolve(stream);
  }

  async toString(): Promise<string> {
    return readFile(this.filePath, { encoding: this.encoding });
  }
}
