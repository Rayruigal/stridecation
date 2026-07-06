import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Workspace packages ship raw TS entrypoints — Next transpiles them. The db
  // wrapper is thin TS; only Prisma's native engine must stay external.
  transpilePackages: ["@stridecation/shared", "@stridecation/db"],
  serverExternalPackages: ["@prisma/client"],
};

export default withNextIntl(nextConfig);
