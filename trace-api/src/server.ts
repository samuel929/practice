import 'dotenv/config';
import { createApp } from './app.js';
import { repository } from './db/repository.js';
const port = Number(process.env.PORT ?? 4000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
const app = createApp(repository,{origin:process.env.FRONTEND_ORIGIN});
app.listen(port,'127.0.0.1',() => console.log(`Trace API: http://localhost:${port}/api`));
