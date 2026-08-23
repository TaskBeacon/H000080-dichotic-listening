import type { ReducedTrialRow } from "psyflow-web";

export type DichoticPair = {
  condition_id: string;
  left_syllable: string;
  right_syllable: string;
  homonym: boolean;
};

export function decodePair(condition: string, syllables: unknown[]): DichoticPair {
  const allowed = syllables.map((item) => String(item).trim().toLowerCase());
  const parts = String(condition).trim().toLowerCase().split("_");
  if (parts.length !== 2 || !allowed.includes(parts[0]) || !allowed.includes(parts[1])) {
    throw new Error(`Invalid dichotic pair condition: ${condition}`);
  }
  return {
    condition_id: `${parts[0]}_${parts[1]}`,
    left_syllable: parts[0],
    right_syllable: parts[1],
    homonym: parts[0] === parts[1]
  };
}

export function summarizeLaterality(rows: ReducedTrialRow[]) {
  const trials = rows.filter((row) => /^[a-z]{2}_[a-z]{2}$/.test(String(row.condition_id ?? "")));
  const nonHomonyms = trials.filter((row) => row.homonym !== true);
  const leftReports = nonHomonyms.filter((row) => row.reported_ear === "left").length;
  const rightReports = nonHomonyms.filter((row) => row.reported_ear === "right").length;
  const denominator = leftReports + rightReports;
  const validReports = trials.filter((row) => row.valid_report === true).length;
  return {
    total_trials: trials.length,
    valid_reports: validReports,
    valid_rate: trials.length ? validReports / trials.length : 0,
    left_reports: leftReports,
    right_reports: rightReports,
    laterality_index: denominator ? (100 * (rightReports - leftReports)) / denominator : null,
    timeouts: trials.filter((row) => row.outcome === "timeout").length
  };
}

export function formatSummary(rows: ReducedTrialRow[]) {
  const summary = summarizeLaterality(rows);
  return {
    valid_rate: `${(100 * summary.valid_rate).toFixed(1)}%`,
    left_reports: summary.left_reports,
    right_reports: summary.right_reports,
    laterality_index:
      summary.laterality_index == null
        ? "--"
        : `${summary.laterality_index >= 0 ? "+" : ""}${summary.laterality_index.toFixed(1)}`,
    timeouts: summary.timeouts
  };
}
