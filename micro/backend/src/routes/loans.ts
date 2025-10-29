import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const createSchema = z.object({
  amount: z.number().min(50).max(10000),
  termMonths: z.number().min(1).max(24),
  purpose: z.string().min(3)
});

router.post('/', async (req, res) => {
  const userId = (req as any).user.id as string;
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });

  // Basic eligibility example: require verified email
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.emailVerifiedAt) return res.status(400).json({ error: 'Email not verified' });

  const loan = await prisma.loan.create({ data: { userId, ...parsed.data } });
  res.json(loan);
});

router.get('/', async (req, res) => {
  const userId = (req as any).user.id as string;
  const loans = await prisma.loan.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  res.json(loans);
});

router.get('/:id', async (req, res) => {
  const userId = (req as any).user.id as string;
  const loan = await prisma.loan.findFirst({ where: { id: req.params.id, userId }, include: { repayments: true } });
  if (!loan) return res.status(404).json({ error: 'Not found' });
  res.json(loan);
});

export default router;
