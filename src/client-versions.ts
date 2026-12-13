import { clients, type Client } from './content';

/** Points to Rustatio's independently updated client profile manifest. */
const CLIENT_VERSIONS_URL = 'https://raw.githubusercontent.com/takitsu21/rustatio/client-versions/client-versions.json';

/** Matches manifest IDs to homepage icon keys, keeping static defaults for unavailable versions. */
export async function fetchClientVersions(): Promise<Client[]> {
  try {
    const response = await fetch(CLIENT_VERSIONS_URL);
    if (!response.ok) {
      return clients;
    }

    const data: unknown = await response.json();
    if (!data || typeof data !== 'object' || !('clients' in data) || !Array.isArray(data.clients)) {
      return clients;
    }

    const profiles = data.clients;
    return clients.map((client) => {
      const version = profiles.find((profile) => profile?.id === client.icon)?.default_version;
      return typeof version === 'string' && version.trim() ? { ...client, version: version.trim() } : client;
    });
  } catch {
    return clients;
  }
}
