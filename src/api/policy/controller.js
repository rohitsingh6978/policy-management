import { Worker } from 'worker_threads';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { getAggregatedData, getPolicyByUsername, processDataInDB } from './service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const uploadCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send({ 
        status: false, 
        message: 'No file uploaded' 
      });
    }

    const worker = new Worker(path.join(__dirname, 'worker.js'), {
      workerData: { filePath: req.file.path }
    });

    worker.on('message', async (data) => {
      try {
        if (data.error) throw new Error(data.error);

        await processDataInDB(data);
        
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
        
        res.status(200).send({ 
          status: true, 
          message: 'Data imported successfully' 
        });
      } catch (innerErr) {
        res.status(500).send({ 
          status: false, 
          message: innerErr.message 
        });
      }
    });

    worker.on('error', (err) => {
      res.status(500).send({ 
        status: false, 
        message: 'Worker thread error: ' + err.message 
      });
    });

  } catch (err) {
    res.status(500).send({ 
      status: false, 
      message: 'Controller error: ' + err.message 
    });
  }
};

export const searchPolicy = async (req, res) => {
  try {
    const { username } = req.query;
    if (!username) {
      return res.status(400).send({ 
        status: false, 
        message: 'Username query parameter is required' 
      });
    }

    const results = await getPolicyByUsername(username);
    res.status(200).send({ 
      status: true, 
      message: 'Policy search successful', 
      data: results 
    });
  } catch (err) {
    res.status(500).send({ 
      status: false, 
      message: err.message 
    });
  }
};

export const getAggregated = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const responseData = await getAggregatedData(page, limit);

    res.status(200).send({ 
      status: true, 
      message: 'Data retrieved successfully', 
      ...responseData 
    });
  } catch (err) {
    res.status(500).send({ 
      status: false, 
      message: 'Internal Server Error: ' + err.message 
    });
  }
};