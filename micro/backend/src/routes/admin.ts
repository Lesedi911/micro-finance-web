import { Router } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/applications', async (req, res) => {
  const { status, q } = req.query as { status?: string; q?: string };
  const where: any = {};
  if (status) where.status = status;
  if (q) where.OR = [
    { user: { email: { contains: q, mode: 'insensitive' } } },
    { purpose: { contains: q, mode: 'insensitive' } }
  ];
  const loans = await prisma.loan.findMany({
    where,
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: 'desc' }
  });
  res.json(loans);
});

router.get('/applications/:id', async (req, res) => {
  const loan = await prisma.loan.findUnique({ where: { id: req.params.id }, include: { user: true, repayments: true } });
  if (!loan) return res.status(404).json({ error: 'Not found' });
  res.json(loan);
});

const decisionSchema = z.object({ decision: z.enum(['APPROVED', 'REJECTED']), notes: z.string().optional() });
router.post('/applications/:id/decision', async (req, res) => {
  const parsed = decisionSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });
  const { decision, notes } = parsed.data;
  const now = new Date();
  const update: any = { status: decision, adminNotes: notes };
  if (decision === 'APPROVED') update.approvedAt = now; else update.rejectedAt = now;
  const loan = await prisma.loan.update({ where: { id: req.params.id }, data: update });
  await prisma.auditLog.create({ data: { userId: (req as any).user.id, action: 'ADMIN_DECISION', metadata: { loanId: loan.id, decision, notes } } });
  res.json(loan);
});

router.get('/analytics/summary', async (_req, res) => {
  const total = await prisma.loan.count();
  const approved = await prisma.loan.count({ where: { status: 'APPROVED' } });
  const submitted = await prisma.loan.count({ where: { status: 'SUBMITTED' } });
  res.json({ total, approved, submitted, approvalRate: total ? approved / total : 0 });
});

export default router;
