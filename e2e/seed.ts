import PocketBase from "pocketbase";
import { ADMIN_EMAIL, API_URL, PASSWORD, SMTP_PORT } from "./env.ts";

const DAY = 24 * 60 * 60 * 1000;
const inDays = (days: number) => new Date(Date.now() + days * DAY).toISOString();

export default async function seed() {
  const pb = new PocketBase(API_URL);
  await pb.collection("_superusers").authWithPassword(ADMIN_EMAIL, PASSWORD);

  await pb.settings.update({
    meta: { appName: "ISATI", appURL: API_URL, senderName: "ISATI", senderAddress: "test@example.com" },
    smtp: { enabled: true, host: "127.0.0.1", port: SMTP_PORT, tls: false },
  });

  const view = await pb.collection("policies").create({ id: "polviewvalidati", action: "view", resource: "validations" });
  const update = await pb.collection("policies").create({ action: "update", resource: "validations" });
  const validator = await pb.collection("roles").create({
    code: "validateur",
    label: "Validateur",
    color: "#1055c9",
    policies: [view.id, update.id],
  });

  const createUser = (username: string, fields = {}) =>
    pb.collection("users").create({
      username,
      email: `${username}@univ-rennes.fr`,
      password: PASSWORD,
      passwordConfirm: PASSWORD,
      verified: true,
      level: "ingenieur",
      school_year: "1",
      speciality: "info",
      ...fields,
    });

  await createUser("nonverifie", { verified: false });
  await createUser("validateur", { roles: [validator.id], school_year: "3" });

  const wei = await pb.collection("weis").create({
    title: "WEI de test",
    year: "2026",
    registration_opens_at: inDays(-10),
    parcours_starts_at: inDays(-3),
    weekend_starts_at: inDays(5),
    weekend_ends_at: inDays(7),
  });

  await pb.collection("challenges").create({
    wei: wei.id,
    title: "Pyramide humaine",
    phase: "parcours",
    scope: "individual",
    difficulty: "2",
    points: 10,
    proof_type: ["image"],
    proof_count: 1,
    start_date: inDays(-2),
    end_date: inDays(4),
  });

  for (const name of ["ordinateur", "mobile"]) {
    const student = await createUser(`etudiant-${name}`);
    const team = await pb.collection("teams").create({ wei: wei.id, name: `Équipe ${name}`, color: "#1055c9" });
    await pb.collection("participations").create({
      wei: wei.id,
      user: student.id,
      team: team.id,
      role: "student",
      state: "assigned",
    });
  }
}
