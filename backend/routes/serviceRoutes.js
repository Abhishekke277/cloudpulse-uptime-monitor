import express from 'express';
import {
  getServices,
  createService,
  deleteService,
  pingSingleService,
  pingAllServices,
  getServiceLogs,
} from '../controllers/serviceController.js';

const router = express.Router();

router.route('/').get(getServices).post(createService);
router.post('/ping-all', pingAllServices);
router.delete('/:id', deleteService);
router.post('/:id/ping', pingSingleService);
router.get('/:id/logs', getServiceLogs);

export default router;