import express from 'express';
import Item from '../models/Item.js';
import Store from '../models/Store.js';
import User from '../models/User.js';
import Vehicle from '../models/Vehicle.js';
import Allocation from '../models/Allocation.js';
import Trip from '../models/Trip.js';
import Booking from '../models/Booking.js';
import tripReportRoutes from './tripReportRoutes.js';

const router = express.Router();

function makeMongoCRUD(Model, prefix) {
  const r = express.Router();
  r.get('/', async (req, res) => {
    try {
      const docs = await Model.find().sort({ createdAt: -1 });
      const data = docs.map(d => { const o = d.toObject(); return { ...o, id: o._id.toString() }; });
      res.json({ success: true, data });
    } catch (e) { res.status(500).json({ success: false, message: e.message }); }
  });
  r.post('/', async (req, res) => {
    try { const doc = await Model.create(req.body); const o = doc.toObject(); res.status(201).json({ success: true, data: { ...o, id: o._id.toString() } }); }
    catch (e) { res.status(400).json({ success: false, message: e.message }); }
  });
  r.put('/:id', async (req, res) => {
    try { const doc = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true }); if (!doc) return res.status(404).json({ success: false, message: 'Not found' }); const o = doc.toObject(); res.json({ success: true, data: { ...o, id: o._id.toString() } }); }
    catch (e) { res.status(400).json({ success: false, message: e.message }); }
  });
  r.delete('/:id', async (req, res) => {
    try { let doc = await Model.findByIdAndDelete(req.params.id); if (!doc) doc = await Model.findOneAndDelete({ requestId: req.params.id }); if (!doc) doc = await Model.findOneAndDelete({ bookingId: req.params.id }); if (!doc) return res.status(404).json({ success: false, message: 'Not found' }); res.json({ success: true, message: 'Deleted' }); }
    catch (e) { res.status(500).json({ success: false, message: e.message }); }
  });
  return r;
}

router.use('/items', makeMongoCRUD(Item, 'ITEM'));
router.use('/stores', makeMongoCRUD(Store, 'STR'));
router.use('/users', makeMongoCRUD(User, 'USR'));
router.use('/vehicles', makeMongoCRUD(Vehicle, 'VEH'));
router.use('/bookings', makeMongoCRUD(Booking, 'BK'));
router.use('/allocations', makeMongoCRUD(Allocation, 'AL'));
// Oshani - Delayed / Completed Trips API (must be before the trip CRUD routes)
router.use('/trips', tripReportRoutes);
router.use('/trips', makeMongoCRUD(Trip, 'TRIP'));
router.post('/trips/publish', (req, res) => { res.json({ success: true, message: 'Schedule published' }); });

export default router;