import { teamFeatures, type Features, type TeamId } from '../config/domain.js';
import { TeamSettingsModel } from '../models/TeamSettings.js';
import { publishAccessChanged, publishChanges } from './changeBus.js';
import type { Change } from './workspaceRecords.js';

/** Only the switches sent are changed, so two quick clicks cannot undo each other. */
export const updateTeamFeatures = async (
  team: TeamId,
  features: Partial<Features>,
): Promise<Change[]> => {
  const settings = await TeamSettingsModel.findOneAndUpdate(
    { team },
    { $set: Object.fromEntries(Object.entries(features).map(([id, on]) => [`features.${id}`, on])) },
    { upsert: true, returnDocument: 'after' },
  ).lean();
  const changes = publishChanges([
    { collection: 'settings', id: team, data: { id: team, features: teamFeatures(team, settings?.features) } },
  ]);
  publishAccessChanged();
  return changes;
};
