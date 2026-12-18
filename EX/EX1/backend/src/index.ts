import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';

const port = Number(process.env.PORT ?? 5001);
const app = createApp();

async function bootstrap(): Promise<void> {
  await connectDatabase();
  app.listen(port, () => {
    console.log(`EX1 backend listening on http://127.0.0.1:${port}`);
  });
}

if (process.env.NODE_ENV !== 'test') {
  bootstrap().catch((error: unknown) => {
    console.error('Failed to start EX1 backend:', error);
    process.exit(1);
  });
}

export { app };
