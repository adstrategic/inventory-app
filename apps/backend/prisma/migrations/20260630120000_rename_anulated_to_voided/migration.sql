-- Rename ANULATED enum value to VOIDED in both invoice and dispatch order status enums
ALTER TYPE "business"."EstadoFactura" RENAME VALUE 'ANULATED' TO 'VOIDED';
ALTER TYPE "business"."EstadoDispatchOrder" RENAME VALUE 'ANULATED' TO 'VOIDED';
