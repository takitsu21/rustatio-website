import assert from 'node:assert/strict';
import test from 'node:test';

import { fetchClientVersions } from './client-versions';
import { clients } from './content';

test('homepage uses defaults by client ID and keeps fallbacks for missing or invalid entries', async (t) => {
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({
      clients: [
        null,
        { id: 'unknown', default_version: '1' },
        { id: 'transmission', default_version: '9.0', versions: ['10.0', '9.0'] },
        { id: 'utorrent', default_version: '  ' },
      ],
    }),
  );

  assert.deepEqual(
    await fetchClientVersions(),
    clients.map((client) => (client.icon === 'transmission' ? { ...client, version: '9.0' } : client)),
  );
});

test('homepage retains static versions when the manifest is unavailable or malformed', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', async () => Response.error());
  assert.deepEqual(await fetchClientVersions(), clients);
  request.mock.mockImplementation(async () => Response.json({ clients: {} }));
  assert.deepEqual(await fetchClientVersions(), clients);
  request.mock.mockImplementation(async () => new Response('invalid JSON'));
  assert.deepEqual(await fetchClientVersions(), clients);
});
