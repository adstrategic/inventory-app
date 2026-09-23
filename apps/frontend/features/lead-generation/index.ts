export { LeadGenerationContent } from "./components/LeadGenerationContent";
export { useLeadGeneration } from "./hooks/useLeadGeneration";
export {
  useLeadGenerationCatalog,
  useSaveLeadGenerationCatalog,
  useSendPriceList,
} from "./hooks/useLeadGenerationCatalog";
export {
  useCreateLead,
  useDeleteLead,
  useLeads,
  useUpdateLead,
} from "./hooks/useLeads";
export {
  leadGenerationApi,
  useLeadGenerationQueries,
} from "./services/lead-generation.services";
export { leadsApi, useLeadsQueries } from "./services/leads.services";
export type {
  PriceConfig,
  PriceMode,
  PreviewTab,
  Recipient,
  SelectedProduct,
} from "./types";
export {
  buildSavePayload,
  defaultPriceConfig,
  hydrateCatalogFromServer,
  mapLeadToRecipient,
  mapProductoToSelected,
  mapServerItemToSelected,
  priceConfigFromServer,
  priceLabel,
  thumbColorFromId,
} from "./types";
export type {
  CreateLeadPayload,
  LeadGenCatalogResponse,
  LeadGenItemServer,
  LeadGenPriceModeServer,
  LeadMutationResponse,
  LeadServer,
  LeadsListResponse,
  SaveLeadGenCatalogItem,
  SaveLeadGenCatalogPayload,
  SendPriceListItem,
  SendPriceListPayload,
  SendPriceListResponse,
  UpdateLeadPayload,
} from "./types/server-types";
