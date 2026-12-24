const http = require("node:http");
const { readFile } = require("node:fs/promises");
const path = require("node:path");

const port = Number(process.env.PORT || 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

const server = http.createServer(async (request, response) => {
  if (request.method !== "GET" || request.url.split("?", 1)[0] !== "/") {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  try {
    const page = await readFile(path.join(__dirname, "index.html"));
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end(page);
  } catch (error) {
    console.error("Could not read the fixture page:", error);
    response.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    response.end("Fixture unavailable");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Fixture listening at http://127.0.0.1:${port}/`);
});
