import { ADMIN_FEATURES, teamFeatures, type FeatureId, type Features, type TeamId } from '../config/domain.js';
import { PersonModel } from '../models/Person.js';
import { ProjectModel } from '../models/Project.js';
import { TeamSettingsModel } from '../models/TeamSettings.js';
import { UserModel, type UserRole } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

/** The signed-in user and what they may see. */
export interface Viewer {
  userId: string;
  role: UserRole;
  /** True for superadmins too. */
  isAdmin: boolean;
  mustChangePassword: boolean;
  displayName: string;
  /** Empty for an admin who is not on the team list. */
  personId: string;
  team: TeamId | '';
  features: Readonly<Features>;
  /** Projects a member can see. Not filled in for admins: use canOpenProject. */
  openProjects: ReadonlySet<string>;
}

/** Reads everything from the database, so a change of role, team or access applies at once. */
export const loadViewer = async (userId: string): Promise<Viewer | null> => {
  const user = await UserModel.findById(userId).lean();
  if (!user) return null;
  const person = user.personId ? await PersonModel.findById(user.personId).lean() : null;
  // Taking someone off the team list also closes their login.
  if (user.personId && !person?.active) return null;

  const isAdmin = user.role !== 'user';
  if (!isAdmin && !person) return null;

  const base = {
    userId,
    role: user.role,
    isAdmin,
    mustChangePassword: user.mustChangePassword ?? false,
    displayName: person?.name ?? user.name,
    personId: person?._id.toHexString() ?? '',
    team: person?.team ?? ('' as const),
  };
  if (isAdmin || !person) return { ...base, features: ADMIN_FEATURES, openProjects: new Set() };

  const [settings, projects] = await Promise.all([
    TeamSettingsModel.findOne({ team: person.team }).lean(),
    ProjectModel.find({
      $or: [{ internal: true }, { 'access.teams': person.team }, { 'access.people': person._id }],
    })
      .select('_id')
      .lean(),
  ]);
  return {
    ...base,
    features: teamFeatures(person.team, settings?.features),
    openProjects: new Set(projects.map((project) => project._id.toHexString())),
  };
};

export const canOpenProject = (viewer: Viewer, projectId: string): boolean =>
  viewer.isAdmin || viewer.openProjects.has(projectId);

export const assertFeature = (viewer: Viewer, feature: FeatureId): void => {
  if (!viewer.features[feature]) throw new AppError(403, 'This is switched off for your team');
};
