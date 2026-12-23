import { createApp } from './app.js';
import { openDb } from './db.js';
const port = process.env.PORT || 3000;
createApp(await openDb()).listen(port, () => console.log(`http://localhost:${port}`));
