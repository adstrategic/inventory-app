-- Widen address fields to VARCHAR(200) so full street addresses fit.
ALTER TABLE "business"."mproved" ALTER COLUMN "MPDireccion" TYPE VARCHAR(200);
ALTER TABLE "business"."pclteg" ALTER COLUMN "PGDireccion" TYPE VARCHAR(200);
ALTER TABLE "business"."cltemae" ALTER COLUMN "CDireccion" TYPE VARCHAR(200);
ALTER TABLE "business"."cltemae" ALTER COLUMN "CFacturaDireccion" TYPE VARCHAR(200);
ALTER TABLE "business"."dispatch_order_g" ALTER COLUMN "DOGDireccionEntrega" TYPE VARCHAR(200);
ALTER TABLE "business"."facturag" ALTER COLUMN "FGDireccionEntrega" TYPE VARCHAR(200);
ALTER TABLE "business"."rclteg" ALTER COLUMN "RGDireccion" TYPE VARCHAR(200);
ALTER TABLE "business"."dispatch_order_g" ALTER COLUMN "DOGPickup" TYPE VARCHAR(200);
