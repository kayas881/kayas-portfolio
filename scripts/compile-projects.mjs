#!/usr/bin/env node
import fs from 'node:fs';
import crypto from 'node:crypto';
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
const caseStudiesFile = path.join(dataDir, 'caseStudies.generated.json');
const demosFile = path.join(dataDir, 'demos.generated.json');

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
// Listening demos, by project id. See "Listening demos" below.
const demos = {};
const seenIds = new Set();
const seenSlugs = new Set();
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

    // A still of the video's own shape, shown until the video starts.
    let videoDetails = project.media?.videoDetails;
    if (videoDetails?.poster) {
      const posterFilename = path.basename(videoDetails.poster);
      fs.copyFileSync(path.join(rootDir, videoDetails.poster), path.join(destProjectDir, posterFilename));
      videoDetails = { ...videoDetails, posterWebPath: `/projects/${project.id}/${encodeURIComponent(posterFilename)}` };
    }

    // Create normalized project object
    const normalizedProject = {
      ...project,
      localDirectory: entry.name,
      media: {
        ...project.media,
        ...(videoDetails ? { videoDetails } : {}),
        ...(processedCoverImage ? { coverImage: processedCoverImage } : {}),
        screenshots: processedScreenshots
      }
    };

    // Listening demos
    //
    // A project folder may hold a listening-demo.json (written by
    // scripts/prepare-listening-demo.py) and the recordings it names, in audio/.
    // Each recording is checked against the hash recorded for it, so the site
    // can only ever serve the published file, and is then copied to public/.
    const demoPath = path.join(rootDir, entry.name, 'listening-demo.json');
    if (fs.existsSync(demoPath)) {
      const demo = JSON.parse(fs.readFileSync(demoPath, 'utf-8'));
      const audioDir = path.join(destProjectDir, 'audio');
      fs.mkdirSync(audioDir, { recursive: true });
      for (const clip of demo.clips) {
        const source = path.join(rootDir, entry.name, 'audio', clip.file);
        const digest = crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex');
        if (digest !== clip.sha256) throw new Error(`recording "${clip.file}" does not match its published SHA-256`);
        fs.copyFileSync(source, path.join(audioDir, clip.file));
        clip.src = `/projects/${project.id}/audio/${encodeURIComponent(clip.file)}`;
      }
      demos[project.id] = demo;
      console.log(`[compile-projects] ✓ Listening demo for "${project.title}" - ${demo.clips.length} recordings, hashes match`);
    }

    validProjects.push(normalizedProject);
    console.log(`[compile-projects] ✓ Ingested "${project.title}" (${project.presentationMode ?? kind}) - ${processedScreenshots.length} screenshots`);
  } catch (err) {
    console.error(`[compile-projects] ❌ Failed to parse project.json in "${entry.name}": ${err.message}`);
  }
}

// ---------------------------------------------------------------------------
// Case studies
//
// A project folder may hold a case-study.md: front matter (title, summary and
// an optional slug and order) followed by prose in a small subset of Markdown. The prose
// is parsed here so the site renders data and ships no Markdown parser.
//
// Supported: "## " and "### " headings, paragraphs, "- " and "1. " lists,
// "> " blocks (shown as an evidence box), a figure on its own line written as
// ![alt text](file.png "Caption") where the file is one of the project's
// screenshots, a line reading {{listen}} where the project's listening demo
// goes, and inline **bold**, *italic*, `code`, [text](https://...) and
// [[project-slug|text]] links. Anything else stops the build, so a study
// cannot be published half-rendered.
// ---------------------------------------------------------------------------

const INLINE_PATTERN =
  /\[\[([a-z0-9-]+)\|([^\]]+)\]\]|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*/g;

function parseInline(text, context) {
  const nodes = [];
  let lastIndex = 0;
  for (const match of text.matchAll(INLINE_PATTERN)) {
    if (match.index > lastIndex) nodes.push({ type: 'text', text: text.slice(lastIndex, match.index) });
    const [, projectKey, projectLabel, linkLabel, linkHref, strong, code, em] = match;
    if (projectKey) {
      if (!context.projectKeys.has(projectKey)) throw new Error(`links to an unknown project "${projectKey}"`);
      nodes.push({ type: 'project', project: projectKey, text: projectLabel });
    } else if (linkLabel) {
      if (!isHttpsUrl(linkHref)) throw new Error(`link "${linkLabel}" needs an https address, got "${linkHref}"`);
      nodes.push({ type: 'link', href: linkHref, text: linkLabel });
    } else if (strong) nodes.push({ type: 'strong', text: strong });
    else if (code) nodes.push({ type: 'code', text: code });
    else nodes.push({ type: 'em', text: em });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) nodes.push({ type: 'text', text: text.slice(lastIndex) });
  return nodes;
}

const headingId = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function parseBlocks(lines, context) {
  const blocks = [];
  let index = 0;
  const listItem = /^(-|\d+\.)\s+(.*)$/;

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
    } else if (/^#{2,3}\s/.test(line)) {
      const level = line.startsWith('### ') ? 3 : 2;
      const text = line.replace(/^#{2,3}\s+/, '').trim();
      blocks.push({ type: 'heading', level, text, id: headingId(text) });
      index += 1;
    } else if (line.trim() === '{{listen}}') {
      if (!context.demos[context.project.id]) throw new Error('uses {{listen}} but the project has no listening-demo.json');
      blocks.push({ type: 'demo' });
      index += 1;
    } else if (line.startsWith('![')) {
      const figure = line.trim().match(/^!\[([^\]]+)\]\(([^\s)]+)(?:\s+"([^"]+)")?\)$/);
      if (!figure) throw new Error(`cannot read the figure "${line.slice(0, 40)}"`);
      const [, alt, filename, caption] = figure;
      const shot = context.project.media?.screenshots?.find((item) => item.filename === filename);
      if (!shot) throw new Error(`figure "${filename}" is not one of the project's screenshots`);
      blocks.push({
        type: 'figure',
        src: `/projects/${context.project.id}/${filename}`,
        alt,
        caption: caption || '',
        width: shot.width,
        height: shot.height,
      });
      index += 1;
    } else if (/^(#|\||```)/.test(line)) {
      throw new Error(`unsupported Markdown: "${line.slice(0, 40)}"`);
    } else if (line.startsWith('>')) {
      const inner = [];
      while (index < lines.length && lines[index].startsWith('>')) {
        inner.push(lines[index].replace(/^>\s?/, ''));
        index += 1;
      }
      blocks.push({ type: 'evidence', blocks: parseBlocks(inner, context) });
    } else if (listItem.test(line)) {
      const ordered = /^\d/.test(line);
      const items = [];
      while (index < lines.length && (listItem.test(lines[index]) || /^\s{2,}\S/.test(lines[index]))) {
        const item = lines[index].match(listItem);
        if (item) items.push(item[2]);
        else items[items.length - 1] += ` ${lines[index].trim()}`;
        index += 1;
      }
      blocks.push({ type: 'list', ordered, items: items.map((item) => parseInline(item, context)) });
    } else {
      const paragraph = [];
      while (
        index < lines.length && lines[index].trim() &&
        !/^(#|>|!\[|\||```|\{\{)/.test(lines[index]) && !listItem.test(lines[index])
      ) {
        paragraph.push(lines[index].trim());
        index += 1;
      }
      blocks.push({ type: 'paragraph', content: parseInline(paragraph.join(' '), context) });
    }
  }
  return blocks;
}

const countWords = (blocks) =>
  blocks.reduce((total, block) => {
    if (block.type === 'heading') return total + block.text.split(/\s+/).length;
    if (block.type === 'evidence') return total + countWords(block.blocks);
    if (block.type === 'demo') return total;
    if (block.type === 'figure') return total + block.caption.split(/\s+/).filter(Boolean).length;
    const runs = block.type === 'list' ? block.items.flat() : block.content;
    return total + runs.reduce((sum, node) => sum + node.text.split(/\s+/).filter(Boolean).length, 0);
  }, 0);

function parseCaseStudy(source, project, context) {
  const match = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error('needs front matter between two "---" lines');

  const meta = {};
  for (const line of match[1].split('\n')) {
    if (!line.trim()) continue;
    const field = line.match(/^([a-z]+):\s*(.+)$/i);
    if (!field) throw new Error(`cannot read front matter line "${line}"`);
    meta[field[1]] = field[2].trim();
  }
  for (const field of ['title', 'summary']) {
    if (!meta[field]) throw new Error(`front matter is missing "${field}"`);
  }
  if (meta.order && !/^\d+$/.test(meta.order)) throw new Error('front matter "order" must be a whole number');

  const blocks = parseBlocks(match[2].split('\n'), context);
  if (!blocks.some((block) => block.type === 'heading')) throw new Error('has no "## " sections');
  const words = countWords(blocks);

  return {
    slug: meta.slug || project.slug,
    order: meta.order ? Number(meta.order) : 99,
    projectId: project.id,
    title: meta.title,
    summary: meta.summary,
    words,
    // About 220 words a minute, which is ordinary reading speed for prose like this.
    minutes: Math.max(1, Math.round(words / 220)),
    blocks,
  };
}

const caseStudies = [];
const caseContext = { demos, projectKeys: new Set(validProjects.flatMap((project) => [project.id, project.slug])) };

for (const project of validProjects) {
  const studyPath = path.join(rootDir, project.localDirectory, 'case-study.md');
  if (!fs.existsSync(studyPath)) continue;
  try {
    const study = parseCaseStudy(fs.readFileSync(studyPath, 'utf-8'), project, { ...caseContext, project });
    if (caseStudies.some((other) => other.slug === study.slug)) throw new Error(`reuses the slug "${study.slug}"`);
    caseStudies.push(study);
    console.log(`[compile-projects] ✓ Case study "${study.title}" - ${study.words} words, ${study.minutes} min`);
  } catch (err) {
    console.error(`[compile-projects] ❌ Case study in "${project.localDirectory}" ${err.message}`);
    process.exitCode = 1;
  }
}

// Studies with an "order" in their front matter come first, lowest number first.
// The rest keep the order of their folders.
caseStudies.sort((a, b) => a.order - b.order);
for (const study of caseStudies) delete study.order;

// Sort by featuredPriority (1 = highest priority)
validProjects.sort((a, b) => (a.featuredPriority || 99) - (b.featuredPriority || 99));

// Output master generated JSON
fs.writeFileSync(outputFile, JSON.stringify(validProjects, null, 2), 'utf-8');
fs.writeFileSync(caseStudiesFile, JSON.stringify(caseStudies, null, 2), 'utf-8');
fs.writeFileSync(demosFile, JSON.stringify(demos, null, 2), 'utf-8');

console.log('\n======================================================');
console.log(`[compile-projects] Success! Ingested ${validProjects.length} projects into:`);
console.log(`  -> ${path.relative(rootDir, outputFile)}`);
console.log(`  -> ${path.relative(rootDir, caseStudiesFile)} (${caseStudies.length} case studies)`);
console.log(`  -> Media synchronized into: ${path.relative(rootDir, publicProjectsDir)}`);
console.log('======================================================\n');
