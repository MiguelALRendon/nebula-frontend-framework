const RESULTS = new Set(["cumple", "no cumple", "no aplica"]);

export function registroProblems(markdown: string): string[] {
  const problems: string[] = [];
  const rows = new Map<string, string[]>();
  for (const line of markdown.split("\n")) {
    const cells = line.split("|").map((cell) => cell.trim());
    const id = cells[1];
    if (/^CL-\d{2}$/.test(id ?? "")) rows.set(id, cells.slice(2, 5));
  }
  for (let n = 1; n <= 25; n += 1) {
    const id = `CL-${String(n).padStart(2, "0")}`;
    const row = rows.get(id);
    if (!row) {
      problems.push(`${id}: falta la fila`);
      continue;
    }
    const [result, reason, evidence] = row;
    if (!RESULTS.has(result)) problems.push(`${id}: resultado "${result}" no es cumple, no cumple ni no aplica`);
    else if ((result === "no aplica" || result === "no cumple") && !reason) problems.push(`${id}: ${result} sin motivo`);
    else if (result === "cumple" && !evidence) problems.push(`${id}: cumple sin evidencia`);
  }
  return problems;
}
