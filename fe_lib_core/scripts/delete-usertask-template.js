const fs = require('fs/promises');
const path = require('path');

// Helper function to convert kebab-case to camelCase
function toCamelCase(str) {
  return str
    .split('-')
    .map((word, index) =>
      index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join('');
}

// Remove directory recursively
async function removeDir(dirPath) {
  try {
    await fs.rm(dirPath, { recursive: true, force: true });
    return true;
  } catch {
    return false;
  }
}

// Update app.routes.ts to remove routes
async function removeFromAppRoutes(usertaskName) {
  const appRoutesPath = path.join(process.cwd(), 'src', 'app', 'app.routes.ts');

  try {
    let content = await fs.readFile(appRoutesPath, 'utf-8');

    const camelName = toCamelCase(usertaskName);
    const routesVarName = `${camelName}Routes`;
    const importPath = `@/components/${usertaskName}/${usertaskName}.routes`;

    /**
     * Remove import:
     * import { xxxRoutes } from '@/components/xxx/xxx.routes';
     */
    const importRegex = new RegExp(
      `^import\\s*\\{\\s*${routesVarName}\\s*\\}\\s*from\\s*['"]${importPath.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&',
      )}['"];?\\r?\\n`,
      'gm',
    );
    content = content.replace(importRegex, '');

    /**
     * Remove spread:
     *   ...xxxRoutes,
     */
    const spreadRegex = new RegExp(
      `^\\s*\\.\\.\\.${routesVarName},\\r?\\n`,
      'gm',
    );
    content = content.replace(spreadRegex, '');

    // Cleanup multiple empty lines
    content = content.replace(/\n{3,}/g, '\n\n');

    await fs.writeFile(appRoutesPath, content, 'utf-8');
    console.log(`Removed ${routesVarName} from app.routes.ts`);
  } catch (error) {
    console.warn(
      `⚠️  Warning: Could not update app.routes.ts: ${error.message}`,
    );
    console.warn(
      `   Please manually remove import { ${toCamelCase(
        usertaskName,
      )}Routes } and ...${toCamelCase(usertaskName)}Routes`,
    );
  }
}

// Main function to delete template
async function deleteTemplate(usertaskName) {
  const baseDir = path.join(process.cwd(), 'src', 'components', usertaskName);

  console.log(`Deleting template for: ${usertaskName}`);
  console.log(`Base directory: ${baseDir}`);

  try {
    await fs.access(baseDir);
  } catch {
    console.error(`❌ Error: Directory ${baseDir} does not exist`);
    process.exit(1);
  }

  const removed = await removeDir(baseDir);
  if (!removed) {
    console.error(`❌ Error: Could not delete directory ${baseDir}`);
    process.exit(1);
  }

  console.log(`Deleted directory: ${baseDir}`);

  await removeFromAppRoutes(usertaskName);

  console.log(`\n✅ Template deletion completed for: ${usertaskName}`);
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error('❌ Error: Please provide a usertask name');
    console.log('Usage: npm run delete:usertask -- <usertask-name>');
    process.exit(1);
  }

  const usertaskName = args[0];
  if (!/^[a-z][a-z0-9-]*$/.test(usertaskName)) {
    console.error(
      '❌ Error: Usertask name must be in kebab-case (lowercase, hyphens allowed)',
    );
    process.exit(1);
  }

  console.log(
    `⚠️  Warning: This will delete src/components/${usertaskName} and update app.routes.ts`,
  );
  console.log('   Press Ctrl+C to cancel, continuing in 3 seconds...\n');

  await new Promise((resolve) => setTimeout(resolve, 3000));

  await deleteTemplate(usertaskName);
}

main();
