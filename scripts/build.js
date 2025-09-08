import fixImports from "./fix-imports.js";
import { DEFAULT_TEMPLATE_FOLDER } from "../dist/lib/constants.js";
import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

fixImports();

function copyTemplate() {
  const templateFolder = path.join(__dirname, "..", DEFAULT_TEMPLATE_FOLDER);
  const targetFolder = path.join(
    __dirname,
    "..",
    "dist",
    DEFAULT_TEMPLATE_FOLDER
  );
  fs.copySync(templateFolder, targetFolder);
}

copyTemplate();
