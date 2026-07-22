const http = require('http');
const fs = require('fs');
const path = require('path');

const signupHandler = require('./api/signup');
const loginHandler = require('./api/login');
const chatHandler = require('./api/chat');
const conversationsHandler = require('./api/conversations');
const conversationHandler = require('./api/conversation');

const PORT = process.env.PORT || 3000;

const API_ROUTES = {
  '/api/signup': signupHandler,
  '/api/login': loginHandler,
  '/api/chat': chatHandler,
  '/api/conversations': conversationsHandler,
  '/api/conversation': conversationHandler,
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function attachVercelHelpers(res) {
  res.status = function (code) {
    res.statusCode = code;
    return res;
  };
  res.json = function (data) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(data));
  };
  return res;
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function serveStatic(req, res, pathname) {
  const decodedPath = decodeURIComponent(pathname);
  const safePath = path.normalize(decodedPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(__dirname, safePath === '/' ? 'index.html' : safePath);

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.statusCode = 404;
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath);
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  const apiHandler = API_ROUTES[url.pathname];
  if (apiHandler) {
    req.body = await readBody(req);
    req.query = Object.fromEntries(url.searchParams);
    attachVercelHelpers(res);
    try {
      await apiHandler(req, res);
    } catch (err) {
      res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
    return;
  }

  serveStatic(req, res, url.pathname);
});

server.listen(PORT, () => {
  console.log(`hello-page 로컬 서버 실행 중: http://localhost:${PORT}`);
});
