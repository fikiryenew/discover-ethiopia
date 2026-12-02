// Entry point that starts the HTTP server
const app = require('./app');
const env = require('./config/env');

app.listen(env.port, () => {
  console.log(`Discover Ethiopia API running at http://localhost:${env.port}/api/v1`);
});