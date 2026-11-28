import { pathToFileURL } from 'node:url';
import { QdrantConfig } from './qdrant.config.js';
import { QdrantCollectionManager } from './qdrantCollection.manager.js';

/**
 * CLI runner that executes idempotent Qdrant Cloud Web collection and index setup.
 */
export class QdrantSetupRunner {
  #manager;

  constructor(manager = new QdrantCollectionManager(QdrantConfig.getInstance())) {
    this.#manager = manager;
  }

  async run() {
    try {
      const summary = await this.#manager.setup();
      console.log(JSON.stringify({ status: 'OK', ...summary }, null, 2));
      process.exitCode = 0;
      return summary;
    } catch (error) {
      console.error(
        JSON.stringify(
          {
            status: 'ERROR',
            message: error instanceof Error ? error.message : String(error)
          },
          null,
          2
        )
      );
      process.exitCode = 1;
      return null;
    }
  }
}

const isDirectExecution =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  const runner = new QdrantSetupRunner();
  await runner.run();
}

export default QdrantSetupRunner;
