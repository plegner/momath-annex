/** TEMPLATE: pure mathematics, no React and no visitor-facing text. */

export function oddNumbers(n: number): number[] {
  return Array.from({ length: n }, (_, k) => 2 * k + 1);
}

export function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}
