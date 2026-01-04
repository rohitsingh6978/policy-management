import express from 'express';
import multer from 'multer';
import { uploadCSV, searchPolicy, getAggregated } from './controller.js';
const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.post('/upload', upload.single('file'), uploadCSV);
router.get('/search', searchPolicy);
router.get('/aggregated', getAggregated);

export default router;