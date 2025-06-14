export class PropertyNameSanitizer {
  static blockedSymbols: symbol[] = [
    Symbol.for("__proto__"),
    Symbol.for("constructor"),
    Symbol.for("prototype"),
  ];
  static blockedKeys: string[] = ["__proto__", "constructor", "prototype"];

  constructor() {}

  /**
   * Sanitize a single property name string.
   * @param {string | symbol} key - Property name to sanitize.
   * @returns {string|null} - Returns sanitized key or null if blocked.
   */
  sanitizeKey<T extends string | symbol | number>(key: T) {
    return this.isSafeKey(key) ? null : key;
  }

  /**
   * Sanitize an object by removing dangerous keys recursively.
   * @param {object} obj - The object to sanitize.
   * @returns {object} - The sanitized object.
   */
  sanitizeObject(obj: Record<symbol | string | number, any>) {
    if (typeof obj !== "object" || obj === null) return obj;

    for (const key in obj) {
      if (!this.isSafeKey(key)) {
        delete obj[key];
      } else if (typeof obj[key] === "object") {
        this.sanitizeObject(obj[key]);
      }
    }

    return obj;
  }

  /**
   * Sanitize an array of keys.
   * @param {string[]} keys - Array of keys to sanitize.
   * @returns {string[]} - Filtered array of safe keys.
   */
  sanitizeKeys<T extends symbol | string | number>(keys: T[]) {
    const ctx = this;

    return keys.filter((key) => ctx.isSafeKey(key));
  }

  /**
   * Validate an array of keys or throw an error
   *
   * @param keys
   * @returns
   */
  validateKeysOrThrow<T extends symbol | string | number>(keys: T[]) {
    const sanitized = this.sanitizeKeys(keys);

    if (sanitized.length !== keys.length) {
      throw new Error("Some keys are invalid");
    }

    return sanitized;
  }

  /**
   * Check if a key is safe.
   * @param {string | symbol} key - Property name to check.
   * @returns {boolean} - True if safe, false if blocked.
   */
  isSafeKey(key: string | symbol | number) {
    if (typeof key === "number") {
      return true;
    }

    if (typeof key === "symbol") {
      return this.isSafeSymbol(key);
    }

    return this.isSafeString(key);
  }

  /**
   * Check if a string key is safe.
   * @param {string} key - Property name to check.
   * @returns {boolean} - True if safe, false if blocked.
   */
  isSafeString(key: string) {
    const isSafeString = !PropertyNameSanitizer.blockedKeys.includes(key);

    return isSafeString;
  }

  /**
   * Check if a symbol key is safe.
   * @param {symbol} key - Property name to check.
   * @returns {boolean} - True if safe, false if blocked.
   */
  isSafeSymbol(key: symbol) {
    const symbolKey = key.description;

    if (!symbolKey) return true;

    const isSafeString = !PropertyNameSanitizer.blockedSymbols.includes(
      Symbol.for(symbolKey)
    );

    return isSafeString;
  }
}
