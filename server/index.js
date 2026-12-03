import 'dotenv/config';
import app from './app.js';
import { ensureInitialAdmin } from './adminAuth.js';
import { ensureCatalogMigrated } from './catalogMigration.js';
import { connectToDatabase } from './db.js';

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  await connectToDatabase();
  const adminConfigured = await ensureInitialAdmin();
  await ensureCatalogMigrated();
  if (!adminConfigured) {
    console.warn('Admin sign-in is disabled until ADMIN_EMAIL and ADMIN_PASSWORD are configured.');
  }

  app.listen(port, () => {
    console.log(`API server listening on port ${port}.`);
  });
}

startServer().catch((error) => {
  console.error('Server startup failed.', error);
  process.exitCode = 1;
});
