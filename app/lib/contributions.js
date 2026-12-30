export const CONTRIBUTIONS_URL =
  "https://github-contributions-api.jogruber.de/v4/sarthakischauhan?y=last";

/** The last year of GitHub activity, refreshed every six hours. Empty if the service is down. */
export async function getContributions() {
  try {
    const response = await fetch(CONTRIBUTIONS_URL, {
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return [];
    return (await response.json()).contributions ?? [];
  } catch {
    return [];
  }
}
