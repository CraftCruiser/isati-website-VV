import { execFileSync, spawn } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";
import { ADMIN_EMAIL, API_URL, PASSWORD } from "./env.ts";

const backend = path.resolve(process.env.BACKEND_DIR ?? "../isati-backend-VV");
const pocketbase = path.join(backend, process.platform === "win32" ? "pocketbase.exe" : "pocketbase");
const data = path.resolve("e2e/.data");

const options = [
  `--dir=${data}`,
  `--hooksDir=${path.join(backend, "pb_hooks")}`,
  `--migrationsDir=${path.join(backend, "pb_migrations")}`,
  "--automigrate=false",
];

rmSync(data, { recursive: true, force: true });
execFileSync(pocketbase, ["superuser", "upsert", ADMIN_EMAIL, PASSWORD, ...options], { stdio: "inherit" });
spawn(pocketbase, ["serve", `--http=${new URL(API_URL).host}`, ...options], { stdio: "inherit" });
