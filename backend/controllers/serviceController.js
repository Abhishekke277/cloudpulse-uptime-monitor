import Service from '../models/Service.js';
import HealthLog from '../models/HealthLog.js';
import { checkEndpointHealth, validateUrl } from '../utils/pingService.js';

// @desc    Get all monitored services
// @route   GET /api/services
export const getServices = async (req, res, next) => {
  try {
    const { environment, status } = req.query;
    const filter = {};
    if (environment && environment !== 'All') filter.environment = environment;
    if (status && status !== 'All') filter.currentStatus = status;

    const services = await Service.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: services.length, data: services });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a new service to monitor
// @route   POST /api/services
export const createService = async (req, res, next) => {
  try {
    const { name, url, environment, expectedStatus } = req.body;
    // Validate URL and block SSRF/private targets
    validateUrl(url);
    // Validate expectedStatus is a valid HTTP status code
    const statusCode = expectedStatus ? Number(expectedStatus) : 200;
    if (!Number.isInteger(statusCode) || statusCode < 100 || statusCode > 599) {
      res.status(400);
      throw new Error('expectedStatus must be a valid HTTP status code (100-599)');
    }
    // Check for duplicate URL
    const existing = await Service.findOne({ url });
    if (existing) {
      res.status(400);
      throw new Error('A service with this URL already exists');
    }
    const service = await Service.create({
      name,
      url,
      environment,
      expectedStatus: statusCode,
    });
    res.status(201).json({ success: true, data: service });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a service and its logs
// @route   DELETE /api/services/:id
export const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      res.status(404);
      throw new Error('Service not found');
    }

    await HealthLog.deleteMany({ serviceId: service._id });
    await service.deleteOne();

    res.status(200).json({ success: true, message: 'Service removed' });
  } catch (error) {
    next(error);
  }
};

// @desc    Trigger a live health check for a service
// @route   POST /api/services/:id/ping
export const pingSingleService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      res.status(404);
      throw new Error('Service not found');
    }

    const result = await checkEndpointHealth(service.url, service.expectedStatus);

    const log = await HealthLog.create({
      serviceId: service._id,
      statusCode: result.statusCode,
      latencyMs: result.latencyMs,
      isUp: result.isUp,
      errorMessage: result.errorMessage,
    });

    service.currentStatus = result.isUp ? 'UP' : 'DOWN';
    service.lastStatusCode = result.statusCode;
    service.lastLatencyMs = result.latencyMs;
    service.lastCheckedAt = log.checkedAt;
    await service.save();

    res.status(200).json({ success: true, data: { service, log } });
  } catch (error) {
    next(error);
  }
};

// @desc    Ping all registered services at once
// @route   POST /api/services/ping-all
export const pingAllServices = async (req, res, next) => {
  try {
    const services = await Service.find();

    // Isolate each service so one failure doesn't abort the whole batch
    const results = await Promise.allSettled(
      services.map(async (service) => {
        const result = await checkEndpointHealth(service.url, service.expectedStatus);
        const log = await HealthLog.create({
          serviceId: service._id,
          statusCode: result.statusCode,
          latencyMs: result.latencyMs,
          isUp: result.isUp,
          errorMessage: result.errorMessage,
        });

        service.currentStatus = result.isUp ? 'UP' : 'DOWN';
        service.lastStatusCode = result.statusCode;
        service.lastLatencyMs = result.latencyMs;
        service.lastCheckedAt = log.checkedAt;
        await service.save();
        return { serviceId: service._id.toString(), ok: true };
      })
    );

    // Log any individual failures without failing the whole request
    results.forEach((r, idx) => {
      if (r.status === 'rejected') {
        console.error(`Failed to ping service ${services[idx]._id}:`, r.reason?.message || r.reason);
      }
    });

    const updatedServices = await Service.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: updatedServices });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent health check logs for a service
// @route   GET /api/services/:id/logs
export const getServiceLogs = async (req, res, next) => {
  try {
    // Reject invalid ObjectId formats early (returns 400 instead of empty list)
    if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
      res.status(400);
      throw new Error('Invalid resource ID format');
    }
    const logs = await HealthLog.find({ serviceId: req.params.id })
      .sort({ checkedAt: -1 })
      .limit(15);

    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    next(error);
  }
};