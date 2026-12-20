import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, searchForWorkspaceRoot } from "vite";
import react from "@vitejs/plugin-react-swc";

const LEGAL_TEXTS_FOLDER = fileURLToPath(
  new URL("../docs/legal", import.meta.url),
);
const LEGAL_TEXT_LANGUAGES = ["es", "en"];

function readLastCommitDate(filePath) {
  return execFileSync("git", ["log", "-1", "--format=%cs", "--", filePath], {
    cwd: LEGAL_TEXTS_FOLDER,
    encoding: "utf8",
  }).trim();
}

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function readLegalTextDates({ requireCommittedDates }) {
  const dates = {};
  for (const language of LEGAL_TEXT_LANGUAGES) {
    for (const fileName of readdirSync(`${LEGAL_TEXTS_FOLDER}/${language}`)) {
      const legalTextPath = `${language}/${fileName}`;
      const lastCommitDate = readLastCommitDate(legalTextPath);
      if (!lastCommitDate && requireCommittedDates) {
        throw new Error(
          `No commit date for docs/legal/${legalTextPath}: commit it, and build from a clone with its history`,
        );
      }
      dates[legalTextPath] = lastCommitDate || todayIsoDate();
    }
  }
  return dates;
}

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  define: {
    "import.meta.env.LEGAL_TEXT_DATES": JSON.stringify(
      readLegalTextDates({ requireCommittedDates: command === "build" }),
    ),
  },
  server: {
    fs: {
      allow: [searchForWorkspaceRoot(process.cwd()), LEGAL_TEXTS_FOLDER],
    },
  },
}));
