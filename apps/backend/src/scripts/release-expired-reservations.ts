import "dotenv/config";
import { prisma } from "../core/db.js";

async function releaseExpiredReservations() {
  console.log("Starting expired reservations release job...");
  const now = new Date();

  // Calculate the cutoff time: 24 hours ago
  const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  console.log(
    `Checking for reservations older than: ${twentyFourHoursAgo.toISOString()}`,
  );

  try {
    const result = await prisma.$transaction(async (tx) => {
      // Find active reservations that are older than 24 hours
      // We check IRFechaReserva (reservation date) to ensure it's been at least 24 hours
      const expired = await tx.inventoryReservation.findMany({
        where: {
          IREstado: "ACTIVE",
          IRFechaReserva: { lte: twentyFourHoursAgo },
          // Emitted orders hold their stock until they are dispatched or voided.
          dispatchOrderU: {
            dispatchOrderG: { DOGEstado: { not: "EMITTED" } },
          },
        },
        include: {
          dispatchOrderU: true,
        },
      });

      console.log(
        `Found ${expired.length} active reservations older than 24 hours`,
      );

      let count = 0;
      for (const r of expired) {
        const reservationAgeHours = Math.floor(
          (now.getTime() - r.IRFechaReserva.getTime()) / (1000 * 60 * 60),
        );

        console.log(
          `Releasing reservation ${r.IRId} (age: ${reservationAgeHours} hours, ` +
            `created: ${r.IRFechaReserva.toISOString()})`,
        );

        await tx.inventoryReservation.update({
          where: { IRId: r.IRId },
          data: {
            IREstado: "EXPIRED",
            IRFechaLiberacion: now,
            IRMotivo: "Expiración automática por tiempo (más de 24 horas)",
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
          console.log(
            `Updated DOUReservado=false for dispatch order item ${r.IRDispatchOrderUId}`,
          );
        }

        count++;
      }
      return count;
    });

    console.log(
      `Released ${result} expired reservations (older than 24 hours)`,
    );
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
