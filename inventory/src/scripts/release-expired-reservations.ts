import "dotenv/config";
import { prisma } from "../core/db";

async function releaseExpiredReservations() {
  console.log("Starting expired reservations release job...");
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  try {
    const result = await prisma.$transaction(async (tx) => {
      const expired = await tx.inventoryReservation.findMany({
        where: {
          IREstado: "ACTIVE",
          IRFechaExpiracion: { lte: today },
        },
        include: {
          dispatchOrderU: true,
        },
      });

      let count = 0;
      for (const r of expired) {
        await tx.inventoryReservation.update({
          where: { IRId: r.IRId },
          data: {
            IREstado: "EXPIRED",
            IRFechaLiberacion: today,
            IRMotivo: "Expiración automática por tiempo",
          },
        });

        // Check if there are other active reservations for this item
        const otherActiveReservations = await tx.inventoryReservation.count({
          where: {
            IRDispatchOrderUId: r.IRDispatchOrderUId,
            IREstado: "ACTIVE",
          },
        });

        // Update DOUReservado flag only if no other active reservations
        if (otherActiveReservations === 0) {
          await tx.dispatchOrderU.update({
            where: { DOUId: r.IRDispatchOrderUId },
            data: { DOUReservado: false },
          });
        }

        count++;
      }
      return count;
    });

    console.log(`Released ${result} expired reservations`);
  } catch (error) {
    console.error("Error releasing expired reservations:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    process.exit(0);
  }
}

releaseExpiredReservations().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
