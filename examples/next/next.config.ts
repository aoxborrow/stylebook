import type { NextConfig } from 'next';

const config: NextConfig = {
  // no generated AGENTS.md in the example
  agentRules: false,
};

export default config;
