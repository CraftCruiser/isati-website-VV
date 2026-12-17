import type {
  FactionsResponse,
  PoliciesResponse,
  RolesResponse,
  WeisResponse,
} from "@/shared/types/pocketbase-types";
import type {
  ChallengeWithRelations,
  ParticipationWithTeam,
  TeamScore,
  UserWithRoles,
  ValidationWithRelations,
} from "@/shared/types/sharedTypes";

export function makeWei(overrides: Partial<WeisResponse> = {}): WeisResponse {
  return {
    id: "wei1",
    created: "2026-06-01 10:00:00.000Z",
    registration_opens_at: "2026-09-01 08:00:00.000Z",
    parcours_starts_at: "2026-09-07 08:00:00.000Z",
    weekend_starts_at: "2026-09-18 16:00:00.000Z",
    weekend_ends_at: "2026-09-20 16:00:00.000Z",
    ...overrides,
  } as WeisResponse;
}

export function makeChallenge(
  overrides: Partial<ChallengeWithRelations> = {},
): ChallengeWithRelations {
  return {
    id: "defi1",
    title: "Défi",
    category: [],
    points: 10,
    start_date: "",
    end_date: "",
    ...overrides,
  } as unknown as ChallengeWithRelations;
}

export function makeValidation(
  overrides: Partial<ValidationWithRelations> = {},
): ValidationWithRelations {
  return {
    id: "val1",
    collectionId: "validations",
    collectionName: "validations",
    challenge: "defi1",
    status: "pending",
    proof_file: [],
    ...overrides,
  } as unknown as ValidationWithRelations;
}

export function makeTeamScore(overrides: Partial<TeamScore> = {}): TeamScore {
  return {
    id: "equipe1",
    name: "Équipe",
    faction: "",
    score: 0,
    ...overrides,
  } as TeamScore;
}

export function makeFaction(
  overrides: Partial<FactionsResponse> = {},
): FactionsResponse {
  return {
    id: "faction1",
    name: "Faction",
    color: "#ff0000",
    ...overrides,
  } as FactionsResponse;
}

type RoleWithPolicies = RolesResponse<{ policies: PoliciesResponse[] }>;

export function makeRole(
  policies?: [action: string, resource: string][],
): RoleWithPolicies {
  return {
    id: "role1",
    expand: policies && {
      policies: policies.map(([action, resource]) => ({ action, resource })),
    },
  } as unknown as RoleWithPolicies;
}

export function makeUser(
  overrides: Partial<UserWithRoles> = {},
): UserWithRoles {
  return {
    id: "user1",
    collectionId: "users",
    collectionName: "users",
    username: "corentin",
    avatar: "avatar.png",
    school_year: "1",
    level: "ingenieur",
    ...overrides,
  } as unknown as UserWithRoles;
}

export function makeParticipation(
  overrides: Partial<ParticipationWithTeam> = {},
): ParticipationWithTeam {
  return {
    id: "participation1",
    wei: "wei1",
    user: "user1",
    team: "equipe1",
    role: "student",
    state: "assigned",
    ...overrides,
  } as unknown as ParticipationWithTeam;
}
