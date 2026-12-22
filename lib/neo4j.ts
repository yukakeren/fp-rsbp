import neo4j, { type Driver, type SessionConfig } from "neo4j-driver";
import { createQueryApiSession, type Neo4jReadSession } from "./neo4j-query-api";

declare global {
  // eslint-disable-next-line no-var
  var neo4jDriver: Driver | undefined;
}

export function openNeo4jSession(config: SessionConfig): {
  session: Neo4jReadSession;
  closeSession(): Promise<void>;
} {
  const uri = process.env.NEO4J_URI;
  const username = process.env.NEO4J_USERNAME;
  const password = process.env.NEO4J_PASSWORD;

  if (!uri || !username || !password) {
    throw new Error("Konfigurasi Neo4j belum lengkap. Periksa environment variables.");
  }

  const database = process.env.NEO4J_DATABASE || config.database || "neo4j";

  if (process.env.NEO4J_QUERY_API === "true") {
    return {
      session: createQueryApiSession(uri, username, password, database),
      async closeSession() {},
    };
  }

  const driver = (global.neo4jDriver ??= neo4j.driver(uri, neo4j.auth.basic(username, password)));
  const session = driver.session({ ...config, database });

  return { session, closeSession: () => session.close() };
}
