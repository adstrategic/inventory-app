-- CreateTable
CREATE TABLE "accounts_receivable" (
    "id" SERIAL NOT NULL,
    "date" DATE NOT NULL,
    "customer" VARCHAR(50) NOT NULL,
    "country" VARCHAR(50) NOT NULL,
    "seller" VARCHAR(50) NOT NULL,
    "upcoming_amount_receivable_usd" DECIMAL(12,2),
    "due_date" DATE NOT NULL,
    "method_of_payment" VARCHAR(10) NOT NULL,
    "upcoming_due_days" INTEGER,
    "days_expired_31_a_60" DECIMAL(12,2),
    "days_expired_1_a_30" DECIMAL(12,2),
    "days_expired_61_a_90" DECIMAL(12,2),
    "days_expired_mas_de_90" DECIMAL(12,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "accounts_receivable_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dso" (
    "id" SERIAL NOT NULL,
    "fecha_periodo" DATE NOT NULL,
    "cuentas_por_cobrar" DECIMAL(12,2) NOT NULL,
    "ventas_a_credito" DECIMAL(12,2) NOT NULL,
    "periodo" INTEGER NOT NULL,
    "dso" DECIMAL(8,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory_fis_caruni" (
    "id" SERIAL NOT NULL,
    "cgrupo" INTEGER NOT NULL,
    "ccodigo" INTEGER NOT NULL,
    "cdescripcion" VARCHAR(50) NOT NULL,
    "cunidad" VARCHAR(20) NOT NULL,
    "cprecio_pub" DECIMAL(8,2) NOT NULL,
    "cmargen" DECIMAL(4,2) NOT NULL,
    "ctope_desc" DECIMAL(4,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_fis_caruni_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory_fis_kardex" (
    "id" SERIAL NOT NULL,
    "ckgrupo" INTEGER NOT NULL,
    "ckcodigo" INTEGER NOT NULL,
    "cdescripcion" VARCHAR(50) NOT NULL,
    "kexistencia_fis_i" DECIMAL(9,2) NOT NULL,
    "kentradas" DECIMAL(9,2) NOT NULL,
    "kvalor_entradas" DECIMAL(12,2) NOT NULL,
    "ksalidas" DECIMAL(9,2) NOT NULL,
    "kvalor_salidas" DECIMAL(12,2) NOT NULL,
    "kexistencia_fis_f" DECIMAL(9,2) NOT NULL,
    "kcosto_ult" DECIMAL(8,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_fis_kardex_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory_fis_kardex_lote" (
    "id" SERIAL NOT NULL,
    "cklgrupo" INTEGER NOT NULL,
    "cklcodigo" INTEGER NOT NULL,
    "ckldescripcion" VARCHAR(50) NOT NULL,
    "cklpaisorigen" INTEGER NOT NULL,
    "cklpaisorigenn" VARCHAR(30) NOT NULL,
    "ckllote" INTEGER NOT NULL,
    "cklexistencia_fis_i" DECIMAL(9,2) NOT NULL,
    "cklentradas" DECIMAL(9,2) NOT NULL,
    "cklvalor_entradas" DECIMAL(12,2) NOT NULL,
    "cklsalidas" DECIMAL(9,2) NOT NULL,
    "cklvalor_salidas" DECIMAL(12,2) NOT NULL,
    "cklexistencia_fis_f" DECIMAL(9,2) NOT NULL,
    "cklcosto_ult" DECIMAL(8,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_fis_kardex_lote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory_fis_movkar" (
    "id" SERIAL NOT NULL,
    "mvseq" INTEGER NOT NULL,
    "mvgrupo" INTEGER NOT NULL,
    "mvcodigo" INTEGER NOT NULL,
    "cdescripcion" VARCHAR(50) NOT NULL,
    "mvfecha" DATE NOT NULL,
    "mvpedido_fac" INTEGER NOT NULL,
    "mvtipo" INTEGER NOT NULL,
    "mvclase" INTEGER NOT NULL,
    "mvdesctm" VARCHAR(30) NOT NULL,
    "mvnro_doc" INTEGER NOT NULL,
    "mvpaisorigen" INTEGER NOT NULL,
    "mvpaisorigenn" VARCHAR(30) NOT NULL,
    "mvprov_cliente" INTEGER NOT NULL,
    "mvdescprov" VARCHAR(50) NOT NULL,
    "mvcantidad" DECIMAL(9,2) NOT NULL,
    "mvcosto" DECIMAL(8,2) NOT NULL,
    "mvprecio" DECIMAL(8,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_fis_movkar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory_rotacion" (
    "id" SERIAL NOT NULL,
    "purchase_date" DATE NOT NULL,
    "product" VARCHAR(50) NOT NULL,
    "country_of_origin" VARCHAR(30) NOT NULL,
    "stock_ini" DECIMAL(9,2) NOT NULL,
    "ending_stocks" DECIMAL(9,2) NOT NULL,
    "days_of_period" INTEGER NOT NULL,
    "cost_mont" DECIMAL(12,2) NOT NULL,
    "inv_prom" DECIMAL(9,2) NOT NULL,
    "rotacion" DECIMAL(8,2) NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "year_mont" VARCHAR(10) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_rotacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "liquidaciones_encabezado" (
    "id" SERIAL NOT NULL,
    "nro_lote" VARCHAR(20) NOT NULL,
    "date" DATE NOT NULL,
    "stock" DECIMAL(9,2) NOT NULL,
    "supplier" VARCHAR(50) NOT NULL,
    "origen" VARCHAR(30) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "liquidaciones_encabezado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "liquidaciones_gastos" (
    "id" SERIAL NOT NULL,
    "nro_lote" VARCHAR(20) NOT NULL,
    "transaction_gto" VARCHAR(30) NOT NULL,
    "cod_concep_gto" INTEGER NOT NULL,
    "description_gto" VARCHAR(50) NOT NULL,
    "nro_dcto_gto" INTEGER NOT NULL,
    "amount_gtos" DECIMAL(12,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "liquidaciones_gastos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "liquidaciones_costos" (
    "id" SERIAL NOT NULL,
    "nro_lote" VARCHAR(20) NOT NULL,
    "transaction_cto" VARCHAR(30) NOT NULL,
    "cod_concep_cto" INTEGER NOT NULL,
    "description_cto" VARCHAR(50) NOT NULL,
    "nro_dcto_cto" INTEGER NOT NULL,
    "amount_ctos" DECIMAL(12,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "liquidaciones_costos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "liquidaciones_ventas" (
    "id" SERIAL NOT NULL,
    "nro_lote" VARCHAR(20) NOT NULL,
    "transaction_vta" VARCHAR(30) NOT NULL,
    "cod_concep_vta" INTEGER NOT NULL,
    "description_vta" VARCHAR(50) NOT NULL,
    "nro_dcto_vta" INTEGER NOT NULL,
    "amount_vtas" DECIMAL(12,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "liquidaciones_ventas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "liquidaciones_resumen" (
    "id" SERIAL NOT NULL,
    "nro_lote" VARCHAR(20) NOT NULL,
    "t_amount_gtos" DECIMAL(12,2) NOT NULL,
    "t_amount_ctos" DECIMAL(12,2) NOT NULL,
    "t_sum_gtos_ctos" DECIMAL(12,2) NOT NULL,
    "t_amount_vtas" DECIMAL(12,2) NOT NULL,
    "t_amount_rta" DECIMAL(12,2) NOT NULL,
    "t_amount_rta_pct" DECIMAL(8,4) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "liquidaciones_resumen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sales_ac" (
    "id" SERIAL NOT NULL,
    "date" DATE NOT NULL,
    "customer" VARCHAR(50) NOT NULL,
    "invoice_number" INTEGER NOT NULL,
    "product" VARCHAR(100) NOT NULL,
    "region" VARCHAR(30) NOT NULL,
    "seller" VARCHAR(30) NOT NULL,
    "units_sold" INTEGER NOT NULL,
    "unit_price_usd" DECIMAL(10,2) NOT NULL,
    "total_sales_usd" DECIMAL(12,2) NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "year_month" VARCHAR(10) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sales_ac_pkey" PRIMARY KEY ("id")
);
