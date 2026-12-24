import "server-only";

/** Address of this site, for links in emails and for coming back from Stripe. Set SITE_URL on the live site. */
export const siteUrl = () => (process.env.SITE_URL?.trim() || "http://localhost:3000").replace(/\/$/, "");
