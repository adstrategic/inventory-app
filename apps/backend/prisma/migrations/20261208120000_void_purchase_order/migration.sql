-- AlterEnum
ALTER TYPE "business"."EstadoPurchaseOrder" ADD VALUE 'VOIDED';

-- AlterEnum
ALTER TYPE "business"."OutboxEventType" ADD VALUE 'PURCHASE_ORDER_VOIDED';
