#!/usr/bin/env node

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";
import {input, select} from "@inquirer/prompts";

// Resolve __dirname in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const templatesDir = path.join(__dirname, "templates");
const renamedFiles = {
  ".env.example": ".env",
  ".gitignore.template": ".gitignore"
};

// Recursive copy function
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

// Main generator function
async function generate() {
  try {
    // 1️⃣ Prompt user for project name and type
    const projectName = await input({
      message: "Enter your project name:",
      default: "my-mern-app"
    });

    const appType = await select({
      message: 'What type of app do you want to generate?',
      choices:[
        'Backend API only',
        'Full-stack with React (Vite)'
      ],
      default: 'Backend API only'
    })

    // `projectName` already obtained from `input()` above
    const projectPath = path.join(process.cwd(), projectName);
    const backendPath = path.join(projectPath, "backend");

    // 2️⃣ Create project folder and backend folder
    if (!fs.existsSync(projectPath)) fs.mkdirSync(projectPath);
    if (!fs.existsSync(backendPath)) fs.mkdirSync(backendPath);

    // 3️⃣ Copy templates into backend folder
    console.log("Generating backend files...");
    copyRecursive(templatesDir, backendPath);

    // 4️⃣ Initialize Node.js project inside backend
    console.log("Initializing Node.js project...");
    execSync("npm init -y", { stdio: "inherit", cwd: backendPath });

    // 5️⃣ Modify package.json
    const pkgPath = path.join(backendPath, "package.json");
    const pkgJSON = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));

    pkgJSON.name = projectName + "-backend";
    pkgJSON.scripts = {
      start: "node server.js",
      dev: "nodemon server.js"
    };
    pkgJSON.dependencies = pkgJSON.dependencies || {};
    pkgJSON.devDependencies = pkgJSON.devDependencies || {};
    pkgJSON.keywords = ["mern", "express", "mongoose", "generator", "cli"];

    fs.writeFileSync(pkgPath, JSON.stringify(pkgJSON, null, 2));
    console.log("✅ package.json configured successfully");

    // 6️⃣ Install backend dependencies
    console.log("Installing backend dependencies...");
    execSync("npm install express mongoose dotenv morgan cors", { stdio: "inherit", cwd: backendPath });
    execSync("npm install --save-dev nodemon", { stdio: "inherit", cwd: backendPath });

    // 7️⃣ If full-stack, generate frontend with Vite + React
    if (appType === "Full-stack with React (Vite)") {
      const frontendPath = path.join(projectPath, "frontend");
      if (!fs.existsSync(frontendPath)) fs.mkdirSync(frontendPath);

      console.log("Creating frontend with Vite + React...");
      // Use `npm create vite@latest` with options
      // `--template react` ensures JS and not TypeScript
      execSync(
        `npm create vite@latest . -- --template react`,
        { stdio: "inherit", cwd: frontendPath }
      );

      console.log("Installing frontend dependencies...");
      execSync("npm install", { stdio: "inherit", cwd: frontendPath });

      console.log("✅ Frontend created successfully in 'frontend/'");
    }

    console.log(`Project '${projectName}' created successfully!`);
    console.log(`Your backend is in '${path.relative(process.cwd(), backendPath)}'`);
    if (appType === "Full-stack with React (Vite)") {
      console.log(`Your frontend is in '${path.relative(process.cwd(), path.join(projectPath, "frontend"))}'`);
    }
  } catch (err) {
    console.error("Error generating project:", err);
  }
}

// Run generator
generate();
