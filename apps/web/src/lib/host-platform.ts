const HOST_PLATFORM_MAP: Record<string, string> = {
  vercel: "vercel",
  netlify: "netlify",
  render: "render",
  railway: "railway",
  heroku: "heroku",
  digitalocean: "digitalocean-app-platform",
  "digitalocean-app-platform": "digitalocean-app-platform",
  amplify: "aws-amplify",
  "aws-amplify": "aws-amplify",
  "elastic-beanstalk": "aws-elastic-beanstalk",
  elasticbeanstalk: "aws-elastic-beanstalk",
  "aws-elastic-beanstalk": "aws-elastic-beanstalk",
  supabase: "supabase"
};

/**
 * Normalizes VITE_HOST_PLATFORM (accepting short matrix names or full slugs)
 * and returns null when unset or unknown so "/" falls back to HomePage.
 */
export function resolveHostPlatform(
  raw: string | undefined = import.meta.env.VITE_HOST_PLATFORM
): string | null {
  if (!raw) return null;
  return HOST_PLATFORM_MAP[raw.trim().toLowerCase()] ?? null;
}
