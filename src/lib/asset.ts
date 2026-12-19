/** Prefix a /public path with the deployment base path (e.g. /mmt-go on GitHub Pages). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function asset(path: string) {
  return `${BASE_PATH}${path}`;
}
