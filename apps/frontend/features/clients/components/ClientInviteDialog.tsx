"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Copy, Link2 } from "lucide-react";
import { crearClienteInvite } from "../services/cliente-invite.services";
import { useToast } from "@/hooks/use-toast";
import { VendedorSelector } from "@/components/shared/selectors/vendedor-selector";

const inviteFormSchema = z.object({
  invitedEmail: z.string().email("Valid email is required"),
  expiresInDays: z.string(),
  defaultCVendedorVId: z.number({ required_error: "Salesperson is required" }).int().positive(),
});

type InviteFormData = z.infer<typeof inviteFormSchema>;

interface ClientInviteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ClientInviteDialog({
  open,
  onOpenChange,
}: ClientInviteDialogProps) {
  const { toast } = useToast();
  const form = useForm<InviteFormData>({
    resolver: zodResolver(inviteFormSchema),
    defaultValues: {
      invitedEmail: "",
      expiresInDays: "14",
      defaultCVendedorVId: undefined,
    },
  });
  const [submitting, setSubmitting] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  const reset = () => {
    form.reset({
      invitedEmail: "",
      expiresInDays: "14",
      defaultCVendedorVId: undefined,
    });
    setResultUrl(null);
  };

  const handleClose = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const handleSubmit = async (values: InviteFormData) => {
    setSubmitting(true);
    setResultUrl(null);
    try {
      const days = Number.parseInt(values.expiresInDays, 10) || 14;
      const res = await crearClienteInvite({
        invitedEmail: values.invitedEmail.trim(),
        expiresInDays: Math.min(90, Math.max(1, days)),
        defaultCVendedorVId: values.defaultCVendedorVId,
      });
      setResultUrl(res.inviteUrl);
      toast({
        title: "Invite created",
        description: "Client invitation created and sent.",
      });
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Could not create invite",
        description: e instanceof Error ? e.message : "Unknown error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const copyLink = async () => {
    if (!resultUrl) return;
    try {
      await navigator.clipboard.writeText(resultUrl);
      toast({ title: "Link copied" });
    } catch {
      toast({
        variant: "destructive",
        title: "Copy failed",
        description: "Select and copy the link manually.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5" />
            Invite client
          </DialogTitle>
          <DialogDescription>
            Create a one-time link so the recipient can register as a customer
            without signing into the app.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            className="space-y-4 py-2"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            <FormField
              control={form.control}
              name="invitedEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recipient email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="name@company.com"
                      disabled={submitting}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="expiresInDays"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Link expires in</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={submitting}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="7">7 days</SelectItem>
                      <SelectItem value="14">14 days</SelectItem>
                      <SelectItem value="30">30 days</SelectItem>
                      <SelectItem value="60">60 days</SelectItem>
                      <SelectItem value="90">90 days</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="defaultCVendedorVId"
              render={({ field }) => (
                <VendedorSelector
                  field={{
                    value: field.value ?? null,
                    onChange: (value) => field.onChange(value ?? undefined),
                  }}
                  initialVendor={null}
                />
              )}
            />

          {resultUrl && (
            <div className="rounded-md border bg-muted/40 p-3 space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Registration link (single use)
              </p>
              <p className="text-xs break-all font-mono">{resultUrl}</p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="gap-1"
                  onClick={copyLink}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </Button>
              </div>
            </div>
          )}
          </form>
        </Form>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleClose(false)}
          >
            Close
          </Button>
          <Button
            type="button"
            onClick={form.handleSubmit(handleSubmit)}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Creating…
              </>
            ) : (
              "Create invite"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
