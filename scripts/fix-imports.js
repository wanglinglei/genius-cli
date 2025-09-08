#!/usr/bin/env node

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function fixImportsInFile(filePath) {
  const content = fs.readFileSync(filePath, "utf-8");

  // 修复相对导入，添加.js扩展名
  const fixedContent = content.replace(
    /from\s+["'](\.[^"']*?)["']/g,
    (match, importPath) => {
      // 如果已经有扩展名，则不修改
      if (importPath.endsWith(".js") || importPath.endsWith(".json")) {
        return match;
      }
      // 添加.js扩展名
      return match.replace(importPath, importPath + ".js");
    }
  );

  // 同样修复import语句
  const finalContent = fixedContent.replace(
    /import\s+.*?\s+from\s+["'](\.[^"']*?)["']/g,
    (match, importPath) => {
      if (importPath.endsWith(".js") || importPath.endsWith(".json")) {
        return match;
      }
      return match.replace(importPath, importPath + ".js");
    }
  );

  if (content !== finalContent) {
    fs.writeFileSync(filePath, finalContent);
    console.log(`Fixed imports in: ${filePath}`);
  }
}

function processDirectory(dirPath) {
  const items = fs.readdirSync(dirPath);

  for (const item of items) {
    const itemPath = path.join(dirPath, item);
    const stat = fs.statSync(itemPath);

    if (stat.isDirectory()) {
      processDirectory(itemPath);
    } else if (item.endsWith(".js")) {
      fixImportsInFile(itemPath);
    }
  }
}

function fixImports() {
  // 处理dist目录
  const distPath = path.join(__dirname, "../dist");
  if (fs.existsSync(distPath)) {
    console.log("Fixing ES module imports in dist directory...");
    processDirectory(distPath);
    console.log("Import fixing completed!");
  } else {
    console.log("dist directory not found");
  }
}

export default fixImports;
