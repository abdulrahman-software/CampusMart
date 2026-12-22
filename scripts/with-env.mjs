import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const [executable, ...args] = process.argv.slice(2);
if (!executable) throw new Error("Provide a local executable and its arguments.");

const commandPath = resolve(process.cwd(), executable);
const result = spawnSync(commandPath, args, {
  env: process.env,
  stdio: "inherit",
});

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
