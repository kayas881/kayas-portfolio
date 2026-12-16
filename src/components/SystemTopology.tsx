import React, { useState } from 'react';
import { Project, ProjectCategory } from '../types/project';
import { 
  Network, 
  Layers, 
  Smartphone, 
  Cpu, 
  Activity, 
  Database, 
  ArrowRight,
} from 'lucide-react';

interface SystemTopologyProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

interface SharedTechNode {
  id: string;
  name: string;
  category: 'database' | 'ai' | 'frontend' | 'language' | 'infra';
  projectIds: string[];
  x: number;
  y: number;
}

interface DomainNodeInfo {
  x: number;
  y: number;
  width: number;
  color: string;
}

export const SystemTopology: React.FC<SystemTopologyProps> = ({ projects, onSelectProject }) => {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<ProjectCategory | 'ALL'>('ALL');

  // SVG coordinate dimensions
  const width = 1200;
  const height = 800;
  const cardWidth = 260;
  const cardHeight = 56;
  const techWidth = 200;
  const techHeight = 32;

  const categories = Array.from(new Set(projects.map((project) => project.category)));
  const domainColors = ['#6366F1', '#10B981', '#06B6D4', '#F59E0B', '#EC4899'];
  const distributeY = (index: number, total: number, top = 80, bottom = 700) =>
    total <= 1 ? (top + bottom) / 2 : top + (index * (bottom - top)) / (total - 1);

  // Every project, domain, and connection is derived from the canonical project data.
  const domainNodes = categories.reduce<Partial<Record<ProjectCategory, DomainNodeInfo>>>((nodes, category, index) => {
    nodes[category] = { x: 150, y: distributeY(index, categories.length), width: 250, color: domainColors[index % domainColors.length] };
    return nodes;
  }, {});

  const projectCoordinates = Object.fromEntries(
    projects.map((project, index) => [project.id, { x: 600, y: distributeY(index, projects.length, 65, 695) }])
  );

  const allTech = (project: Project) => [
    project.techStack.primaryLanguage,
    ...project.techStack.frontend,
    ...project.techStack.backend,
    ...project.techStack.aiData,
    ...project.techStack.infrastructure,
  ].join(' ').toLowerCase();
  const techDefinitions: Array<Omit<SharedTechNode, 'projectIds' | 'x' | 'y'>> = [
    { id: 'tech-react', name: 'React ecosystem', category: 'frontend' },
    { id: 'tech-postgres', name: 'PostgreSQL / Supabase', category: 'database' },
    { id: 'tech-typescript', name: 'TypeScript', category: 'language' },
    { id: 'tech-python', name: 'Python runtime', category: 'language' },
    { id: 'tech-ai', name: 'Models & vector workflows', category: 'ai' },
    { id: 'tech-infra', name: 'Deployment & infrastructure', category: 'infra' },
  ];
  const techMatchers: Record<string, (project: Project) => boolean> = {
    'tech-react': (project) => /react|next\.js|expo/.test(allTech(project)),
    // Prisma is an ORM and says nothing about the database behind it (Saral Watch uses MySQL).
    'tech-postgres': (project) => /postgres|supabase/.test(allTech(project)),
    'tech-typescript': (project) => /typescript/.test(allTech(project)),
    'tech-python': (project) => /python|fastapi|jupyter/.test(allTech(project)),
    'tech-ai': (project) => project.techStack.aiData.length > 0,
    'tech-infra': (project) => project.techStack.infrastructure.length > 0,
  };
  const sharedTechNodes: SharedTechNode[] = techDefinitions.map((tech, index) => ({
    ...tech,
    projectIds: projects.filter(techMatchers[tech.id]).map((project) => project.id),
    x: 1050,
    y: distributeY(index, techDefinitions.length, 75, 685),
  })).filter((tech) => tech.projectIds.length > 0);

  // Helper to determine if an edge is highlighted
  const isEdgeHighlighted = (sourceId: string, targetId: string) => {
    if (!hoveredNode) return false;
    if (hoveredNode === sourceId || hoveredNode === targetId) return true;

    // If hovering a domain, highlight edge between its projects and shared tech
    const domainProjects = projects.filter((p) => p.category === hoveredNode).map((p) => p.id);
    if (domainProjects.includes(sourceId) || domainProjects.includes(targetId)) return true;

    return false;
  };

  // Interactive Hover Calculation
  const isNodeDimmed = (id: string, category?: string) => {
    if (selectedDomain !== 'ALL' && category && category !== selectedDomain) return true;
    if (!hoveredNode) return false;
    if (hoveredNode === id) return false;

    // Case 1: Hovering a Domain Node
    if (domainNodes[hoveredNode as ProjectCategory]) {
      const domProjects = projects.filter((p) => p.category === hoveredNode);
      const domProjectIds = domProjects.map((p) => p.id);
      if (domProjectIds.includes(id)) return false;

      // Tech nodes connected to this domain's projects
      const activeTechs = sharedTechNodes.filter((t) => t.projectIds.some((pid) => domProjectIds.includes(pid)));
      if (activeTechs.some((t) => t.id === id)) return false;

      return true;
    }

    // Case 2: Hovering a Project Node
    const activeProj = projects.find((p) => p.id === hoveredNode);
    if (activeProj) {
      if (activeProj.category === id) return false;
      const connectedTech = sharedTechNodes.filter((t) => t.projectIds.includes(activeProj.id));
      if (connectedTech.some((t) => t.id === id)) return false;
      return true;
    }

    // Case 3: Hovering a Shared Tech Node
    const activeTech = sharedTechNodes.find((t) => t.id === hoveredNode);
    if (activeTech) {
      if (activeTech.projectIds.includes(id)) return false;
      const connectedProjects = projects.filter((p) => activeTech.projectIds.includes(p.id));
      if (connectedProjects.some((p) => p.category === id)) return false;
      return true;
    }

    return true;
  };

  return (
    <div className="w-full h-full flex flex-col bg-obsidian-deep overflow-hidden select-none relative">
      {/* Topology Toolbar */}
      <div className="h-12 bg-workbench-panel/90 glass-panel border-hairline-b px-4 flex items-center justify-between z-10 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-slate-200">
            <Network className="w-4 h-4 text-accent-cyan" />
            <span>Interactive System Topology Graph</span>
          </div>

          <span className="text-slate-600">|</span>

          {/* Domain Filter Pills */}
          <div className="flex items-center space-x-1 overflow-x-auto text-xs font-mono">
            <button
              onClick={() => setSelectedDomain('ALL')}
              className={`px-2.5 py-1 rounded text-[11px] transition-all ${
                selectedDomain === 'ALL'
                  ? 'bg-white/10 text-white font-medium border border-white/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All Domains
            </button>
            {Object.keys(domainNodes).map((domain) => (
              <button
                key={domain}
                onClick={() => setSelectedDomain(domain as ProjectCategory)}
                className={`px-2.5 py-1 rounded text-[11px] whitespace-nowrap transition-all ${
                  selectedDomain === domain
                    ? 'bg-accent-indigo/20 text-indigo-300 font-medium border border-indigo-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {domain}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
          <span className="hidden md:inline text-[11px]">Hover any node to trace architecture · Click to open Workbench</span>
          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-accent-emerald">
            Live Interactive Canvas
          </span>
        </div>
      </div>

      {/* SVG Interactive Canvas */}
      <div className="w-full h-[calc(100vh-115px)] overflow-auto flex items-center justify-center p-2 sm:p-4 bg-radial-grid relative">
        <style>{`
          @keyframes dataFlow {
            from { stroke-dashoffset: 24; }
            to { stroke-dashoffset: 0; }
          }
          .data-flow-active {
            animation: dataFlow 1.2s linear infinite;
          }
        `}</style>

        <div className="w-full h-full relative rounded-xl border border-white/10 bg-obsidian/95 shadow-2xl overflow-hidden flex items-center justify-center">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-full" preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="grad-pulse" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.8" />
              </linearGradient>

              <filter id="glow-highlight" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Tier Column Section Markers */}
            <text x={150} y={28} textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="Geist Mono, monospace" fontWeight="600" letterSpacing="0.08em">TIER 1 · DOMAINS</text>
            <text x={600} y={28} textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="Geist Mono, monospace" fontWeight="600" letterSpacing="0.08em">TIER 2 · FLAGSHIP SYSTEMS</text>
            <text x={1050} y={28} textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="Geist Mono, monospace" fontWeight="600" letterSpacing="0.08em">TIER 3 · SHARED INFRASTRUCTURE</text>

            {/* EDGES: Domain Hubs to Projects (Left -> Center Cubic Bézier Curves) */}
            {projects.map((proj) => {
              const domCoord = domainNodes[proj.category];
              const projCoord = projectCoordinates[proj.id];
              if (!domCoord || !projCoord) return null;

              const isHighlighted = isEdgeHighlighted(proj.category, proj.id);
              const isDimmed = isNodeDimmed(proj.id, proj.category) || isNodeDimmed(proj.category);

              const startX = domCoord.x + domCoord.width / 2;
              const startY = domCoord.y;
              const endX = projCoord.x - cardWidth / 2;
              const endY = projCoord.y;
              const dx = endX - startX;
              const pathD = `M ${startX} ${startY} C ${startX + dx * 0.5} ${startY}, ${endX - dx * 0.5} ${endY}, ${endX} ${endY}`;

              return (
                <path
                  key={`domain-${proj.id}`}
                  d={pathD}
                  fill="none"
                  stroke={isHighlighted ? domCoord.color : 'rgba(255, 255, 255, 0.18)'}
                  strokeWidth={isHighlighted ? 2.5 : 1.5}
                  strokeDasharray={isHighlighted ? '8 4' : '4 4'}
                  className={isHighlighted ? 'data-flow-active' : ''}
                  opacity={isDimmed ? 0.2 : 0.85}
                  style={{ transition: 'all 0.3s ease' }}
                />
              );
            })}

            {/* EDGES: Project to Shared Tech Nodes (Center -> Right Cubic Bézier Curves) */}
            {sharedTechNodes.map((tech) =>
              tech.projectIds.map((projId) => {
                const projCoord = projectCoordinates[projId];
                if (!projCoord) return null;

                const isHighlighted = isEdgeHighlighted(tech.id, projId);
                const isDimmed = isNodeDimmed(projId) || isNodeDimmed(tech.id);

                const startX = projCoord.x + cardWidth / 2;
                const startY = projCoord.y;
                const endX = tech.x - techWidth / 2;
                const endY = tech.y;
                const dx = endX - startX;
                const pathD = `M ${startX} ${startY} C ${startX + dx * 0.5} ${startY}, ${endX - dx * 0.5} ${endY}, ${endX} ${endY}`;

                return (
                  <path
                    key={`${tech.id}-${projId}`}
                    d={pathD}
                    fill="none"
                    stroke={isHighlighted ? '#10B981' : 'rgba(255, 255, 255, 0.20)'}
                    strokeWidth={isHighlighted ? 2.5 : 1.5}
                    strokeDasharray={isHighlighted ? '8 4' : '4 4'}
                    className={isHighlighted ? 'data-flow-active' : ''}
                    opacity={isDimmed ? 0.2 : 0.9}
                    style={{ transition: 'all 0.3s ease' }}
                  />
                );
              })
            )}

            {/* 1. DOMAIN HUB NODES (Hexagonal / Pill Cluster Badges with Zero Overflow) */}
            {Object.entries(domainNodes).map(([domain, coord]) => {
              const isSelected = selectedDomain === domain;
              const isHovered = hoveredNode === domain;
              const isDimmed = isNodeDimmed(domain);

              return (
                <g
                  key={domain}
                  className="cursor-pointer transition-all duration-300"
                  onClick={() => setSelectedDomain(isSelected ? 'ALL' : (domain as ProjectCategory))}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setSelectedDomain(isSelected ? 'ALL' : (domain as ProjectCategory));
                    }
                  }}
                  onMouseEnter={() => setHoveredNode(domain)}
                  onMouseLeave={() => setHoveredNode(null)}
                  tabIndex={0}
                  role="button"
                  aria-label={`Filter topology by ${domain}`}
                  opacity={isDimmed ? 0.3 : 1}
                  style={{ transition: 'all 0.3s ease' }}
                >
                  {/* Outer Pill Container */}
                  <rect
                    x={coord.x - coord.width / 2}
                    y={coord.y - 18}
                    width={coord.width}
                    height={36}
                    rx={18}
                    fill="#11131C"
                    stroke={coord.color}
                    strokeWidth={isHovered || isSelected ? 2.5 : 1.5}
                    strokeDasharray={isSelected ? 'none' : isHovered ? 'none' : '4 2'}
                    className="shadow-panel"
                  />

                  {/* Colored status dot */}
                  <circle
                    cx={coord.x - coord.width / 2 + 16}
                    cy={coord.y}
                    r={5}
                    fill={coord.color}
                  />

                  {/* Domain Title Label (Full title, cleanly padded) */}
                  <text
                    x={coord.x + 8}
                    y={coord.y + 4}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontFamily="Inter, sans-serif"
                    fontWeight="600"
                    letterSpacing="0.01em"
                  >
                    {domain}
                  </text>
                </g>
              );
            })}

            {/* 2. SHARED TECHNOLOGY NODES */}
            {sharedTechNodes.map((tech) => {
              const isHovered = hoveredNode === tech.id;
              const isDimmed = isNodeDimmed(tech.id);

              return (
                <g
                  key={tech.id}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredNode(tech.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  opacity={isDimmed ? 0.3 : 1}
                  style={{ transition: 'opacity 0.3s ease' }}
                >
                  <rect
                    x={tech.x - techWidth / 2}
                    y={tech.y - techHeight / 2}
                    width={techWidth}
                    height={techHeight}
                    rx={16}
                    fill="#090A0F"
                    stroke={isHovered ? '#10B981' : 'rgba(255, 255, 255, 0.18)'}
                    strokeWidth={isHovered ? 2 : 1}
                  />
                  <circle
                    cx={tech.x - techWidth / 2 + 16}
                    cy={tech.y}
                    r={4.5}
                    fill={isHovered ? '#10B981' : '#06B6D4'}
                  />
                  <text
                    x={tech.x - techWidth / 2 + 28}
                    y={tech.y + 4}
                    fill={isHovered ? '#FFFFFF' : '#CBD5E1'}
                    fontSize="10"
                    fontFamily="Geist Mono, monospace"
                    fontWeight="500"
                  >
                    {tech.name}
                  </text>
                </g>
              );
            })}

            {/* 3. PROJECT NODES (High-Density Cards 260x56px with Zero Text Truncation) */}
            {projects.map((proj) => {
              const coord = projectCoordinates[proj.id];
              if (!coord) return null;

              const isHovered = hoveredNode === proj.id;
              const isDimmed = isNodeDimmed(proj.id, proj.category);

              const badgeText = proj.presentationMode === 'LIVE_EMBED' 
                ? 'LIVE' 
                : proj.presentationMode === 'VIDEO_DEMO' 
                ? 'VIDEO' 
                : 'SHOTS';

              const badgeColor = proj.presentationMode === 'LIVE_EMBED'
                ? '#10B981'
                : proj.presentationMode === 'VIDEO_DEMO'
                ? '#6366F1'
                : '#06B6D4';

              return (
                <g
                  key={proj.id}
                  className="cursor-pointer group"
                  onClick={() => onSelectProject(proj)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelectProject(proj);
                    }
                  }}
                  onMouseEnter={() => setHoveredNode(proj.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  tabIndex={0}
                  role="button"
                  aria-label={`Open ${proj.title} in the workbench`}
                  opacity={isDimmed ? 0.3 : 1}
                  style={{ transition: 'all 0.3s ease' }}
                >
                  {/* Outer glow ring on hover */}
                  {isHovered && (
                    <rect
                      x={coord.x - cardWidth / 2 - 4}
                      y={coord.y - cardHeight / 2 - 4}
                      width={cardWidth + 8}
                      height={cardHeight + 8}
                      rx={14}
                      fill="none"
                      stroke="#06B6D4"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      className="data-flow-active"
                    />
                  )}

                  {/* Main Node Card */}
                  <rect
                    x={coord.x - cardWidth / 2}
                    y={coord.y - cardHeight / 2}
                    width={cardWidth}
                    height={cardHeight}
                    rx={10}
                    fill="#161926"
                    stroke={isHovered ? '#06B6D4' : 'rgba(255, 255, 255, 0.16)'}
                    strokeWidth={isHovered ? 2 : 1}
                    className="shadow-panel"
                  />

                  {/* Status Indicator Dot */}
                  <circle
                    cx={coord.x - cardWidth / 2 + 16}
                    cy={coord.y - 7}
                    r={4.5}
                    fill={badgeColor}
                  />

                  {/* Full Project Title (ZERO TRUNCATION) */}
                  <text
                    x={coord.x - cardWidth / 2 + 28}
                    y={coord.y - 4}
                    fill="#FFFFFF"
                    fontSize="11"
                    fontFamily="Inter, sans-serif"
                    fontWeight="600"
                  >
                    {proj.title}
                  </text>

                  {/* Primary Language & Year */}
                  <text
                    x={coord.x - cardWidth / 2 + 28}
                    y={coord.y + 14}
                    fill="#94A3B8"
                    fontSize="9.5"
                    fontFamily="Geist Mono, monospace"
                  >
                    {proj.techStack.primaryLanguage} • Est. {proj.year}
                  </text>

                  {/* Mode Badge Pill */}
                  <rect
                    x={coord.x + cardWidth / 2 - 60}
                    y={coord.y + 3}
                    width={48}
                    height={16}
                    rx={4}
                    fill="#090A0F"
                    stroke={badgeColor}
                    strokeWidth={1}
                  />
                  <text
                    x={coord.x + cardWidth / 2 - 36}
                    y={coord.y + 14}
                    textAnchor="middle"
                    fill={badgeColor}
                    fontSize="8.5"
                    fontFamily="Geist Mono, monospace"
                    fontWeight="600"
                  >
                    {badgeText}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Interactive Legend Footnote */}
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-slate-400 bg-workbench-panel/90 p-2.5 rounded-lg border border-white/10 backdrop-blur-md">
            <div className="flex items-center space-x-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-accent-emerald" />
                <span>Live Interactive Embed</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-accent-indigo" />
                <span>Video Walkthrough</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-accent-cyan" />
                <span>Screen & Blueprint Inspector</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400">Click any project to switch to Workbench</span>
              <ArrowRight className="w-3.5 h-3.5 text-accent-cyan" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
