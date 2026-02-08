/* eslint-disable no-console */
import dotenv from "dotenv";
import { resolveApp } from "@core/di/app";

dotenv.config();

const PORT = parseInt(process.env.PORT || "3000", 10);
const NODE_ENV = process.env.NODE_ENV || "development";
const app = resolveApp();

app.listen(PORT, () => {
  console.log(`[${NODE_ENV}] Server running on http://localhost:${PORT}`);
  console.log(`[${NODE_ENV}] Health check: http://localhost:${PORT}/health`);
  console.log(`[${NODE_ENV}] API endpoint: http://localhost:${PORT}/api/users`);

  if (NODE_ENV === 'development') {
    console.log('\n🔒 Security Features Enabled:');
    console.log('  ✅ Helmet (Security Headers)');
    console.log('  ✅ CORS (Cross-Origin Protection)');
    console.log('  ✅ Rate Limiting (DoS Protection)');
    console.log('  ✅ Content-Type Validation');
    console.log('  ✅ Input Validation (Zod + Value Objects)');
  }
});
