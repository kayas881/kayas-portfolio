#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const schemaPath = path.join(rootDir, 'project-schema.json');
const publicDir = path.join(rootDir, 'public');
const publicProjectsDir = path.join(publicDir, 'projects');
const dataDir = path.join(rootDir, 'src', 'data');
const outputFile = path.join(dataDir, 'projects.generated.json');

// Ensure target directories exist
if (!fs.existsSync(publicProjectsDir)) {
  fs.mkdirSync(publicProjectsDir, { recursive: true });
}
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Read schema
let schema = null;
if (fs.existsSync(schemaPath)) {
  try {
    schema = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
    console.log(`[compile-projects] Loaded schema: ${schema.title || 'PortfolioProject'}`);
  } catch (err) {
    console.warn(`[compile-projects] Warning: Could not parse schema: ${err.message}`);
  }
}

// Ignored folders during workspace scan
const IGNORED_DIRS = new Set([
  'node_modules',
  'dist',
  'build',
  '.git',
  '.claude',
  'scripts',
  'src',
  'public',
  '.gemini',
  '.next',
  '.vercel'
]);

console.log('[compile-projects] Scanning workspace for project folders...');

const entries = fs.readdirSync(rootDir, { withFileTypes: true });
const validProjects = [];
const seenIds = new Set();
const seenSlugs = new Set();
const validRecruiterAreas = new Set(['full-stack', 'ai', 'research', 'infrastructure']);
const validKinds = new Set(['project', 'contribution']);
const isHttpsUrl = (value) => typeof value === 'string' && value.startsWith('https://') && URL.canParse(value);
const isIsoDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

for (const entry of entries) {
  if (!entry.isDirectory() || IGNORED_DIRS.has(entry.name)) {
    continue;
  }

  const projectJsonPath = path.join(rootDir, entry.name, 'project.json');
  if (!fs.existsSync(projectJsonPath)) {
    continue;
  }

  try {
    const rawContent = fs.readFileSync(projectJsonPath, 'utf-8');
    const project = JSON.parse(rawContent);

    // Basic structural validation
    const required = [
      'id',
      'title',
      'slug',
      'category',
      'tagline',
      'repoUrl',
      'featuredPriority',
      'techStack',
      'architectureHighlights',
      'media'
    ];

    const missing = required.filter((field) => project[field] === undefined);
    if (missing.length > 0) {
      console.error(`[compile-projects] ❌ Project in "${entry.name}" missing required fields: ${missing.join(', ')}`);
      continue;
    }

    const kind = project.kind ?? 'project';
    if (!validKinds.has(kind)) {
      console.error(`[compile-projects] ❌ Unknown kind "${project.kind}" in "${entry.name}"`);
      continue;
    }

    // A contribution to someone else's codebase has no media of its own.
    if (kind === 'project' && project.presentationMode === undefined) {
      console.error(`[compile-projects] ❌ Project in "${entry.name}" missing required fields: presentationMode`);
      continue;
    }

    if (project.presentationMode === 'LIVE_EMBED' && !project.liveUrl) {
      console.error(`[compile-projects] ❌ Project in "${entry.name}" is LIVE_EMBED but missing liveUrl`);
      continue;
    }

    if (seenIds.has(project.id) || seenSlugs.has(project.slug)) {
      console.error(`[compile-projects] Duplicate project id or slug in "${entry.name}"`);
      continue;
    }

    if (project.areas && (!Array.isArray(project.areas) || project.areas.some((area) => !validRecruiterAreas.has(area)))) {
      console.error(`[compile-projects] Invalid recruiter area in "${entry.name}"`);
      continue;
    }

    if (project.artifacts !== undefined && (!Array.isArray(project.artifacts) || project.artifacts.some((item) =>
      typeof item?.label !== 'string' || !item.label.trim() ||
      typeof item.url !== 'string' || !item.url.startsWith('https://') || !URL.canParse(item.url)
    ))) {
      console.error('[compile-projects] Expected a descriptive label and HTTPS URL for each artifact in ' + entry.name);
      continue;
    }

    if (project.results && (!Array.isArray(project.results) || project.results.some((result) => !result.label || !result.value || !result.method))) {
      console.error(`[compile-projects] Every measured result in "${entry.name}" requires label, value, and method`);
      continue;
    }

    // A usage figure without a date and a source cannot be checked, so it is rejected.
    if (project.traction !== undefined && (!Array.isArray(project.traction) || project.traction.some((item) =>
      !item?.label || !item.value || !isIsoDate(item.asOf) || !isHttpsUrl(item.sourceUrl)
    ))) {
      console.error(`[compile-projects] ❌ Every traction figure in "${entry.name}" requires label, value, asOf (YYYY-MM-DD) and an HTTPS sourceUrl`);
      continue;
    }

    if (project.related !== undefined && (!Array.isArray(project.related) || project.related.some((item) =>
      !item?.label || !isHttpsUrl(item.url)
    ))) {
      console.error(`[compile-projects] ❌ Every related link in "${entry.name}" requires a label and an HTTPS url`);
      continue;
    }

    seenIds.add(project.id);
    seenSlugs.add(project.slug);

    // Process and copy local screenshot assets into public/projects/[projectId]/
    const destProjectDir = path.join(publicProjectsDir, project.id);
    if (!fs.existsSync(destProjectDir)) {
      fs.mkdirSync(destProjectDir, { recursive: true });
    }

    const processedScreenshots = [];
    if (Array.isArray(project.media?.screenshots)) {
      for (const sc of project.media.screenshots) {
        // Resolve source path relative to workspace root
        const srcPath = path.join(rootDir, sc.path);
        const targetFilename = path.basename(sc.path);
        const destPath = path.join(destProjectDir, targetFilename);

        if (fs.existsSync(srcPath)) {
          fs.copyFileSync(srcPath, destPath);
        } else {
          console.warn(`[compile-projects] ⚠️ Screenshot not found at "${sc.path}", checking folder root...`);
          // Fallback search within project directory
          const fallbackPath = path.join(rootDir, entry.name, targetFilename);
          if (fs.existsSync(fallbackPath)) {
            fs.copyFileSync(fallbackPath, destPath);
          }
        }

        const webPath = `/projects/${project.id}/${encodeURIComponent(targetFilename)}`;
        processedScreenshots.push({
          ...sc,
          webPath,
          sourcePath: sc.path
        });
      }
    }

    let processedCoverImage;
    if (project.media?.coverImage?.path) {
      const coverPath = path.join(rootDir, project.media.coverImage.path);
      const coverFilename = path.basename(project.media.coverImage.path);
      const coverDestination = path.join(destProjectDir, coverFilename);

      if (fs.existsSync(coverPath)) {
        fs.copyFileSync(coverPath, coverDestination);
        processedCoverImage = {
          ...project.media.coverImage,
          webPath: `/projects/${project.id}/${encodeURIComponent(coverFilename)}`,
          sourcePath: project.media.coverImage.path,
        };
      } else {
        console.warn(`[compile-projects] Cover image not found at "${project.media.coverImage.path}" for "${entry.name}"`);
      }
    }

    // Create normalized project object
    const normalizedProject = {
      ...project,
      localDirectory: entry.name,
      media: {
        ...project.media,
        ...(processedCoverImage ? { coverImage: processedCoverImage } : {}),
        screenshots: processedScreenshots
      }
    };

    validProjects.push(normalizedProject);
    console.log(`[compile-projects] ✓ Ingested "${project.title}" (${project.presentationMode ?? kind}) - ${processedScreenshots.length} screenshots`);
  } catch (err) {
    console.error(`[compile-projects] ❌ Failed to parse project.json in "${entry.name}": ${err.message}`);
  }
}

// Sort by featuredPriority (1 = highest priority)
validProjects.sort((a, b) => (a.featuredPriority || 99) - (b.featuredPriority || 99));

// Output master generated JSON
fs.writeFileSync(outputFile, JSON.stringify(validProjects, null, 2), 'utf-8');

console.log('\n======================================================');
console.log(`[compile-projects] Success! Ingested ${validProjects.length} projects into:`);
console.log(`  -> ${path.relative(rootDir, outputFile)}`);
console.log(`  -> Media synchronized into: ${path.relative(rootDir, publicProjectsDir)}`);
console.log('======================================================\n');
