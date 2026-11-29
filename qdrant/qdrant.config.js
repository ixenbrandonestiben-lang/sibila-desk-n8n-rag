import 'dotenv/config';

const DEFAULT_COLLECTION_NAME = 'sibila_knowledge_articles';
const DEFAULT_VECTOR_SIZE = 3072;
const DEFAULT_DISTANCE = 'Cosine';
const DEFAULT_SIMILARITY_THRESHOLD = 0.72;
const DEFAULT_MYSQL_HOST = 'localhost';
const DEFAULT_MYSQL_PORT = 3306;
const DEFAULT_MYSQL_DATABASE = 'sibila_desk';

/**
 * Singleton configuration provider for Qdrant Cloud Web and MySQL 8 replica checks.
 */
export class QdrantConfig {
  static #instance = null;

  #qdrantUrl;
  #qdrantApiKey;
  #collectionName;
  #vectorSize;
  #distance;
  #similarityThreshold;
  #payloadIndexes;
  #mysqlConfig;

  constructor() {
    if (QdrantConfig.#instance) {
      return QdrantConfig.#instance;
    }

    const rawUrl = (process.env.QDRANT_URL || '').trim();
    this.#qdrantUrl = rawUrl.replace(/\/+$/, '');
    this.#qdrantApiKey = (process.env.QDRANT_API_KEY || '').trim();
    this.#collectionName = (process.env.QDRANT_COLLECTION || DEFAULT_COLLECTION_NAME).trim();
    this.#vectorSize = DEFAULT_VECTOR_SIZE;
    this.#distance = DEFAULT_DISTANCE;

    const parsedThreshold = Number.parseFloat(process.env.RAG_SIMILARITY_THRESHOLD || '');
    this.#similarityThreshold = Number.isFinite(parsedThreshold)
      ? parsedThreshold
      : DEFAULT_SIMILARITY_THRESHOLD;

    this.#payloadIndexes = Object.freeze([
      Object.freeze({ fieldName: 'article_id', fieldSchema: 'integer' }),
      Object.freeze({ fieldName: 'category_id', fieldSchema: 'integer' }),
      Object.freeze({ fieldName: 'category_code', fieldSchema: 'keyword' }),
      Object.freeze({ fieldName: 'is_active', fieldSchema: 'bool' }),
      Object.freeze({ fieldName: 'is_verified', fieldSchema: 'bool' })
    ]);

    const parsedPort = Number.parseInt(process.env.MYSQL_PORT || '', 10);
    this.#mysqlConfig = Object.freeze({
      host: (process.env.MYSQL_HOST || DEFAULT_MYSQL_HOST).trim(),
      port: Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : DEFAULT_MYSQL_PORT,
      user: (process.env.MYSQL_USER || '').trim(),
      password: process.env.MYSQL_PASSWORD || '',
      database: (process.env.MYSQL_DATABASE || DEFAULT_MYSQL_DATABASE).trim()
    });

    QdrantConfig.#instance = this;
  }

  static getInstance() {
    if (!QdrantConfig.#instance) {
      QdrantConfig.#instance = new QdrantConfig();
    }
    return QdrantConfig.#instance;
  }

  get qdrantUrl() {
    return this.#qdrantUrl;
  }

  get qdrantApiKey() {
    return this.#qdrantApiKey;
  }

  get collectionName() {
    return this.#collectionName;
  }

  get vectorSize() {
    return this.#vectorSize;
  }

  get distance() {
    return this.#distance;
  }

  get similarityThreshold() {
    return this.#similarityThreshold;
  }

  get payloadIndexes() {
    return this.#payloadIndexes;
  }

  get mysqlConfig() {
    return this.#mysqlConfig;
  }

  validateQdrantCredentials() {
    if (!this.#qdrantUrl) {
      throw new Error('Missing required environment variable: QDRANT_URL');
    }
    if (!/^https?:\/\//i.test(this.#qdrantUrl)) {
      throw new Error('Invalid QDRANT_URL format: must start with https:// or http://');
    }
    if (!this.#qdrantApiKey) {
      throw new Error('Missing required environment variable: QDRANT_API_KEY');
    }
    return true;
  }

  validateMysqlCredentials() {
    if (!this.#mysqlConfig.host) {
      throw new Error('Missing required environment variable: MYSQL_HOST');
    }
    if (!this.#mysqlConfig.user) {
      throw new Error('Missing required environment variable: MYSQL_USER');
    }
    if (!this.#mysqlConfig.database) {
      throw new Error('Missing required environment variable: MYSQL_DATABASE');
    }
    return true;
  }
}

export default QdrantConfig;
