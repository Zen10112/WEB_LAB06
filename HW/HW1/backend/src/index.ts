import 'dotenv/config';
import { createApp } from './app';
import { connectDatabase } from './config/db';

const app = createApp();
const port = Number(process.env.PORT ?? 5000);

async function startServer(): Promise<void> {
  await connectDatabase();
  app.listen(port, () => {
    console.log(`HW1 backend listening on http://127.0.0.1:${port}`);
  });
}

if (require.main === module) {
  startServer().catch((err: unknown) => {
    console.error('Failed to start HW1 backend:', err);
    process.exit(1);
  });
}

export default app;
