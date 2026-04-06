const jwt = require('jsonwebtoken');
const token = jwt.sign({ admin: true }, 'utaracreative_super_secret_2025_change_this', { expiresIn: '7d' });
const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/dashboard?mode=7d',
  method: 'GET',
  headers: {
    'Cookie': `admin_token=${token}`
  }
};

const req = http.request(options, res => {
  let body = '';
  res.on('data', d => body += d);
  res.on('end', () => console.log('STATUS:', res.statusCode, 'BODY:\n', body.substring(0, 1000)));
});
req.on('error', e => console.error(e));
req.end();
