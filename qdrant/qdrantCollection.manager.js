import { QdrantClient } from '@qdrant/js-client-rest';
import { QdrantConfig } from './qdrant.config.js';

/**
 * Manages idempotent creation of the Qdrant Cloud Web collection and payload indexes.
 */
export class QdrantCollectionManager {
  #config;
  #client;

  constructor(config = QdrantConfig.getInstance(), client = null) {
    this.#config = config;
    this.#client = client || (
      this.#config.qdrantUrl
        ? new QdrantClient({
            url: this.#config.qdrantUrl,
            apiKey: this.#config.qdrantApiKey
          })
        : null
    );
  }

  #resolveClient() {
    if (this.#client) {
      return this.#client;
    }

    this.#config.validateQdrantCredentials();
    this.#client = new QdrantClient({
      url: this.#config.qdrantUrl,
      apiKey: this.#config.qdrantApiKey
    });
    return this.#client;
  }

  async ensureCollection() {
    const client = this.#resolveClient();
    const collectionName = this.#config.collectionName;
    const { exists } = await client.collectionExists(collectionName);

    let created = false;
    if (!exists) {
      await client.createCollection(collectionName, {
        vectors: {
          size: this.#config.vectorSize,
          distance: this.#config.distance
        }
      });
      created = true;
    }

    return {
      collectionName,
      created,
      vectorSize: this.#config.vectorSize,
      distance: this.#config.distance
    };
  }

  async ensurePayloadIndexes() {
    const client = this.#resolveClient();
    const collectionName = this.#config.collectionName;
    const results = [];

    for (const indexDefinition of this.#config.payloadIndexes) {
      await client.createPayloadIndex(collectionName, {
        field_name: indexDefinition.fieldName,
        field_schema: indexDefinition.fieldSchema,
        wait: true
      });

      results.push({
        fieldName: indexDefinition.fieldName,
        fieldSchema: indexDefinition.fieldSchema,
        status: 'ensured'
      });
    }

    return results;
  }

  async setup() {
    const collection = await this.ensureCollection();
    const payloadIndexes = await this.ensurePayloadIndexes();

    return {
      collection,
      payloadIndexes,
      timestamp: new Date().toISOString()
    };
  }
}

export default QdrantCollectionManager;
