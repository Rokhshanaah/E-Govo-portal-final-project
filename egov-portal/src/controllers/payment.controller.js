import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
const prisma = new PrismaClient();

export async function fakeSuccess(req, res) {
  const id = req.params.requestId;
  const paymentRef = 'PAY-' + uuidv4().slice(0,8).toUpperCase();
  const updated = await prisma.request.update({
    where: { id },
    data: { paid: true, paidAt: new Date(), paymentRef }
  });
  await prisma.notification.create({ data: { userId: updated.citizenId, message: `Payment received for request ${updated.id}.` } });
  res.render('payment/success', { request: updated });
}
