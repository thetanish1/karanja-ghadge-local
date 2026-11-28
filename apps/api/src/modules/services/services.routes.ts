import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import mongoose from 'mongoose';
import { LocalServiceModel } from '../../models/index.js';
import { authenticate, AuthenticatedRequest } from '../../middleware/auth.js';

const router = Router();

const DEFAULT_LOCAL_SERVICES = [
  {
    title: 'Sachin Electricals & Wiring Service',
    description: 'Expert ceiling fan repair, home wiring, MCB tripping, inverter installation & motor starter repair in Karanja.',
    category: 'electrical',
    type: 'offer',
    providerName: 'Sachin Wankhede',
    providerPhone: '+91 98223 10456',
    whatsappNumber: '+91 98223 10456',
    location: 'Civil Lines, Ward 4, Karanja',
    pricing: '₹200 visit charge + parts',
    status: 'active',
    verified: true,
  },
  {
    title: 'Karan Plumber & Water Tank Solutions',
    description: '24/7 tap leakage, PVC pipeline fixing, underground tank cleaning, bathroom fittings & drainage repair.',
    category: 'plumbing',
    type: 'offer',
    providerName: 'Karan Pawar',
    providerPhone: '+91 94228 55670',
    whatsappNumber: '+91 94228 55670',
    location: 'Shivaji Chowk, Karanja',
    pricing: '₹250 per visit',
    status: 'active',
    verified: true,
  },
  {
    title: 'Urgent: Need Experienced Carpenter for Bed & Door Repair',
    description: 'Looking for a skilled carpenter to fix wooden door alignment and repair plywood bed frame in Ward 2.',
    category: 'carpentry',
    type: 'request',
    providerName: 'Anil Deshmukh',
    providerPhone: '+91 98901 23456',
    whatsappNumber: '+91 98901 23456',
    location: 'Near Old Bus Stand, Karanja',
    pricing: 'Budget ₹500 - ₹800',
    status: 'active',
    verified: true,
  },
  {
    title: 'Raju Mini Truck / Tempo Transport Service',
    description: 'Tata Ace & pickup tempo available for agricultural produce, furniture shifting, and shop parcel transport across Karanja-Ghadge & nearby villages.',
    category: 'transport',
    type: 'offer',
    providerName: 'Raju Ghadge',
    providerPhone: '+91 97654 32189',
    whatsappNumber: '+91 97654 32189',
    location: 'Station Road, Karanja',
    pricing: '₹400 local / ₹18 per km',
    status: 'active',
    verified: true,
  },
  {
    title: 'Mathematics & Science Home Tuition (Class 8th to 10th)',
    description: 'Experienced teacher offering daily home tutoring with personalized doubt-clearing sessions in Marathi & English medium.',
    category: 'tuition',
    type: 'offer',
    providerName: 'Prof. Ramesh Joshi',
    providerPhone: '+91 98230 77890',
    whatsappNumber: '+91 98230 77890',
    location: 'Civil Lines, Karanja',
    pricing: '₹1,500 / month',
    status: 'active',
    verified: true,
  },
];

// Public: Browse and search community services
router.get('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { category, type, search } = req.query;

    const query: any = { status: 'active' };

    if (category && typeof category === 'string' && category !== 'all') {
      query.category = category;
    }

    if (type && typeof type === 'string' && (type === 'offer' || type === 'request')) {
      query.type = type;
    }

    if (search && typeof search === 'string' && search.trim()) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
        { providerName: { $regex: search.trim(), $options: 'i' } },
        { location: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    let services = await LocalServiceModel.find(query).sort({ createdAt: -1 });

    if (services.length === 0 && !search && (!category || category === 'all') && !type) {
      await LocalServiceModel.insertMany(DEFAULT_LOCAL_SERVICES);
      services = await LocalServiceModel.find(query).sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      count: services.length,
      services,
    });
  } catch (err) {
    next(err);
  }
});

// Authenticated: Post a new service offer or request
router.post('/', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const schema = z.object({
      title: z.string().min(3, 'Title must be at least 3 characters'),
      description: z.string().min(10, 'Description must be at least 10 characters'),
      category: z.string().default('other'),
      type: z.enum(['offer', 'request']).default('offer'),
      providerName: z.string().min(2, 'Name is required'),
      providerPhone: z.string().min(10, 'Valid 10-digit phone number is required'),
      whatsappNumber: z.string().optional(),
      location: z.string().default('Karanja (Ghadge)'),
      pricing: z.string().default('Negotiable'),
    });

    const parsed = schema.parse(req.body);

    const service = await LocalServiceModel.create({
      ...parsed,
      userId: req.user?.id ? new mongoose.Types.ObjectId(req.user.id) : undefined,
      whatsappNumber: parsed.whatsappNumber || parsed.providerPhone,
      status: 'active',
      verified: true,
    });

    res.status(201).json({
      success: true,
      message: 'Service posted successfully! Other users in Karanja can now contact you.',
      service,
    });
  } catch (err) {
    next(err);
  }
});

// Authenticated: Update service (toggle status or edit)
router.put('/:id', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const service = await LocalServiceModel.findById(id);

    if (!service) {
      res.status(404).json({ success: false, error: 'Service not found' });
      return;
    }

    const isAdmin = req.user?.roles.includes('admin');
    const isOwner = service.userId && service.userId.toString() === req.user?.id;

    if (!isAdmin && !isOwner) {
      res.status(403).json({ success: false, error: 'Unauthorized to modify this service post' });
      return;
    }

    const allowedUpdates = ['title', 'description', 'category', 'status', 'pricing', 'location', 'providerPhone', 'whatsappNumber'];
    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        (service as any)[key] = req.body[key];
      }
    }

    await service.save();

    res.json({ success: true, message: 'Service updated successfully', service });
  } catch (err) {
    next(err);
  }
});

// Authenticated: Delete service
router.delete('/:id', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const service = await LocalServiceModel.findById(id);

    if (!service) {
      res.status(404).json({ success: false, error: 'Service not found' });
      return;
    }

    const isAdmin = req.user?.roles.includes('admin');
    const isOwner = service.userId && service.userId.toString() === req.user?.id;

    if (!isAdmin && !isOwner) {
      res.status(403).json({ success: false, error: 'Unauthorized to delete this service post' });
      return;
    }

    await LocalServiceModel.findByIdAndDelete(id);

    res.json({ success: true, message: 'Service deleted successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
