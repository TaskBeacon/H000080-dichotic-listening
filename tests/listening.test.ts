import { type ReducedTrialRow, BlockUnit, TaskSettings, parsePsyflowConfig } from "psyflow-web";
import config from "../config/config.yaml?raw";
import { summarizeLaterality } from "../src/utils";
it("retains the 36 ordered pairs, six homonyms and fixed onset interval", () => {
  const settings = TaskSettings.from_dict(parsePsyflowConfig(config).task_config);
  settings.block_seed = [Number(settings.random_seed)];
  const rows = new BlockUnit({settings,block_idx:0,block_id:"block_1"}).generate_conditions().conditions;
  expect(new Set(rows).size).toBe(36);
  expect(rows.filter(pair=>pair.split("_")[0]===pair.split("_")[1])).toHaveLength(6);
  expect(Number(settings.fixation_duration)+Number(settings.audio_duration)+Number(settings.response_window)).toBe(settings.pair_onset_interval);
});
it("scores homonyms as valid without biasing the laterality index", () => {
  const rows = [{condition_id:"ba_ba",homonym:true,reported_ear:"both",valid_report:true},{condition_id:"ba_da",homonym:false,outcome:"timeout"}] as ReducedTrialRow[];
  expect(summarizeLaterality(rows).laterality_index).toBeNull();
  const right = {condition_id:"da_ga",homonym:false,reported_ear:"right",valid_report:true} as ReducedTrialRow;
  expect(summarizeLaterality([...rows,right]).laterality_index).toBe(100);
  expect(summarizeLaterality([...rows,right]).valid_rate).toBe(2/3);
});
