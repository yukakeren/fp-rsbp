import neo4j, { type Record as Neo4jRecord } from "neo4j-driver";

export interface Neo4jQueryRunner {
  run(statement: string, parameters?: Record<string, unknown>): PromiseLike<{ records: Neo4jRecord[] }>;
}

export interface Neo4jReadSession extends Neo4jQueryRunner {
  executeRead<T>(work: (runner: Neo4jQueryRunner) => Promise<T>): Promise<T>;
}

interface QueryApiResponse {
  data?: { fields: string[]; values: unknown[][] };
  errors?: { code: string; message: string }[];
  transaction?: { id: string };
}

function queryParameter(_key: string, value: unknown) {
  return neo4j.isInt(value) ? value.toNumber() : value;
}

export function createQueryApiSession(uri: string, username: string, password: string, database: string): Neo4jReadSession {
  const endpoint = new URL(`https://${new URL(uri).hostname}/db/${encodeURIComponent(database)}/query/v2`);
  const auth = `Basic ${Buffer.from(`${username}:${password}`, "utf8").toString("base64")}`;

  async function request(path: string, method: "POST" | "DELETE", input?: object, affinity?: string | null) {
    const headers = new Headers({ authorization: auth, accept: "application/json" });
    if (input) headers.set("content-type", "application/json");
    if (affinity) headers.set("neo4j-cluster-affinity", affinity);

    const url = new URL(endpoint);
    url.pathname += path;
    const response = await fetch(url, {
      method,
      headers,
      body: input ? JSON.stringify(input, queryParameter) : undefined,
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`Neo4j Query API HTTP ${response.status}`);

    const body: QueryApiResponse = response.status === 204 ? {} : await response.json();
    const error = body.errors?.[0];
    if (error) throw new Error(`${error.code}: ${error.message}`);

    return { body, affinity: response.headers.get("neo4j-cluster-affinity") };
  }

  async function run(statement: string, parameters: Record<string, unknown> = {}, path = "", affinity?: string | null) {
    const input = path ? { statement, parameters } : { statement, parameters, accessMode: "Read" };
    const { body } = await request(path, "POST", input, affinity);
    const data = body.data;
    if (!data) throw new Error("Neo4j Query API tidak mengembalikan data kueri.");
    return { records: data.values.map((row) => new neo4j.Record(data.fields, row)) };
  }

  return {
    run: (statement, parameters) => run(statement, parameters),
    async executeRead(work) {
      const { body, affinity } = await request("/tx", "POST", { accessMode: "Read" });
      const id = body.transaction?.id;
      if (!id) throw new Error("Neo4j Query API tidak mengembalikan ID transaksi.");
      const path = `/tx/${encodeURIComponent(id)}`;

      try {
        const result = await work({ run: (statement, params) => run(statement, params, path, affinity) });
        await request(`${path}/commit`, "POST", {}, affinity);
        return result;
      } catch (error) {
        await request(path, "DELETE", undefined, affinity).catch(() => {});
        throw error;
      }
    },
  };
}
