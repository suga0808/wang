import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, isAbsolute, join, normalize, relative, resolve, sep } from "node:path";

const root = resolve(process.argv[2] || process.env.SERVE_DIR || process.cwd());
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "0.0.0.0";
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".png": "image/png",
  ".txt": "text/plain; charset=utf-8",
};

function resolveSafeFile(requested) {
  const safePath = normalize(requested).replace(/^(\.\.(\/|\\|$))+/, "");
  const filePath = resolve(root, safePath);
  const relativePath = relative(root, filePath);

  if (relativePath === ".." || relativePath.startsWith(`..${sep}`) || isAbsolute(relativePath)) {
    throw new Error("Request resolved outside the static root.");
  }

  return { filePath, safePath };
}

async function sendFile(response, filePath, safePath) {
  const file = await readFile(filePath);
  response.writeHead(200, {
    "Content-Type": types[extname(safePath)] || "application/octet-stream",
    "Cache-Control": "no-cache",
  });
  response.end(file);
}

const server = http.createServer(async (request, response) => {
  let pathname = "/";

  try {
    pathname = decodeURIComponent(new URL(request.url, `http://${request.headers.host}`).pathname);
    const requested = pathname === "/" ? "index.html" : pathname.slice(1);
    const { filePath, safePath } = resolveSafeFile(requested);
    await sendFile(response, filePath, safePath);
  } catch {
    if (!extname(pathname)) {
      try {
        await sendFile(response, join(root, "index.html"), "index.html");
        return;
      } catch {
        // Fall through to a plain 404 when the static root is incomplete.
      }
    }

    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
});

server.listen(port, host, () => {
  console.log(`Flowen running on ${host}:${port}`);
  console.log(`Serving static root: ${root}`);
  console.log(`Local preview: http://127.0.0.1:${port}`);
});
