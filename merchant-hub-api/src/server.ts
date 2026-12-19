import { app } from './app.js';
import { env } from './config.js';
app.listen(env.PORT, () => console.log(`Merchant Hub API listening on port ${env.PORT}`));
