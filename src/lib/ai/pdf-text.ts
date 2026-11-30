// Fixes Persian text extracted from some PDFs.
//
// Problem: many PDFs (for example exported from Word) store Persian in VISUAL order:
// letters are reversed inside each word, words are reversed inside each line, and
// letters use "presentation forms" (isolated/initial/medial/final shapes).
// The AI model cannot read that, so parsing fails.
//
// Fix (only when presentation forms are found, which is the sign of visual order):
//   1) per line: reverse the letters of every Persian word, then reverse the word order
//   2) convert presentation forms back to normal letters (Unicode NFKC)
//
// Limits: this is a heuristic. Text that is already in normal order is left as is
// (only NFKC is applied), and English words keep their order.

const PERSIAN_LETTER = /[\u0621-\u064A\u066E-\u06D3\u06FA-\u06FF]/;
const PRESENTATION_FORMS = /[\uFB50-\uFDFF\uFE70-\uFEFF]/;

const reverseChars = (value: string) => Array.from(value).reverse().join("");

export function normalizePdfText(raw: string): string {
  // No presentation forms -> the text is already in logical order.
  if (!PRESENTATION_FORMS.test(raw)) {
    return raw.normalize("NFKC");
  }

  const fixed = raw
    .split("\n")
    .map((line) => {
      const tokens = line.split(" ").filter(Boolean);

      return tokens
        .map((token) =>
          PERSIAN_LETTER.test(token.normalize("NFKC")) ? reverseChars(token) : token,
        )
        .reverse()
        .join(" ");
    })
    .join("\n");

  // Reverse first, normalize last: a ligature like "ﻻ" is one character that
  // expands to two letters in the right order only after reversing.
  return fixed.normalize("NFKC");
}
