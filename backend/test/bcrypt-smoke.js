const bcrypt = require('bcrypt');

(async function(){
  try {
    const password = process.argv[2] || 'smoke-password-123';
    const hash = await bcrypt.hash(password, 10);
    const match = await bcrypt.compare(password, hash);
    if (!match) {
      console.error('bcrypt smoke test: compare failed');
      process.exit(2);
    }
    console.log('bcrypt smoke test: OK');
    process.exit(0);
  } catch (err) {
    console.error('bcrypt smoke test error:', err && err.stack ? err.stack : err);
    process.exit(1);
  }
})();
