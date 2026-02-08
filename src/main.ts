import { resolveApp } from "@core/di/app";

const PORT = 3000;
const app = resolveApp();

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
