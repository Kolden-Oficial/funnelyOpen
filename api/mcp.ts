// MCP remoto do Funnely (Streamable HTTP, sem sessão): as mesmas ferramentas
// do server local (shared/boardTools.ts), lendo e gravando os funis do Blob.
// Conectar: claude mcp add --transport http funnely https://funnel.kolden.app.br/api/mcp \
//   --header "Authorization: Bearer <FUNNELY_API_KEY>"
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { registerBoardTools } from "../shared/boardTools.js";
import { blobStore } from "./_lib/blobStore.js";
import { catalog, toMarkdown } from "./_lib/catalog.js";
import { guard } from "./_lib/http.js";

async function handle(request: Request): Promise<Response> {
  const denied = guard(request);
  if (denied) return denied;

  const server = new McpServer({ name: "funnely", version: "0.2.0" });
  registerBoardTools(server, {
    store: blobStore,
    catalog,
    makeId: () => crypto.randomUUID(),
    where: "funnel.kolden.app.br (os mesmos funis do app)",
    toMarkdown,
  });
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  return transport.handleRequest(request);
}

export const POST = handle;
export const GET = handle;
export const DELETE = handle;
