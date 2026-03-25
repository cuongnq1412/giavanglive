// CommonJS wrapper for LiteSpeed/cPanel compatibility
// LiteSpeed uses require() but our app uses ES Modules
import('./index.js').catch(err => {
  console.error('Failed to start:', err);
  process.exit(1);
});
