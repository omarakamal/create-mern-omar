#!/usr/bin/env node

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

// Resolve __dirname in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const templatesDir = path.join(__dirname, "templates");
const targetDir = process.cwd();

const renamedFiles = {
  ".env.example": ".env",
  ".gitignore.template": ".gitignore"
};

// -------------------------
// Recursive copy function
// -------------------------
function copyRecursive(src, dest) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });

  for (const item of fs.readdirSync(src)) {
    const srcPath = path.join(src, item);
    const finalName = renamedFiles[item] || item;
    const destPath = path.join(dest, finalName);

    const stat = fs.statSync(srcPath);

    if (stat.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
      console.log(`Created: ${destPath}`);
    }
  }
}

// -------------------------
// Main generator function
// -------------------------
try {
  console.log("Generating project structure...");
  copyRecursive(templatesDir, targetDir);
  console.log("✅ Project files created successfully");

  // Initialize Node.js project
  console.log("Initializing Node.js project...");
  execSync("npm init -y", { stdio: "inherit", cwd: targetDir });

  // Read package.json
  const pkgPath = path.join(targetDir, "package.json");
  const pkgJSON = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));

  // Modify package.json
  pkgJSON.scripts = {
    start: "node server.js",
    dev: "nodemon server.js"
  };
  pkgJSON.dependencies = pkgJSON.dependencies || {};
  pkgJSON.devDependencies = pkgJSON.devDependencies || {};
  pkgJSON.keywords = ["mern", "express", "mongoose", "generator"];

  // Write back
  fs.writeFileSync(pkgPath, JSON.stringify(pkgJSON, null, 2));
  console.log("✅ package.json configured successfully");

  // Install dependencies
  console.log("Installing dependencies...");
  execSync("npm install express mongoose dotenv morgan cors", { stdio: "inherit", cwd: targetDir });
  execSync("npm install --save-dev nodemon", { stdio: "inherit", cwd: targetDir });

  console.log("🚀 Project setup complete! Your Node.js app is ready.");
} catch (err) {
  console.error("❌ Error generating project:", err);
}
