import { KIBIBYTE } from "../../index.bak";

export const LINE_READER_DEFAULT_MAX_BUFFER_SIZE_IN_BYTES = 5 * KIBIBYTE;
/**
 * Line End Regex.
 * ```
 * /(?:\r\n)|(?:\r)|(?:\n)/
 *
 * "\r\n" for Windows.
 * "\r" for MacOS.
 * "\n" for Linux.
 * ```
 */
export const LINE_END_REGEX = /(?:\r\n)|(?:\r)|(?:\n)/;
