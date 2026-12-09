const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT || 3000;
const dir = process.env.FILES_DIR || '/usr/src/app/files';
const imageFile = path.join(dir, 'image.jpg');
const imageUrl = 'https://picsum.photos/1200';
const maxAgeMs = 10 * 60 * 1000;

fs.mkdirSync(dir, { recursive: true });

let downloading = false;

const imageAge = () => {
  try {
    return Date.now() - fs.statSync(imageFile).mtimeMs;
  } catch (err) {
    return null;
  }
};

const downloadImage = async () => {
  if (downloading) return;
  downloading = true;
  try {
    const response = await fetch(imageUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(`${imageFile}.tmp`, data);
    fs.renameSync(`${imageFile}.tmp`, imageFile);
    console.log('New image downloaded');
  } catch (err) {
    console.error(`Could not download image: ${err.message}`);
  } finally {
    downloading = false;
  }
};

const todos = [
  'Learn Kubernetes basics',
  'Deploy application to cluster',
  'Configure persistent volumes',
];
const todoItems = todos.map((todo) => `      <li>${todo}</li>`).join('\n');

const page = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Todo app</title>
  </head>
  <body style="font-family: sans-serif; text-align: center;">
    <h1>Todo App</h1>
    <img src="/image" width="400" alt="Random picture">
    <form onsubmit="return false;">
      <input type="text" name="todo" maxlength="140" size="45" placeholder="Enter a new todo (max 140 characters)">
      <button type="submit">Send</button>
    </form>
    <h2>Todos</h2>
    <ul style="list-style: none; padding: 0;">
${todoItems}
    </ul>
    <p>DevOps with Kubernetes 2026</p>
  </body>
</html>
`;

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(page);
  } else if (req.method === 'GET' && req.url === '/image') {
    const age = imageAge();
    if (age === null) {
      await downloadImage();
    } else if (age > maxAgeMs) {
      downloadImage();
    }
    fs.readFile(imageFile, (err, data) => {
      if (err) {
        res.writeHead(503, { 'Content-Type': 'text/plain' });
        res.end('Image not available\n');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store' });
      res.end(data);
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found\n');
  }
});

server.listen(port, () => {
  console.log(`Server started in port ${port}`);
});
