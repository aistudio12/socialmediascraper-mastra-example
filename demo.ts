import { planTranscript } from './planning.js';
try {
  console.log(JSON.stringify(await planTranscript(process.argv[2]), null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Request planning failed');
  process.exitCode = 1;
}
