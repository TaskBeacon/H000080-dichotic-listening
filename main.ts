import {
  BlockUnit,
  StimBank,
  SubInfo,
  TaskSettings,
  TrialBuilder,
  mountTaskApp,
  next_trial_id,
  parsePsyflowConfig,
  reset_trial_counter,
  set_trial_context,
  type CompiledTrial,
  type ReducedTrialRow
} from "psyflow-web";

import { runTrial } from "./src/run_trial";
import { formatSummary } from "./src/utils";

type Settings = TaskSettings & Record<string, unknown>;
const TASK_ID = "H000080-dichotic-listening";

async function loadConfig() {
  const response = await fetch(new URL("./config/config.yaml", import.meta.url));
  if (!response.ok) throw new Error("Failed to load ./config/config.yaml");
  return parsePsyflowConfig(await response.text(), import.meta.url);
}

function waitScreen(
  stimBank: StimBank,
  id: string,
  stimId: string,
  index: number,
  values?: (rows: ReducedTrialRow[]) => Record<string, unknown>
): CompiledTrial {
  const trial = new TrialBuilder({ trial_id: id, block_id: id, trial_index: index, condition: id });
  const unit = trial.unit(id).addStim(
    values
      ? (_snapshot, runtime) => stimBank.get_and_format(stimId, values(runtime.getReducedRows()))
      : stimBank.get(stimId)
  );
  set_trial_context(unit, {
    trial_id: id,
    phase: id,
    valid_keys: ["space"],
    block_id: id,
    condition_id: id,
    task_factors: { stage: id },
    stim_id: stimId
  });
  unit.waitAndContinue({ keys: ["space"] });
  return trial.build();
}

function buildTrials(settings: Settings, stimBank: StimBank) {
  reset_trial_counter();
  const trials: CompiledTrial[] = [waitScreen(stimBank, "instruction", "instruction", -1)];
  const blockId = "block_1";
  const block = new BlockUnit({
    block_id: blockId,
    block_idx: 0,
    settings,
    n_trials: Number(settings.trial_per_block)
  }).generate_conditions();

  block.conditions.forEach((condition, trialIndex) => {
    const trialId = next_trial_id();
    const trial = new TrialBuilder({
      trial_id: trialId,
      block_id: blockId,
      trial_index: trialIndex,
      condition
    });
    runTrial(trial, condition, { settings, stimBank, block_id: blockId, block_idx: 0 });
    trials.push(trial.build());
  });

  trials.push(waitScreen(stimBank, "good_bye", "good_bye", 1000, formatSummary));
  return trials;
}

export async function main(root: HTMLElement) {
  const parsed = await loadConfig();
  const settings = TaskSettings.from_dict(parsed.task_config) as Settings;
  settings.triggers = parsed.trigger_config;
  settings.overall_seed = Number(settings.random_seed ?? settings.overall_seed ?? 80080);
  const stimBank = new StimBank(parsed.stim_config);
  return mountTaskApp({
    root,
    task_id: TASK_ID,
    task_name: "Dichotic Listening",
    task_description: "Browser companion for the canonical T000080 baseline dichotic-listening task.",
    settings,
    subInfo: new SubInfo(parsed.subform_config),
    stimBank,
    buildTrials: () => buildTrials(settings, stimBank)
  });
}

export default main;
