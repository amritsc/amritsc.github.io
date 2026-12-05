// Data for the simulated agent run shown in the Agents section.

// Pipeline stages. Each hue is used only to identify its stage, everywhere it appears.
export const stages = [
  { id: 'alert', label: 'Alert', color: 'var(--st-alert)' },
  { id: 'classify', label: 'Classify', color: 'var(--st-classify)' },
  { id: 'summarize', label: 'Summarize', color: 'var(--st-summarize)' },
  { id: 'debug', label: 'Debug', color: 'var(--st-debug)' },
  { id: 'fix', label: 'Fix', color: 'var(--st-fix)' },
  { id: 'deploy', label: 'Deploy', color: 'var(--st-deploy)' },
];

// Illustrative run shown in the hero. Times are simulated seconds.
export const traceRun = {
  title: 'Checkout latency alert',
  total: 252,
  spans: [
    { stage: 'alert', who: 'Monitor', start: 0, end: 6, note: 'p95 latency above 2s on checkout-api' },
    { stage: 'classify', who: 'EmailClassifier', start: 6, end: 24, note: 'Rated P1 and routed to the payments team' },
    { stage: 'summarize', who: 'MoMSummariser', start: 24, end: 66, note: 'Turned the bridge call into 3 action items' },
    { stage: 'debug', who: 'SmartDebugger', start: 66, end: 134, note: 'Matched 2 past RCAs: connection pool exhaustion' },
    { stage: 'fix', who: 'Coder', start: 134, end: 206, note: 'Wrote a patch raising the pool timeout' },
    { stage: 'deploy', who: 'Orchestrator', start: 206, end: 252, note: 'QA passed, patch deployed' },
  ],
};

// Featured builds in the Projects section, in the order they tell the story: a tool, the agent
// built on it, how agents coordinate, how they're evaluated, a production-shaped agent, and where
// it all runs. Stars and CI status are fetched live; everything else is curated here.
export const builds = [
  {
    repo: 'mcp-azure-pricing-server',
    title: 'MCP Azure Pricing Server',
    pitch: 'An MCP server that lets agents answer Azure pricing questions correctly, over stdio or Streamable HTTP.',
    points: ['Four narrow tools with schemas that fail safely', 'Caching, rate limiting and retries for a public API', 'Plugs into Copilot Studio and M365 agents'],
    stack: ['Python', 'MCP SDK', 'Docker'],
    icon: 'network',
    color: 'cyan',
  },
  {
    repo: 'copilot-agent-authoring-paths',
    title: 'Copilot Agent Authoring Paths',
    pitch: 'One declarative agent built three ways (Agent Builder, Copilot Studio, Agents Toolkit) to show where each one stops.',
    points: ['Sourced capability matrix and decision guide', 'MCP plugin and REST API plugin packages', 'Schema validator that runs with no tenant'],
    stack: ['M365 Copilot', 'Agents Toolkit', 'OpenAPI'],
    icon: 'sparkles',
    color: 'purple',
  },
  {
    repo: 'multi-agent-orchestration-patterns',
    title: 'Multi-Agent Orchestration Patterns',
    pitch: 'Sequential, supervisor/worker, fan-out/join and human-in-the-loop, run on one ticket and compared on cost and latency.',
    points: ['Microsoft Agent Framework 1.26', 'Approvals survive a process restart', 'Runs offline on a scripted model'],
    stack: ['Python', 'Agent Framework', 'Workflows'],
    icon: 'hub',
    color: 'blue',
  },
  {
    repo: 'agent-eval-harness',
    title: 'Agent Eval Harness',
    pitch: 'Scores trajectory, tool calls and groundedness from traces, and fails the build when an agent gets worse.',
    points: ['Six deterministic metrics, each one file', 'Ships as a GitHub Action', 'Case-level reasons on every regression'],
    stack: ['Python', 'GitHub Actions', 'Evals'],
    icon: 'check',
    color: 'green',
  },
  {
    repo: 'ops-resiliency-rag-agent',
    title: 'Ops Resiliency RAG Agent',
    pitch: 'Incident triage that cites a source for every step and escalates instead of guessing.',
    points: ['Verified citations, quoted runbook steps', 'Calibrated abstention on weak evidence', 'Retrieval evals gate CI'],
    stack: ['Python', 'RAG', 'Vector search'],
    icon: 'search',
    color: 'orange',
  },
  {
    repo: 'agentic-landing-zone',
    title: 'Agentic Landing Zone',
    pitch: 'Bicep for running agents in the enterprise: private endpoints, managed identity, content safety and a threat model.',
    points: ['Foundry, AI Search, Storage and Key Vault, all private', 'Prompt shields for jailbreak and indirect attacks', 'Security baseline tested on compiled ARM'],
    stack: ['Azure', 'Bicep', 'Foundry'],
    icon: 'cloud',
    color: 'cyan',
  },
];
