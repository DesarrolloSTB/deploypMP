import { resolveHostPlatform } from "./host-platform";

interface Host {
  slug: string;
  name: string;
}

/** Text in the domain of each deployment. Supabase goes first: its web is hosted on Netlify. */
const HOSTS: [string, Host][] = [
  ["supabase", { slug: "supabase", name: "Supabase" }],
  ["netlify.app", { slug: "netlify", name: "Netlify" }],
  ["vercel.app", { slug: "vercel", name: "Vercel" }],
  ["onrender.com", { slug: "render", name: "Render" }],
  ["railway.app", { slug: "railway", name: "Railway" }],
  ["herokuapp.com", { slug: "heroku", name: "Heroku" }],
  ["ondigitalocean.app", { slug: "digitalocean-app-platform", name: "DigitalOcean" }],
  ["amplify", { slug: "aws-amplify", name: "AWS Amplify" }],
  ["elasticbeanstalk.com", { slug: "aws-elastic-beanstalk", name: "AWS Elastic Beanstalk" }]
];

/** Platform of the deployment the user is visiting, or undefined in local. */
export function findHost(hostname: string): Host | undefined {
  return HOSTS.find(([text]) => hostname.includes(text))?.[1];
}

/** Name of the platform serving this page: VITE_HOST_PLATFORM first, then the domain. */
export function deploymentName(
  hostname: string = window.location.hostname,
  slug: string | null = resolveHostPlatform()
): string | undefined {
  return HOSTS.find(([, host]) => host.slug === slug)?.[1].name ?? findHost(hostname)?.name;
}
