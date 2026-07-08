"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { PayableInvoicesTable } from "./PayableInvoicesTable";
import { usePayableInvoices } from "../hooks/usePayableInvoices";

export function PayableInvoicesContent() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"all" | "ACTIVE" | "PAID">("all");

  const estado = tab === "all" ? undefined : tab;
  const { data, isFetching } = usePayableInvoices({
    page,
    search: search || undefined,
    estado,
  });

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Accounts Payable</h1>
          <p className="text-sm text-muted-foreground">
            Supplier invoices you need to pay, registered against purchase
            orders
          </p>
        </div>
        <Button onClick={() => router.push("/accounts-payable/register")}>
          <Plus className="mr-2 h-4 w-4" />
          Register invoice
        </Button>
      </div>

      <Card>
        <CardHeader className="p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by invoice number or supplier..."
              className="pl-8"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Tabs
            className="w-full"
            value={tab}
            onValueChange={(v) => {
              setTab(v as typeof tab);
              setPage(1);
            }}
          >
            <div className="border-b px-4">
              <TabsList className="bg-transparent">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="ACTIVE">Active</TabsTrigger>
                <TabsTrigger value="PAID">Paid</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value={tab} className="p-0">
              <PayableInvoicesTable
                invoices={data?.data || []}
                isLoading={isFetching}
                currentPage={page}
                totalPages={data?.pagination.totalPages || 1}
                totalItems={data?.pagination.totalItems || 0}
                onPageChange={setPage}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
