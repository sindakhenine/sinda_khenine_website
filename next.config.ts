import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
const config: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  turbopack: { root: process.cwd() },
  async redirects() {
    // Open the first artwork directly while it is the only one in the collection.
    return ["", "/de", "/fr"].map(prefix => ({
      source: prefix + "/after-hours",
      destination: prefix + "/after-hours/the-dream",
      permanent: false,
    }));
  },
};
export default createNextIntlPlugin("./i18n/request.ts")(config);
