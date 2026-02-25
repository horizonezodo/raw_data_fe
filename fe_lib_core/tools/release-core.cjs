#!/usr/bin/env node

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const projectPackagePath = path.join(rootDir, "package.json");
const DEFAULT_REGISTRY =
  process.env.EPAS_REGISTRY ||
  "https://nexus.dev.ngvgroup.vn/repository/npm-epas-hosted/";

if (!fs.existsSync(projectPackagePath)) {
  console.error(
    `[release:core] Không tìm thấy file package.json tại ${projectPackagePath}. Kiểm tra lại cấu trúc dự án hoặc cập nhật script release.`
  );
  process.exit(1);
}

const args = process.argv.slice(2);
const skipVersion = args.includes("--no-version");
const skipPublish = args.includes("--no-publish");
const dryRun = args.includes("--dry-run");

const tagIndex = args.indexOf("--tag");
let tag = null;
if (tagIndex !== -1) {
  if (args.length <= tagIndex + 1) {
    console.error("[release:core] Thiếu giá trị cho tham số --tag");
    process.exit(1);
  }
  tag = args[tagIndex + 1];
}

function log(message) {
  console.log(`[release:core] ${message}`);
}

function run(command) {
  log(`> ${command}`);
  execSync(command, { stdio: "inherit", cwd: rootDir });
}

function bumpPatch(version) {
  const parts = version.split(".").map((part) => Number(part));
  if (parts.length !== 3 || parts.some((part) => Number.isNaN(part))) {
    throw new Error(
      `Version "${version}" không hợp lệ, yêu cầu dạng <major>.<minor>.<patch>`
    );
  }
  parts[2] += 1;
  return parts.join(".");
}

const originalPackageContent = fs.readFileSync(projectPackagePath, "utf8");
const pkg = JSON.parse(originalPackageContent);
const originalVersion = pkg.version;
let newVersion = originalVersion;

try {
  if (!skipVersion) {
    newVersion = bumpPatch(originalVersion);
    pkg.version = newVersion;
    fs.writeFileSync(
      projectPackagePath,
      `${JSON.stringify(pkg, null, 2)}\n`,
      "utf8"
    );
    log(`Tăng phiên bản: ${originalVersion} -> ${newVersion}`);
  } else {
    log(`Bỏ qua bước tăng phiên bản (giữ nguyên ${originalVersion})`);
  }

  run("npx ng build core");

  // Copy README.md vào dist folder
  const readmeSource = path.join(rootDir, "README.md");
  const readmeDest = path.join(rootDir, "dist", "core", "README.md");
  if (fs.existsSync(readmeSource)) {
    fs.copyFileSync(readmeSource, readmeDest);
    log("Đã copy README.md vào dist folder");
  } else {
    log("Cảnh báo: Không tìm thấy README.md trong root");
  }

  // Copy styles vào dist folder
  const stylesSource = path.join(rootDir, "src", "lib", "styles");
  const stylesDest = path.join(rootDir, "dist", "core", "styles");
  if (fs.existsSync(stylesSource)) {
    // Tạo thư mục đích nếu chưa tồn tại
    if (!fs.existsSync(stylesDest)) {
      fs.mkdirSync(stylesDest, { recursive: true });
    }
    // Copy tất cả file .scss
    const files = fs.readdirSync(stylesSource);
    files.forEach((file) => {
      if (file.endsWith(".scss")) {
        const sourceFile = path.join(stylesSource, file);
        const destFile = path.join(stylesDest, file);
        fs.copyFileSync(sourceFile, destFile);
      }
    });
    log("Đã copy styles vào dist folder");
  } else {
    log("Cảnh báo: Không tìm thấy thư mục styles trong src/lib");
  }

  // Copy fonts vào dist folder
  const fontsSource = path.join(rootDir, "src", "lib", "fonts");
  const fontsDest = path.join(rootDir, "dist", "core", "fonts");
  if (fs.existsSync(fontsSource)) {
    // Copy toàn bộ thư mục fonts
    function copyRecursiveSync(src, dest) {
      const exists = fs.existsSync(src);
      const stats = exists && fs.statSync(src);
      const isDirectory = exists && stats.isDirectory();
      if (isDirectory) {
        if (!fs.existsSync(dest)) {
          fs.mkdirSync(dest, { recursive: true });
        }
        fs.readdirSync(src).forEach((childItemName) => {
          copyRecursiveSync(
            path.join(src, childItemName),
            path.join(dest, childItemName)
          );
        });
      } else {
        fs.copyFileSync(src, dest);
      }
    }
    copyRecursiveSync(fontsSource, fontsDest);
    log("Đã copy fonts vào dist folder");
  } else {
    log("Cảnh báo: Không tìm thấy thư mục fonts trong src/lib");
  }

  // Copy scripts vào dist folder
  const scriptsSource = path.join(rootDir, "scripts");
  const scriptsDest = path.join(rootDir, "dist", "core", "scripts");
  if (fs.existsSync(scriptsSource)) {
    function copyRecursiveSync(src, dest) {
      const exists = fs.existsSync(src);
      const stats = exists && fs.statSync(src);
      const isDirectory = exists && stats.isDirectory();
      if (isDirectory) {
        if (!fs.existsSync(dest)) {
          fs.mkdirSync(dest, { recursive: true });
        }
        fs.readdirSync(src).forEach((childItemName) => {
          copyRecursiveSync(
            path.join(src, childItemName),
            path.join(dest, childItemName)
          );
        });
      } else {
        fs.copyFileSync(src, dest);
      }
    }
    copyRecursiveSync(scriptsSource, scriptsDest);
    log("Đã copy scripts vào dist folder");
  } else {
    log("Cảnh báo: Không tìm thấy thư mục scripts trong root");
  }

  if (skipPublish) {
    log("Bỏ qua bước publish (--no-publish)");
  } else {
    let publishCommand = `npm publish ./dist/core --access public --registry=${DEFAULT_REGISTRY}`;
    if (tag) {
      publishCommand += ` --tag ${tag}`;
    }
    if (dryRun) {
      publishCommand += " --dry-run";
    }
    run(publishCommand);
  }

  log(`Hoàn tất release phiên bản ${newVersion}`);
} catch (error) {
  console.error(`[release:core] Lỗi: ${error.message || error}`);

  if (!skipVersion) {
    fs.writeFileSync(projectPackagePath, originalPackageContent, "utf8");
    log(`Đã khôi phục version về ${originalVersion}`);
  }

  process.exitCode = 1;
}

