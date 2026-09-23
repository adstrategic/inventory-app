// src/routes/inventario.routes.ts
import { Router } from "express";
import proveedoresRoutes from "../api/proveedores/proveedores.routes.js";
import productosRoutes from "../api/productos/productos.routes.js";
import catalogoGastosRoutes from "../api/catalogo-gastos/catalogo-gastos.routes.js";
import leadGenerationRoutes from "../api/lead-generation/lead-generation.routes.js";
import productQualityRoutes from "../api/product-quality/product-quality.routes.js";
import leadsRoutes from "../api/leads/leads.routes.js";
import gruposRoutes from "../api/grupos/grupos.routes.js";
import clientesRoutes from "../api/clientes/clientes.routes.js";
import clienteInviteRoutes from "../api/cliente-invite/cliente-invite.routes.js";
import unidadesRoutes from "../api/unidades/unidades.routes.js";
import geographyRoutes from "../api/locations/locations.routes.js";
import almacenesRoutes from "../api/almacenes/almacenes.routes.js";
import tmovkarRoutes from "../api/tmovkar/tmovkar.routes.js";
import movkarRoutes from "../api/movkar/movkar.routes.js";
import kardexRoutes from "../api/kardex/kardex.routes.js";
import dispatchOrdersRoutes from "../api/dispatch-order/dispatch-order.routes.js";
import purchaseOrdersRoutes from "../api/purchase-order/purchase-order.routes.js";
import packageListsRoutes from "../api/package-list/package-list.routes.js";
import payableInvoicesRoutes from "../api/payable-invoice/payable-invoice.routes.js";
import liquidationRoutes from "../api/liquidation/liquidation.routes.js";
import vendedoresRoutes from "../api/vendedores/vendedores.routes.js";
import reservationsRoutes from "../api/reservations/reservations.routes.js";
import documentsRoutes from "../api/documents/documents.routes.js";
import saldosFacturasRoutes from "../api/saldos-facturas/saldos-facturas.routes.js";
import banksRoutes from "../api/banks/banks.routes.js";
import facturaRoutes from "../api/factura/factura.routes.js";
import movCXCRoutes from "../api/mov-cxc/mov-cxc.routes.js";
import dashboardRoutes from "../api/dashboard/dashboard.routes.js";
import supplierInviteRoutes from "../api/supplier-invite/supplier-invite.routes.js";
import vendorInviteRoutes from "../api/vendor-invite/vendor-invite.routes.js";
import reminderConfigRoutes from "../api/reminder-config/reminder-config.routes.js";
import periodoRoutes from "../api/periodo/periodo.routes.js";

const router: Router = Router();

// Subrutas de inventario

router.use("/grupos", gruposRoutes);
router.use("/unidades", unidadesRoutes);
router.use("/almacenes", almacenesRoutes);
router.use("/saldos-facturas", saldosFacturasRoutes);
router.use("/banks", banksRoutes);
router.use("/facturas", facturaRoutes);
router.use("/mov-cxc", movCXCRoutes);
router.use("/documents", documentsRoutes);
router.use("/reminder-config", reminderConfigRoutes);

// TODO: Cambiar todos los protect de abajo con su respectivo resource, scope, policy y permission y usar keycloak.enfocer
router.use("/kardex", kardexRoutes);
router.use("/proveedores", proveedoresRoutes);
router.use("/productos", productosRoutes);
router.use("/catalogo-gastos", catalogoGastosRoutes);
router.use("/lead-generation", leadGenerationRoutes);
router.use("/product-quality", productQualityRoutes);
router.use("/leads", leadsRoutes);
router.use("/clientes", clientesRoutes);
router.use("/cliente-invites", clienteInviteRoutes);
router.use("/supplier-invites", supplierInviteRoutes);
router.use("/vendor-invites", vendorInviteRoutes);
router.use("/vendedores", vendedoresRoutes);
router.use("/geography", geographyRoutes);
router.use("/dispatch-orders", dispatchOrdersRoutes);
router.use("/purchase-orders", purchaseOrdersRoutes);
router.use("/package-lists", packageListsRoutes);
router.use("/payable-invoices", payableInvoicesRoutes);
router.use("/liquidations", liquidationRoutes);
router.use("/tmovkar", tmovkarRoutes);
router.use("/movkar", movkarRoutes);
router.use("/reservations", reservationsRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/periodo", periodoRoutes);

// Ruta base de inventario
router.get("/", (req, res) => {
  res.json({
    message: "API de Inventario SICOM",
    modules: [
      "proveedores",
      "clientes",
      "productos",
      "catalogo-gastos",
      "kardex",
      "tmovkar",
      "movkar",
      "dispatch-orders",
    ],
    version: "1.0.0",
  });
});

export default router;
