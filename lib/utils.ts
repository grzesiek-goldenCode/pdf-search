export function cleanText(text: string): string {
  return (
    text
      // usuń linie które są tylko liczbami i przecinkami (dane z rysunków)
      .replace(/^[\d\s,\.⌀°]+$/gm, "")
      // usuń "Strona X z Y"
      .replace(/Strona \d+ z \d+/g, "")
      // usuń "-- X of Y --"
      .replace(/-- \d+ of \d+ --/g, "")
      // usuń wielokrotne puste linie
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  );
}
