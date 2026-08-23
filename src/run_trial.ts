import {
  set_trial_context,
  type StimBank,
  type TaskSettings,
  type TrialBuilder,
  type TrialSnapshot
} from "psyflow-web";

import { decodePair } from "./utils";

type Settings = TaskSettings & Record<string, unknown>;

const responseOf = (snapshot: TrialSnapshot) => {
  const value = snapshot.units.report?.response;
  return typeof value === "string" && value ? value : null;
};

export function runTrial(
  trial: TrialBuilder,
  condition: string,
  options: { settings: Settings; stimBank: StimBank; block_id: string; block_idx: number }
) {
  const { settings, stimBank, block_id, block_idx } = options;
  const syllables = (settings.syllables as unknown[]).map(String);
  const responseKeys = (settings.response_keys as unknown[]).map(String);
  const keyToSyllable = Object.fromEntries(responseKeys.map((key, index) => [key, syllables[index]]));
  const pair = decodePair(condition, syllables);
  const triggers = settings.triggers as Record<string, number>;
  const factors = { ...pair, response_keys: responseKeys, response_syllables: syllables, block_idx };

  Object.entries(factors).forEach(([key, value]) => trial.setTrialState(key, value));

  const context = (unit: any, phase: string, deadline: number, keys: string[], stimId: string) =>
    set_trial_context(unit, {
      trial_id: trial.trial_id,
      phase,
      deadline_s: deadline,
      valid_keys: keys,
      block_id,
      condition_id: pair.condition_id,
      task_factors: { ...factors, stage: phase },
      stim_id: stimId
    });

  const fixationDuration = Number(settings.fixation_duration);
  const fixation = trial.unit("fixation").addStim(stimBank.get("fixation"));
  context(fixation, "fixation", fixationDuration, [], "fixation");
  fixation.show({ duration: fixationDuration, onset_trigger: triggers.fixation });

  const audioDuration = Number(settings.audio_duration);
  const audioStimId = `pair_${pair.condition_id}`;
  const audio = trial.unit("dichotic_audio").addStim(
    stimBank.get("listening_marker"),
    stimBank.get(audioStimId)
  );
  context(audio, "dichotic_audio", audioDuration, [], audioStimId);
  audio.show({
    duration: audioDuration,
    onset_trigger: triggers[pair.homonym ? "audio_homonym" : "audio_different"]
  });

  const responseWindow = Number(settings.response_window);
  const report = trial.unit("report").addStim(
    stimBank.get("response_prompt"),
    ...syllables.map((syllable) => stimBank.get(`option_${syllable}`))
  );
  context(report, "report", responseWindow, responseKeys, "six_syllable_response_grid");
  report.captureResponse({
    keys: responseKeys,
    duration: responseWindow,
    onset_trigger: triggers.response_prompt,
    response_trigger: Object.fromEntries(
      responseKeys.map((key) => [key, triggers[`response_${keyToSyllable[key]}`]])
    ),
    timeout_trigger: triggers.response_timeout,
    terminate_on_response: false
  });

  trial.finalize((snapshot, _runtime, helpers) => {
    const responseKey = responseOf(snapshot);
    const responseSyllable = responseKey ? keyToSyllable[responseKey] ?? "" : "";
    const matchesLeft = Boolean(responseSyllable && responseSyllable === pair.left_syllable);
    const matchesRight = Boolean(responseSyllable && responseSyllable === pair.right_syllable);
    const reportedEar = matchesLeft && matchesRight
      ? "both"
      : matchesLeft
        ? "left"
        : matchesRight
          ? "right"
          : "neither";
    const validReport = matchesLeft || matchesRight;
    const outcome = responseKey == null ? "timeout" : validReport ? "valid" : "intrusion";

    helpers.setTrialState("response_key", responseKey ?? "");
    helpers.setTrialState("response_syllable", responseSyllable);
    helpers.setTrialState("response_rt", snapshot.units.report?.rt ?? null);
    helpers.setTrialState("matches_left", matchesLeft);
    helpers.setTrialState("matches_right", matchesRight);
    helpers.setTrialState("reported_ear", reportedEar);
    helpers.setTrialState("valid_report", validReport);
    helpers.setTrialState("correct", validReport);
    helpers.setTrialState("outcome", outcome);
    helpers.setTrialState("excluded_from_laterality", pair.homonym);
  });

  return trial;
}

export { runTrial as run_trial };
export default runTrial;
