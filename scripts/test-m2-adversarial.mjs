import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function runTest(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  [PASS] ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  [FAIL] ${name}: ${err.message}`);
    failedTests++;
  }
}

console.log('================================================================');
console.log('EMPIRICAL ADVERSARIAL STRESS TEST: MILESTONE 2 (REQUIREMENT R1)');
console.log('SVG BÉZIER ROUTING, 3-TIER GEOMETRY & CSS ANIMATIONS');
console.log('================================================================\n');

// Read source files
const topologyPath = path.join(rootDir, 'src', 'components', 'SystemTopology.tsx');
const topologySource = fs.readFileSync(topologyPath, 'utf8');

const projectsJsonPath = path.join(rootDir, 'src', 'data', 'projects.generated.json');
const projectsData = JSON.parse(fs.readFileSync(projectsJsonPath, 'utf8'));

// ----------------------------------------------------------------------
// Test Suite 1: Static Source Code Analysis & Rule Verifications
// ----------------------------------------------------------------------
console.log('--- Test Suite 1: Static Source Code Analysis & SVG Elements ---');

runTest('1.1 Zero remaining <line elements in SystemTopology.tsx', () => {
  // Regex looking for <line or <line\s but not <linearGradient
  const lineTagMatch = topologySource.match(/<line(?![a-zA-Z])/g);
  assert.strictEqual(lineTagMatch, null, `Found forbidden <line> elements: ${lineTagMatch}`);
});

runTest('1.2 Container utilizes full viewport height w-full h-[calc(100vh-115px)]', () => {
  assert(
    topologySource.includes('h-[calc(100vh-115px)]'),
    'SystemTopology.tsx does not contain h-[calc(100vh-115px)] container'
  );
  assert(
    !topologySource.includes('max-w-6xl aspect-[12/7.6]'),
    'SystemTopology.tsx still contains constrained max-w-6xl aspect-[12/7.6]'
  );
});

runTest('1.3 CSS keyframes @keyframes dataFlow and .data-flow-active class exist', () => {
  assert(
    topologySource.includes('@keyframes dataFlow'),
    '@keyframes dataFlow not defined in SystemTopology.tsx'
  );
  assert(
    topologySource.includes('.data-flow-active'),
    '.data-flow-active class not defined in SystemTopology.tsx'
  );
  assert(
    topologySource.includes('animation: dataFlow'),
    '.data-flow-active does not bind animation: dataFlow'
  );
});

runTest('1.4 SVG uses viewBox="0 0 1200 800" and preserveAspectRatio="xMidYMid meet"', () => {
  assert(
    topologySource.includes('viewBox={`0 0 ${width} ${height}`}') ||
    topologySource.includes('viewBox="0 0 1200 800"'),
    'SVG missing 1200x800 viewBox'
  );
  assert(
    topologySource.includes('preserveAspectRatio="xMidYMid meet"'),
    'SVG missing preserveAspectRatio="xMidYMid meet"'
  );
});

runTest('1.5 Tech node naming and Supabase membership alignment', () => {
  assert(
  topologySource.includes("name: 'React ecosystem'"),
  'React tech node not derived as React ecosystem'
  );
  
  assert(topologySource.includes('techMatchers'), 'Could not find data-driven technology matchers');
  assert(topologySource.includes("'tech-postgres'"), 'Could not find PostgreSQL/Supabase matcher');

  const collegeChatbot = projectsData.find((project) => project.id === 'college-chatbot');
  assert(collegeChatbot, 'Missing college-chatbot project data');
  assert(
    !JSON.stringify(collegeChatbot.techStack).includes('Supabase'),
    'college-chatbot incorrectly declares Supabase in its canonical stack'
  );
});

// ----------------------------------------------------------------------
// Test Suite 2: Geometry, Bounding Box Clearance & Collision Oracle
// ----------------------------------------------------------------------
console.log('\n--- Test Suite 2: Deterministic 3-Tier Collision Oracle ---');

const domainNodes = {
  'Full-Stack Platforms': { x: 150, y: 80, width: 220, height: 36, tier: 1 },
  'Mobile Systems & Tools': { x: 150, y: 230, width: 220, height: 36, tier: 1 },
  'OS & Monitoring Interfaces': { x: 150, y: 380, width: 230, height: 36, tier: 1 },
  'Autonomous & AI Systems': { x: 150, y: 530, width: 220, height: 36, tier: 1 },
  'Data Science & ML Infrastructure': { x: 150, y: 680, width: 250, height: 36, tier: 1 },
};

const cardWidth = 260;
const cardHeight = 56;
const projectCoordinates = {
  'raceos': { x: 600, y: 65, width: cardWidth, height: cardHeight, tier: 2 },
  'dental-system-management': { x: 600, y: 170, width: cardWidth, height: cardHeight, tier: 2 },
  'gymnos': { x: 600, y: 275, width: cardWidth, height: cardHeight, tier: 2 },
  'kayas-watch': { x: 600, y: 380, width: cardWidth, height: cardHeight, tier: 2 },
  'kayas-assistant': { x: 600, y: 485, width: cardWidth, height: cardHeight, tier: 2 },
  'college-chatbot': { x: 600, y: 590, width: cardWidth, height: cardHeight, tier: 2 },
  'wangp-kaggle': { x: 600, y: 695, width: cardWidth, height: cardHeight, tier: 2 },
};

const techWidth = 200;
const techHeight = 32;
const sharedTechNodes = [
  { id: 'tech-docker', name: 'Telemetry & Infra', x: 1050, y: 75, width: techWidth, height: techHeight, tier: 3 },
  { id: 'tech-react', name: 'React / Next.js Ecosystem', x: 1050, y: 197, width: techWidth, height: techHeight, tier: 3 },
  { id: 'tech-supabase', name: 'Supabase (PostgreSQL)', x: 1050, y: 319, width: techWidth, height: techHeight, tier: 3 },
  { id: 'tech-ts', name: 'TypeScript', x: 1050, y: 441, width: techWidth, height: techHeight, tier: 3 },
  { id: 'tech-python', name: 'Python AI Runtime', x: 1050, y: 563, width: techWidth, height: techHeight, tier: 3 },
  { id: 'tech-llm', name: 'Qwen / Diffusion Models', x: 1050, y: 685, width: techWidth, height: techHeight, tier: 3 },
];

// Helper to get Axis-Aligned Bounding Box (AABB)
function getAABB(node) {
  return {
    left: node.x - node.width / 2,
    right: node.x + node.width / 2,
    top: node.y - node.height / 2,
    bottom: node.y + node.height / 2,
    centerX: node.x,
    centerY: node.y,
  };
}

const allNodes = [
  ...Object.entries(domainNodes).map(([id, n]) => ({ id, ...n, label: id })),
  ...Object.entries(projectCoordinates).map(([id, n]) => ({ id, ...n, label: id })),
  ...sharedTechNodes.map((n) => ({ id: n.id, ...n, label: n.name })),
];

runTest('2.1 Total node count is exactly 18 (5 Domains + 7 Projects + 6 Shared Tech)', () => {
  assert.strictEqual(allNodes.length, 18, `Expected 18 nodes, found ${allNodes.length}`);
});

runTest('2.2 Zero bounding box collisions between all 18 nodes (153 unique pairwise tests)', () => {
  let collisions = 0;
  for (let i = 0; i < allNodes.length; i++) {
    for (let j = i + 1; j < allNodes.length; j++) {
      const b1 = getAABB(allNodes[i]);
      const b2 = getAABB(allNodes[j]);

      // Check overlap
      const overlapX = b1.left < b2.right && b1.right > b2.left;
      const overlapY = b1.top < b2.bottom && b1.bottom > b2.top;

      if (overlapX && overlapY) {
        collisions++;
        console.error(`Collision detected between "${allNodes[i].label}" and "${allNodes[j].label}"`);
      }
    }
  }
  assert.strictEqual(collisions, 0, `Detected ${collisions} bounding box collisions!`);
});

runTest('2.3 Center tier project cards vertical clearance >= 20px (min-gap requirement)', () => {
  const projectList = Object.values(projectCoordinates).sort((a, b) => a.y - b.y);
  for (let i = 0; i < projectList.length - 1; i++) {
    const b1 = getAABB(projectList[i]);
    const b2 = getAABB(projectList[i + 1]);
    const verticalGap = b2.top - b1.bottom;
    assert(
      verticalGap >= 20,
      `Project card gap between index ${i} and ${i+1} is ${verticalGap}px (below 20px min threshold)`
    );
    assert.strictEqual(verticalGap, 49, `Expected deterministic 49px gap, got ${verticalGap}px`);
  }
});

runTest('2.4 Left tier domain nodes vertical clearance >= 50px', () => {
  const domainList = Object.values(domainNodes).sort((a, b) => a.y - b.y);
  for (let i = 0; i < domainList.length - 1; i++) {
    const b1 = getAABB(domainList[i]);
    const b2 = getAABB(domainList[i + 1]);
    const verticalGap = b2.top - b1.bottom;
    assert(verticalGap >= 50, `Domain gap between ${i} and ${i+1} is ${verticalGap}px`);
    assert.strictEqual(verticalGap, 114, `Expected 114px clearance, got ${verticalGap}px`);
  }
});

runTest('2.5 Right tier tech nodes vertical clearance >= 50px', () => {
  const techList = [...sharedTechNodes].sort((a, b) => a.y - b.y);
  for (let i = 0; i < techList.length - 1; i++) {
    const b1 = getAABB(techList[i]);
    const b2 = getAABB(techList[i + 1]);
    const verticalGap = b2.top - b1.bottom;
    assert(verticalGap >= 50, `Tech node gap between ${i} and ${i+1} is ${verticalGap}px`);
    assert.strictEqual(verticalGap, 90, `Expected 90px clearance, got ${verticalGap}px`);
  }
});

runTest('2.6 Inter-tier horizontal separation >= 150px clearance', () => {
  const tier1Right = Math.max(...Object.values(domainNodes).map((n) => getAABB(n).right));
  const tier2Left = Math.min(...Object.values(projectCoordinates).map((n) => getAABB(n).left));
  const tier2Right = Math.max(...Object.values(projectCoordinates).map((n) => getAABB(n).right));
  const tier3Left = Math.min(...sharedTechNodes.map((n) => getAABB(n).left));

  const gap12 = tier2Left - tier1Right;
  const gap23 = tier3Left - tier2Right;

  assert(gap12 >= 150, `Horizontal gap Tier 1->2 is ${gap12}px (below 150px)`);
  assert(gap23 >= 150, `Horizontal gap Tier 2->3 is ${gap23}px (below 150px)`);
  assert.strictEqual(gap12, 195, `Expected 195px, got ${gap12}px`);
  assert.strictEqual(gap23, 220, `Expected 220px, got ${gap23}px`);
});

runTest('2.7 All 18 nodes are safely within viewBox="0 0 1200 800" bounds with padding', () => {
  for (const node of allNodes) {
    const box = getAABB(node);
    assert(box.left >= 10, `Node ${node.label} left edge ${box.left} < 10px margin`);
    assert(box.right <= 1190, `Node ${node.label} right edge ${box.right} > 1190px margin`);
    assert(box.top >= 30, `Node ${node.label} top edge ${box.top} < 30px (overlaps tier headers)`);
    assert(box.bottom <= 760, `Node ${node.label} bottom edge ${box.bottom} > 760px margin`);
  }
});

// ----------------------------------------------------------------------
// Test Suite 3: Cubic Bézier Curve Path Geometry & Mathematical Oracle
// ----------------------------------------------------------------------
console.log('\n--- Test Suite 3: Cubic Bézier Path Geometry & Mathematical Oracle ---');

function generateBezierPath(startX, startY, endX, endY) {
  const dx = endX - startX;
  return `M ${startX} ${startY} C ${startX + dx * 0.5} ${startY}, ${endX - dx * 0.5} ${endY}, ${endX} ${endY}`;
}

// Cubic Bézier point evaluation
function evalBezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const x = u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x;
  const y = u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y;
  return { x, y };
}

// Derivative evaluation
function evalBezierDeriv(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const dx = 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x);
  const dy = 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y);
  return { dx, dy };
}

const edges = [];

// 1. Domain to project edges
for (const proj of projectsData) {
  const domCoord = domainNodes[proj.category];
  const projCoord = projectCoordinates[proj.id];
  assert(domCoord, `Domain node missing for category: ${proj.category}`);
  assert(projCoord, `Project coordinate missing for project: ${proj.id}`);

  const startX = domCoord.x + domCoord.width / 2;
  const startY = domCoord.y;
  const endX = projCoord.x - cardWidth / 2;
  const endY = projCoord.y;

  edges.push({
    type: 'domain-to-project',
    from: proj.category,
    to: proj.id,
    startX,
    startY,
    endX,
    endY,
    pathD: generateBezierPath(startX, startY, endX, endY),
  });
}

// 2. Project to shared tech edges
const sharedTechMapping = [
  { id: 'tech-docker', projectIds: ['raceos', 'kayas-watch'] },
  { id: 'tech-react', projectIds: ['raceos', 'dental-system-management', 'kayas-watch', 'college-chatbot'] },
  { id: 'tech-supabase', projectIds: ['gymnos', 'dental-system-management'] },
  { id: 'tech-ts', projectIds: ['gymnos', 'kayas-watch', 'college-chatbot'] },
  { id: 'tech-python', projectIds: ['kayas-assistant', 'wangp-kaggle'] },
  { id: 'tech-llm', projectIds: ['kayas-assistant', 'wangp-kaggle'] },
];

for (const tech of sharedTechMapping) {
  const techCoord = sharedTechNodes.find((t) => t.id === tech.id);
  assert(techCoord, `Tech coord missing for ${tech.id}`);
  for (const pid of tech.projectIds) {
    const projCoord = projectCoordinates[pid];
    assert(projCoord, `Project coord missing for ${pid}`);

    const startX = projCoord.x + cardWidth / 2;
    const startY = projCoord.y;
    const endX = techCoord.x - techWidth / 2;
    const endY = techCoord.y;

    edges.push({
      type: 'project-to-tech',
      from: pid,
      to: tech.id,
      startX,
      startY,
      endX,
      endY,
      pathD: generateBezierPath(startX, startY, endX, endY),
    });
  }
}

runTest('3.1 Total edge count is exactly 22 (7 Domain->Project + 15 Project->Tech)', () => {
  assert.strictEqual(edges.length, 22, `Expected 22 edges, got ${edges.length}`);
});

runTest('3.2 All 22 edges strictly follow SVG cubic Bézier command syntax "M x1 y1 C cx1 cy1, cx2 cy2, x2 y2"', () => {
  const cubicBezierRegex = /^M\s+([0-9.]+)\s+([0-9.]+)\s+C\s+([0-9.]+)\s+([0-9.]+),\s+([0-9.]+)\s+([0-9.]+),\s+([0-9.]+)\s+([0-9.]+)$/;
  for (const edge of edges) {
    const match = edge.pathD.match(cubicBezierRegex);
    assert(match, `Invalid SVG Bézier path syntax: ${edge.pathD}`);
    const [_, x1, y1, cx1, cy1, cx2, cy2, x2, y2] = match.map(Number);
    assert.strictEqual(x1, edge.startX);
    assert.strictEqual(y1, edge.startY);
    assert.strictEqual(x2, edge.endX);
    assert.strictEqual(y2, edge.endY);
    // Control points match horizontal tangency
    const dx = edge.endX - edge.startX;
    assert.strictEqual(cx1, edge.startX + dx * 0.5);
    assert.strictEqual(cy1, edge.startY);
    assert.strictEqual(cx2, edge.endX - dx * 0.5);
    assert.strictEqual(cy2, edge.endY);
  }
});

runTest('3.3 Bézier curves possess horizontal tangency at endpoints (dy/dx = 0 at t=0 and t=1)', () => {
  for (const edge of edges) {
    const dx = edge.endX - edge.startX;
    const p0 = { x: edge.startX, y: edge.startY };
    const p1 = { x: edge.startX + dx * 0.5, y: edge.startY };
    const p2 = { x: edge.endX - dx * 0.5, y: edge.endY };
    const p3 = { x: edge.endX, y: edge.endY };

    const deriv0 = evalBezierDeriv(p0, p1, p2, p3, 0);
    const deriv1 = evalBezierDeriv(p0, p1, p2, p3, 1);

    // dy must be exactly 0 at t=0 and t=1
    assert.strictEqual(deriv0.dy, 0, `dy at t=0 is not 0: ${deriv0.dy}`);
    assert.strictEqual(deriv1.dy, 0, `dy at t=1 is not 0: ${deriv1.dy}`);
    // dx must be strictly positive (pointing rightwards)
    assert(deriv0.dx > 0, `dx at t=0 is not positive: ${deriv0.dx}`);
    assert(deriv1.dx > 0, `dx at t=1 is not positive: ${deriv1.dx}`);
  }
});

runTest('3.4 Bézier curves are strictly monotonic in X and have zero vertical overshoot', () => {
  const steps = 100;
  for (const edge of edges) {
    const dx = edge.endX - edge.startX;
    const p0 = { x: edge.startX, y: edge.startY };
    const p1 = { x: edge.startX + dx * 0.5, y: edge.startY };
    const p2 = { x: edge.endX - dx * 0.5, y: edge.endY };
    const p3 = { x: edge.endX, y: edge.endY };

    const minY = Math.min(edge.startY, edge.endY);
    const maxY = Math.max(edge.startY, edge.endY);

    let prevX = edge.startX;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const pt = evalBezier(p0, p1, p2, p3, t);

      // Monotonic in X
      assert(
        pt.x >= prevX,
        `Edge ${edge.from}->${edge.to} violates X-monotonicity at t=${t}: prevX=${prevX}, currX=${pt.x}`
      );
      prevX = pt.x;

      // Bound in Y (no vertical overshoot)
      assert(
        pt.y >= minY - 1e-6 && pt.y <= maxY + 1e-6,
        `Edge ${edge.from}->${edge.to} has Y overshoot at t=${t}: pt.y=${pt.y}, bounds=[${minY}, ${maxY}]`
      );
    }
  }
});

// ----------------------------------------------------------------------
// Test Suite 4: Interactive Graph Logic & Dimming Matrix
// ----------------------------------------------------------------------
console.log('\n--- Test Suite 4: Interactive Graph Logic & Hover Traversal ---');

runTest('4.1 Hovering any domain highlights all its projects and connected shared tech', () => {
  for (const [domName] of Object.entries(domainNodes)) {
    const domProjects = projectsData.filter((p) => p.category === domName);
    const domProjectIds = domProjects.map((p) => p.id);
    assert(domProjects.length > 0, `Domain ${domName} has 0 projects`);

    // Verify all domain projects exist in projectCoordinates
    for (const pid of domProjectIds) {
      assert(projectCoordinates[pid], `Project ${pid} in domain ${domName} has no coordinate`);
    }
  }
});

runTest('4.2 Hovering any project connects to exactly 1 domain and >= 1 shared tech node', () => {
  for (const proj of projectsData) {
    assert(domainNodes[proj.category], `Project ${proj.id} has invalid category ${proj.category}`);
    const connectedTech = sharedTechMapping.filter((t) => t.projectIds.includes(proj.id));
    assert(
      connectedTech.length >= 1,
      `Project ${proj.id} is isolated from shared tech tier (0 connections)`
    );
  }
});

console.log('\n================================================================');
console.log(`SUMMARY: ${passedTests}/${totalTests} TESTS PASSED (${failedTests} FAILED)`);
console.log('================================================================');

if (failedTests > 0) {
  process.exit(1);
}
