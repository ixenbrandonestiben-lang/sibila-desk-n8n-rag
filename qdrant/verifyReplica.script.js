import { pathToFileURL } from 'node:url';
import { QdrantConfig } from './qdrant.config.js';
import { QdrantReplicaAuditor } from './qdrantReplica.auditor.js';

/**
 * CLI runner that audits 1:1 replication parity between MySQL 8 and Qdrant Cloud Web.
 */
export class ReplicaVerificationRunner {
  #auditor;

  constructor(auditor = new QdrantReplicaAuditor(QdrantConfig.getInstance())) {
    this.#auditor = auditor;
  }

  async run() {
    try {
      const report = await this.#auditor.audit();
      const status = report.isInSync ? 'IN_SYNC' : 'OUT_OF_SYNC';
      console.log(JSON.stringify({ status, ...report }, null, 2));
      process.exitCode = report.isInSync ? 0 : 1;
      return report;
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
  const runner = new ReplicaVerificationRunner();
  await runner.run();
}

export default ReplicaVerificationRunner;
