import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const topologySource = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SystemTopology.tsx'), 'utf8');
const projects = JSON.parse(fs.readFileSync(path.join(rootDir, 'src', 'data', 'projects.generated.json'), 'utf8'));

let passed = 0;
let failed = 0;
const runTest = (name, test) => {
  try {
    test();
    passed += 1;
    console.log(`  [PASS] ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`  [FAIL] ${name}: ${error.message}`);
  }
};

console.log('================================================================');
console.log('DATA-DRIVEN TOPOLOGY REGRESSION TEST');
console.log('================================================================\n');

runTest('Topology derives domain nodes and project coordinates from canonical data', () => {
  assert.ok(topologySource.includes('new Set(projects.map((project) => project.category))'));
  assert.ok(topologySource.includes('projects.map((project, index)'));
  assert.ok(!topologySource.includes("'raceos': { x:"), 'Found obsolete hard-coded project coordinate');
});

runTest('Topology derives shared technology connections from project stacks', () => {
  assert.ok(topologySource.includes('techDefinitions'));
  assert.ok(topologySource.includes('techMatchers'));
  assert.ok(topologySource.includes('project.techStack'));
});

runTest('Canonical project data has unique deep-link keys and valid primary domains', () => {
  assert.equal(new Set(projects.map((project) => project.id)).size, projects.length);
  assert.equal(new Set(projects.map((project) => project.slug)).size, projects.length);
  assert.ok(projects.every((project) => typeof project.category === 'string' && project.category.length > 0));
});

runTest('Topology retains accessible interaction and cubic routing', () => {
  assert.ok(topologySource.includes('preserveAspectRatio="xMidYMid meet"'));
  assert.ok(topologySource.includes('pathD = `M ${startX} ${startY} C'));
  assert.ok(topologySource.includes('aria-label={`Open ${proj.title} in the workbench`}'));
});

console.log('\n================================================================');
console.log(`SUMMARY: ${passed + failed} tests run, ${passed} passed, ${failed} failed.`);
console.log('================================================================');
process.exit(failed === 0 ? 0 : 1);
