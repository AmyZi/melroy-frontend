import { randomBytes, scryptSync } from "node:crypto";
import readline from "node:readline/promises";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const password = await rl.question("New password (12+ characters): ");
rl.close();

if (password.length < 12) {
  console.error("Too short.");
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64).toString("hex");
console.log(`\nADMIN_PASSWORD_HASH=${salt}:${hash}`);