import { parentPort, workerData } from 'worker_threads';
import fs from 'fs';
import csv from 'csv-parser';

const results = [];

fs.createReadStream(workerData.filePath)
  .pipe(csv())
  .on('data', (data) => results.push(data))
  .on('end', () => {
    parentPort.postMessage(results);
  })
  .on('error', (error) => {
    parentPort.postMessage({ error: error.message });
  });