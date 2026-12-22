import { Statement } from ".";

export interface StatementsResponse {
  statements: Statement[];
  /**
   * Relative URL that may be used to fetch more results, including the full path and optionally a query
   * string but excluding scheme, host, and port. If `more` is missing or empty, there are no more results.
   */
  more?: string;
}
