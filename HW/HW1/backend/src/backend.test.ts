import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import type { AddressInfo } from 'node:net';
import { createApp } from './app';
import { createVerifyFirebaseToken } from './middleware/auth';
import { PostModel } from './models/Post';

async function withTestServer(
  run: (baseUrl: string) => Promise<void>
): Promise<void> {
  const authMiddleware = createVerifyFirebaseToken(async (token) => {
    if (token === 'valid-test-token') {
      return { uid: 'uid-123', email: 'tester@example.com' };
    }
    throw new Error('Invalid token');
  });

  const app = createApp({ authMiddleware });
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });

  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    await run(baseUrl);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
}

test('Post schema enables timestamps and indexes { createdAt: -1 }', () => {
  assert.equal(PostModel.schema.get('timestamps'), true);
  const indexes = PostModel.schema.indexes();
  const hasCreatedAtDescIndex = indexes.some(([fields]) => fields.createdAt === -1);
  assert.equal(hasCreatedAtDescIndex, true);
});

test('Mutation routes return HTTP 401 when Bearer token is missing or invalid', async () => {
  await withTestServer(async (baseUrl) => {
    const routes = ['/api/v2/posts', '/api/v2/media/sign', '/sign-cloudinary'];
    for (const route of routes) {
      const noAuth = await fetch(`${baseUrl}${route}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      assert.equal(noAuth.status, 401, `Expected 401 without token on ${route}`);

      const badAuth = await fetch(`${baseUrl}${route}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer invalid-token',
        },
        body: JSON.stringify({}),
      });
      assert.equal(badAuth.status, 401, `Expected 401 with bad token on ${route}`);
    }
  });
});

test('Signed media routes return Cloudinary signed params with TTL 3600 and validate folder with Zod', async () => {
  const prevSecret = process.env.CLOUDINARY_API_SECRET;
  const prevKey = process.env.CLOUDINARY_API_KEY;
  const prevCloud = process.env.CLOUDINARY_CLOUD_NAME;

  process.env.CLOUDINARY_API_SECRET = 'test-secret-only-on-server';
  process.env.CLOUDINARY_API_KEY = 'test-api-key';
  process.env.CLOUDINARY_CLOUD_NAME = 'test-cloud';

  try {
    await withTestServer(async (baseUrl) => {
      for (const route of ['/api/v2/media/sign', '/sign-cloudinary']) {
        const okRes = await fetch(`${baseUrl}${route}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer valid-test-token',
          },
          body: JSON.stringify({ folder: 'evidence-feed' }),
        });
        assert.equal(okRes.status, 200);
        const data = (await okRes.json()) as Record<string, unknown>;
        assert.equal(typeof data.signature, 'string');
        assert.equal(typeof data.timestamp, 'number');
        assert.equal(data.folder, 'evidence-feed');
        assert.equal(data.apiKey, 'test-api-key');
        assert.equal(data.cloudName, 'test-cloud');
        assert.equal(data.ttl, 3600);
        assert.equal('apiSecret' in data, false);
      }

      const invalidFolderRes = await fetch(`${baseUrl}/api/v2/media/sign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer valid-test-token',
        },
        body: JSON.stringify({ folder: '../etc/passwd' }),
      });
      assert.equal(invalidFolderRes.status, 400);
    });
  } finally {
    process.env.CLOUDINARY_API_SECRET = prevSecret;
    process.env.CLOUDINARY_API_KEY = prevKey;
    process.env.CLOUDINARY_CLOUD_NAME = prevCloud;
  }
});

test('POST /api/v2/posts rejects invalid payloads and dead *.herokuapp.com URLs via Zod', async () => {
  await withTestServer(async (baseUrl) => {
    const herokuRes = await fetch(`${baseUrl}/api/v2/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-test-token',
      },
      body: JSON.stringify({
        username: 'tanvuu',
        caption: 'Evidence clip',
        mediaUrl: 'https://legacy-demo.herokuapp.com/image.png',
      }),
    });
    assert.equal(herokuRes.status, 400);
  });
});
