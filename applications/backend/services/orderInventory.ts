import { Prisma } from '@prisma/client'

export async function restoreOrderInventory(
  tx: Prisma.TransactionClient,
  order: {
    batchScheduleId: string | null
    items: Array<{
      variantId: string
      quantity: number
      isPreOrder: boolean
    }>
  }
) {
  const readyRestoreMap = new Map<string, number>()
  let poToRelease = 0

  for (const item of order.items) {
    if (item.isPreOrder) {
      poToRelease += item.quantity
    } else {
      readyRestoreMap.set(
        item.variantId,
        (readyRestoreMap.get(item.variantId) ?? 0) + item.quantity
      )
    }
  }

  for (const [variantId, qty] of readyRestoreMap.entries()) {
    await tx.productVariant.updateMany({
      where: { id: variantId },
      data: { stock: { increment: qty } },
    })
  }

  if (order.batchScheduleId && poToRelease > 0) {
    const decremented = await tx.batchSchedule.updateMany({
      where: {
        id: order.batchScheduleId,
        bookedUnitCount: { gte: poToRelease },
      },
      data: {
        bookedUnitCount: { decrement: poToRelease },
      },
    })

    if (decremented.count === 0) {
      await tx.batchSchedule.updateMany({
        where: { id: order.batchScheduleId },
        data: { bookedUnitCount: 0 },
      })
    }
  }
}
