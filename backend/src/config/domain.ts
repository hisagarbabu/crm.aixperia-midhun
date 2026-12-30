// The fixed values of the business: teams, tabs and choices. Each team's common tasks and
// standard schedules are in frontend/src/utils/teams.ts.
export const TEAM_IDS = ['sales', 'training', 'dev', 'impl'] as const;
export type TeamId = (typeof TEAM_IDS)[number];

/** The tabs an admin can switch on or off for each team. */
export const FEATURE_IDS = ['log', 'dashboard', 'projects', 'crm', 'calendar', 'queries', 'team'] as const;
export type FeatureId = (typeof FEATURE_IDS)[number];
export type Features = Record<FeatureId, boolean>;

const allFeatures = (): Features =>
  Object.fromEntries(FEATURE_IDS.map((id) => [id, true])) as Features;

export const ADMIN_FEATURES: Readonly<Features> = allFeatures();

/** Customer details start with the sales team only, until an admin changes that. */
export const teamFeatures = (team: TeamId, chosen: Partial<Features> = {}): Features => ({
  ...allFeatures(),
  crm: team === 'sales',
  ...chosen,
});

export const PRIORITIES = ['High', 'Medium', 'Low'] as const;
export type Priority = (typeof PRIORITIES)[number];

export const PROJECT_STATUSES = ['Active', 'Completed'] as const;
export const STAGE_STATUSES = ['Not started', 'In progress', 'Done', 'On hold'] as const;
export const STAGE_OWNERS = ['inhouse', 'outside'] as const;
/** A deal is finished once it reaches one of these stages. */
export const CLOSED_DEAL_STAGES = ['Won', 'Lost'];

export const TASK_STATUSES = ['Not started', 'In progress', 'Done', 'Blocked'] as const;

export const TICKET_STATUSES = ['Open', 'In progress', 'Waiting on subscriber', 'Resolved'] as const;
/** Working days allowed to resolve a query when no date is given. */
export const RESOLVE_DAYS: Record<Priority, number> = { High: 1, Medium: 3, Low: 5 };

export const EVENT_TYPES = ['Meeting', 'Training'] as const;
export const MAX_REPEATS = 60;

export const CUSTOMER_STATUSES = ['Prospect', 'Subscribed', 'Cancelled'] as const;
export const BILLING_PERIODS = ['Monthly', 'Quarterly', 'Half-yearly', 'Yearly', 'Two years', 'Custom'] as const;
export const CONTACT_KINDS = ['Call', 'WhatsApp', 'Email', 'Meeting', 'Note'] as const;
export const LOG_KINDS = [...CONTACT_KINDS, 'Renewal'] as const;
