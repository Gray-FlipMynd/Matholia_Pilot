import type { LevelData, SaveState, TaskItem } from '../types';
export interface TaskGenerator {
  pickFreshTask(li: number, si: number, forcedTier?: number): TaskItem;
  hasDynamicGen(li: number, si: number): boolean;
}
export function createTaskGenerator(
  getBank: () => LevelData[],
  getState: () => SaveState
): TaskGenerator;
