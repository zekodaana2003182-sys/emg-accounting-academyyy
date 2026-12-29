/* ==========================================================================
   FormulaBox — an equation isolated from the Arabic around it.
   - `dir="ltr"` + `unicode-bidi: isolate` container (see .emg-formula in tokens.css)
   - the standard variable names (Net, COGS, Subtotal, Margin, Markup …) stay as written
   - one logical formula per line; each line never wraps / never changes direction,
     and scrolls horizontally inside its own box when it is wider than the screen (390px).
   ========================================================================== */

/** Break a long expression at its natural joints: separate formulas ("|") and chained "=" steps. */
export function formulaLines(expression: string): string[] {
  const formulas = expression
    .split(/\s*\|\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
  const lines: string[] = [];
  for (const formula of formulas) {
    if (formula.length <= 44 || !formula.includes(" = ")) {
      lines.push(formula);
      continue;
    }
    const steps = formula.split(/\s+=\s+/);
    steps.forEach((step, index) => lines.push(index === 0 ? step : `= ${step}`));
  }
  return lines.length ? lines : [expression];
}

export default function FormulaBox({ expression }: { expression: string }) {
  const lines = formulaLines(expression);
  return (
    <div className="emg-formula" dir="ltr" role="math" aria-label={expression} data-testid="formula-box">
      {lines.map((line, index) => (
        <code key={index} dir="ltr" className="emg-formula-line num-tabular">
          {line}
        </code>
      ))}
    </div>
  );
}
