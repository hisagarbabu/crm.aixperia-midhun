import { Schema, model } from 'mongoose';
import { FEATURE_IDS, TEAM_IDS, type Features, type TeamId } from '../config/domain.js';

/** Only the switches an admin has changed. teamFeatures() fills in the rest. */
export interface TeamSettings {
  team: TeamId;
  features: Partial<Features>;
}

const teamSettingsSchema = new Schema<TeamSettings>({
  team: { type: String, enum: TEAM_IDS, required: true, unique: true },
  features: {
    type: new Schema(Object.fromEntries(FEATURE_IDS.map((id) => [id, Boolean])), { _id: false }),
    default: () => ({}),
  },
});

export const TeamSettingsModel = model<TeamSettings>('TeamSettings', teamSettingsSchema);
