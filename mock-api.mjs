import { createServer } from "node:http"
import { readFileSync } from "node:fs"
import { URL } from "node:url"

const PORT = 8080
const HOST = "0.0.0.0"

const db = JSON.parse(readFileSync(new URL("./mock-db.json", import.meta.url), "utf-8"))

function writeJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  })
  response.end(JSON.stringify(body))
}

const server = createServer((request, response) => {
  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    })
    response.end()
    return
  }

  const requestUrl = new URL(request.url, `http://localhost:${PORT}`)

  if (request.method === "GET" && requestUrl.pathname === "/dashboard/summary") {
    writeJson(response, 200, db.dashboard.summary)
    return
  }

  writeJson(response, 404, {
    error: "Not found",
    path: requestUrl.pathname,
    method: request.method,
  })
})

server.listen(PORT, HOST, () => {
  console.log(`Mock API ativa em http://127.0.0.1:${PORT} (também via localhost)`)
  console.log("Endpoint: GET /dashboard/summary")
})
