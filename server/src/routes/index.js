import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import tripRoutes from './tripRoutes.js';
import Booking from '../models/Booking.js';
import Vehicle from '../models/Vehicle.js';
import Store from '../models/Store.js';
import Item from '../models/Item.js';
import User from '../models/User.js';
import Allocation from '../models/Allocation.js';

const router = Router();

// Health Check
router.use('/health', healthRoutes);

// Core Trip Management API (Yasith - Sprints 1, 2, 3)
router.use('/trips', tripRoutes);

// Generic CRUD helper for companion resources
function makeMongoCRUD(Model) {
  const r = Router();
  r.get('/', async (req, res, next) => {
    try {
      const docs = await Model.find().sort({ createdAt: -1 });
      const data = docs.map((d) => {
        const o = d.toObject();
        return { ...o, id: o._id.toString() };
      });
      res.json({ success: true, data });
    } catch (e) {
      next(e);
    }
  });

  r.get('/:id', async (req, res, next) => {
    try {
      const doc = await Model.findById(req.params.id);
      if (!doc) return res.status(404).json({ success: false, message: 'Not found' });
      const o = doc.toObject();
      res.json({ success: true, data: { ...o, id: o._id.toString() } });
    } catch (e) {
      next(e);
    }
  });

  r.post('/', async (req, res, next) => {
    try {
      const doc = await Model.create(req.body);
      const o = doc.toObject();
      res.status(201).json({ success: true, data: { ...o, id: o._id.toString() } });
    } catch (e) {
      next(e);
    }
  });

  r.put('/:id', async (req, res, next) => {
    try {
      const doc = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!doc) return res.status(404).json({ success: false, message: 'Not found' });
      const o = doc.toObject();
      res.json({ success: true, data: { ...o, id: o._id.toString() } });
    } catch (e) {
      next(e);
    }
  });

  r.delete('/:id', async (req, res, next) => {
    try {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) return res.status(404).json({ success: false, message: 'Not found' });
      res.json({ success: true, message: 'Deleted' });
    } catch (e) {
      next(e);
    }
  });

  return r;
}

router.use('/bookings', makeMongoCRUD(Booking));
router.use('/vehicles', makeMongoCRUD(Vehicle));
router.use('/stores', makeMongoCRUD(Store));
router.use('/items', makeMongoCRUD(Item));
router.use('/users', makeMongoCRUD(User));
router.use('/allocations', makeMongoCRUD(Allocation));

export default router;
