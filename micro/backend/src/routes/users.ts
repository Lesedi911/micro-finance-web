import { Router } from 'express';
import { z } from 'zod';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import prisma from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/me', async (req, res) => {
  const userId = (req as any).user.id as string;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: {
    id: true, name: true, email: true, emailVerifiedAt: true, role: true,
    phone: true, address: true, bankName: true, bankAccount: true
  }});
  res.json(user);
});

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  bankName: z.string().optional(),
  bankAccount: z.string().optional()
});

router.put('/me', async (req, res) => {
  const userId = (req as any).user.id as string;
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });
  const updated = await prisma.user.update({ where: { id: userId }, data: parsed.data });
  res.json({ id: updated.id });
});

// uploads
const uploadDir = path.join(process.cwd(), 'backend', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({
  storage,
  limits: { fileSize: (Number(process.env.UPLOAD_MAX_MB || '10')) * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'application/pdf'];
    if (!allowed.includes(file.mimetype)) return cb(new Error('Invalid file type'));
    cb(null, true);
  }
});

router.post('/me/documents', upload.single('file'), async (req, res) => {
  const userId = (req as any).user.id as string;
  const { type } = req.body as { type?: string };
  if (!req.file) return res.status(400).json({ error: 'No file' });
  const fileUrl = `/uploads/${req.file.filename}`;
  const doc = await prisma.document.create({
    data: {
      userId,
      type: (type as any) || 'OTHER',
      filename: req.file.filename,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      url: fileUrl
    }
  });
  res.json(doc);
});

export default router;
