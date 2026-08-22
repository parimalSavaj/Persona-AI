import { createApp } from "./app";
import { env } from "./config/env";

const app = createApp();

app.listen(env.server.port, () => {
  console.log(`\n  Persona AI backend running`);
  console.log(`  ➜  http://localhost:${env.server.port}`);
  console.log(`  ➜  Model: ${env.llm.model}`);
  console.log(`  ➜  Gateway: ${env.gateway.baseUrl}\n`);
});
