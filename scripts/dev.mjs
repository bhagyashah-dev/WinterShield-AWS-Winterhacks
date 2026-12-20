import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const port = portIndex >= 0 ? args[portIndex + 1] : /^\d+$/.test(args[0]) ? args[0] : '5173';
const backendPort = process.env.BACKEND_PORT ?? '3001';

let backendHealthy = false;
let frontendHealthy = false;
try {
  const response = await fetch(`http://localhost:${backendPort}/health`);
  backendHealthy = response.ok;
} catch {
  backendHealthy = false;
}
try {
  const response = await fetch(`http://localhost:${port}/`);
  frontendHealthy = response.ok;
} catch {
  frontendHealthy = false;
}

const children = [];
if (!backendHealthy) {
  children.push(spawn(process.execPath, ['backend/server.mjs'], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, PORT: backendPort },
  }));
}
if (!frontendHealthy) {
  children.push(spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '0.0.0.0', '--port', port], {
    cwd: root,
    stdio: 'inherit',
    env: process.env,
  }));
} else {
  console.log(`Frontend already running at http://localhost:${port}/`);
}

let stopping = false;
function stop() {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill('SIGTERM');
}

process.on('SIGINT', stop);
process.on('SIGTERM', stop);

for (const child of children) {
  child.on('exit', (code, signal) => {
    if (signal || code === 0) return;
    console.error(`Dev process exited with code ${code}`);
    stop();
    process.exitCode = code ?? 1;
  });
}
