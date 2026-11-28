import mysql from 'mysql2/promise';
import { QdrantClient } from '@qdrant/js-client-rest';
import { QdrantConfig } from './qdrant.config.js';

const DEFAULT_SCROLL_LIMIT = 100;

/**
 * Audits 1:1 replication parity between MySQL 8 knowledge_articles and Qdrant Cloud Web.
 */
export class QdrantReplicaAuditor {
  #config;
  #qdrantClient;

  constructor(config = QdrantConfig.getInstance(), qdrantClient = null) {
    this.#config = config;
    this.#qdrantClient = qdrantClient || (
      this.#config.qdrantUrl
        ? new QdrantClient({
            url: this.#config.qdrantUrl,
            apiKey: this.#config.qdrantApiKey
          })
        : null
    );
  }

  #resolveQdrantClient() {
    if (this.#qdrantClient) {
      return this.#qdrantClient;
    }

    this.#config.validateQdrantCredentials();
    this.#qdrantClient = new QdrantClient({
      url: this.#config.qdrantUrl,
      apiKey: this.#config.qdrantApiKey
    });
    return this.#qdrantClient;
  }

  async #createMysqlConnection() {
    this.#config.validateMysqlCredentials();
    const { host, port, user, password, database } = this.#config.mysqlConfig;
    return mysql.createConnection({
      host,
      port,
      user,
      password,
      database
    });
  }

  async fetchMysqlArticles() {
    const connection = await this.#createMysqlConnection();
    try {
      const [rows] = await connection.execute(
        'SELECT id, is_active, is_verified, sync_pending FROM knowledge_articles ORDER BY id ASC'
      );

      return rows.map((row) => ({
        id: Number(row.id),
        isActive: Boolean(row.is_active),
        isVerified: Boolean(row.is_verified),
        syncPending: Boolean(row.sync_pending)
      }));
    } finally {
      await connection.end();
    }
  }

  async fetchQdrantPointIds(pageSize = DEFAULT_SCROLL_LIMIT) {
    const client = this.#resolveQdrantClient();
    const collectionName = this.#config.collectionName;
    const collectedIds = [];
    let nextOffset = undefined;

    do {
      const response = await client.scroll(collectionName, {
        limit: pageSize,
        offset: nextOffset,
        with_payload: false,
        with_vector: false
      });

      const points = Array.isArray(response?.points) ? response.points : [];
      for (const point of points) {
        collectedIds.push(Number(point.id));
      }

      nextOffset = response?.next_page_offset ?? null;
    } while (nextOffset !== null && nextOffset !== undefined);

    return collectedIds.sort((firstId, secondId) => firstId - secondId);
  }

  async audit() {
    const mysqlArticles = await this.fetchMysqlArticles();
    const qdrantPointIds = await this.fetchQdrantPointIds();

    const mysqlIdSet = new Set(mysqlArticles.map((article) => article.id));
    const qdrantIdSet = new Set(qdrantPointIds);

    const missingInQdrant = mysqlArticles
      .map((article) => article.id)
      .filter((id) => !qdrantIdSet.has(id));

    const orphanInQdrant = qdrantPointIds.filter((id) => !mysqlIdSet.has(id));

    const syncPendingIds = mysqlArticles
      .filter((article) => article.syncPending)
      .map((article) => article.id);

    const isInSync =
      mysqlArticles.length === qdrantPointIds.length &&
      missingInQdrant.length === 0 &&
      orphanInQdrant.length === 0 &&
      syncPendingIds.length === 0;

    return {
      collectionName: this.#config.collectionName,
      mysqlCount: mysqlArticles.length,
      qdrantCount: qdrantPointIds.length,
      missingInQdrant,
      orphanInQdrant,
      syncPendingIds,
      isInSync,
      auditedAt: new Date().toISOString()
    };
  }
}

export default QdrantReplicaAuditor;
