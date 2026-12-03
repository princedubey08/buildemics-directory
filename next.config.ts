import type { NextConfig } from "next";

const config: NextConfig = {
  // Resolve metadata before sending the status for missing profiles.
  htmlLimitedBots: /.*/,
};

export default config;
