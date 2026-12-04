import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { extname } from 'node:path';

const dist = new URL('./dist/', import.meta.url);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const assets = await readdir(new URL('assets/',dist));
const paths = new Set(['index.html','forge.svg','atelier.jpg', ...assets.map(name => `assets/${name}`)]);
const config = JSON.parse(await readFile(new URL('./vercel.json',import.meta.url),'utf8'));
const headers = Object.fromEntries(config.headers[0].headers.map(({key,value}) => [key,value]));
const host = '127.0.0.1';
const port = Number(process.env.LEARNINGFORGE_PORT ?? 4173);
const server = createServer(async (request,response) => {
  const address = server.address();
  if (request.headers.host !== `${host}:${address.port}` || !['GET','HEAD'].includes(request.method)) {
    response.writeHead(403,headers).end();
    return;
  }
  const route = request.url?.split('?')[0] ?? '/';
  const file = route === '/' ? 'index.html' : route.slice(1);
  if (!paths.has(file)) {
    response.writeHead(404,headers).end();
    return;
  }
  try {
    const bytes = await readFile(new URL(file,dist));
    response.writeHead(200,{...headers,'Content-Type':types[extname(file)] ?? 'application/octet-stream','Content-Length':bytes.length});
    response.end(request.method === 'HEAD' ? undefined : bytes);
  } catch {
    response.writeHead(500,headers).end();
  }
});
server.on('error',error => {
  console.error(error.code === 'EADDRINUSE' ? 'Le port 4173 est déjà utilisé. Ferme l’ancien serveur LearningForge ou utilise un autre port.' : error.message);
  process.exitCode = 1;
});
server.listen(port,host,() => {
  const url = `http://${host}:${server.address().port}`;
  console.log(url);
  if (process.argv.includes('--open') && process.platform === 'win32') {
    const browser = spawn('explorer.exe',[url],{detached:true,stdio:'ignore',windowsHide:true});
    browser.on('error',() => console.log('Ouvre cette adresse dans ton navigateur.'));
    browser.unref();
  }
});
