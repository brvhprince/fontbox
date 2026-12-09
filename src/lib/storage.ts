import "server-only";

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(process.cwd(), process.env.STORAGE_DIR ?? "storage");

const resolve = (key: string) => {
  const full = path.resolve(root, key);
  if (!full.startsWith(root + path.sep)) throw new Error("Invalid storage key");
  return full;
};

export const storage = {
  async put(key: string, body: Buffer) {
    const full = resolve(key);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, body);
  },
  read: (key: string) => readFile(resolve(key)),
  async remove(key: string) {
    await rm(resolve(key), { force: true });
  }
};
