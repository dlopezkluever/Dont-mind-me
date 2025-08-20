import 'reflect-metadata';

async function main() {
  // TODO: wire SQS consumers and domain handlers
  // eslint-disable-next-line no-console
  console.log('Worker started');

  process.on('SIGINT', () => process.exit(0));
  process.on('SIGTERM', () => process.exit(0));
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Worker fatal error', err);
  process.exit(1);
}); 