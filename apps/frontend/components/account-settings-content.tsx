"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PenLine } from "lucide-react";
import type React from "react";

export function AccountSettingsContent() {
  const [formData, setFormData] = useState({
    companyName: "CIMA",
    legalName: "Same as company name",
    taxId: "99-1111110",
    vat: "-",
    taxForm: "Sole proprietor",
    industry: "Education and training",
    email: "••••••••••••@gmail.com",
    contactEmail: "••••••••••••@gmail.com",
    phone: "-",
    website: "-",
    address: "-",
    contactAddress: "Same as company address",
    billingAddress: "Same as company address",
  });

  const [editing, setEditing] = useState({
    company: false,
    type: false,
    contact: false,
    address: false,
  });

  return (
    <div className="flex flex-col divide-y">
      <Section
        title="Company Name"
        onEdit={() => setEditing({ ...editing, company: !editing.company })}
        isEditing={editing.company}
      >
        <EditableRow
          label="Company name"
          value={formData.companyName}
          onChange={(val) => setFormData({ ...formData, companyName: val })}
          editable={editing.company}
        />
        <EditableRow
          label="Legal name"
          value={formData.legalName}
          onChange={(val) => setFormData({ ...formData, legalName: val })}
          editable={editing.company}
        />
        <EditableRow
          label="Tax ID number"
          value={formData.taxId}
          onChange={(val) => setFormData({ ...formData, taxId: val })}
          editable={editing.company}
        />
        <EditableRow
          label="VAT number"
          value={formData.vat}
          onChange={(val) => setFormData({ ...formData, vat: val })}
          editable={editing.company}
        />
      </Section>

      <Section
        title="Company Type"
        onEdit={() => setEditing({ ...editing, type: !editing.type })}
        isEditing={editing.type}
      >
        <EditableRow
          label="Tax form"
          value={formData.taxForm}
          onChange={(val) => setFormData({ ...formData, taxForm: val })}
          editable={editing.type}
        />
        <EditableRow
          label="Industry"
          value={formData.industry}
          onChange={(val) => setFormData({ ...formData, industry: val })}
          editable={editing.type}
        />
      </Section>

      <Section
        title="Contact Information"
        onEdit={() => setEditing({ ...editing, contact: !editing.contact })}
        isEditing={editing.contact}
      >
        <EditableRow
          label="Company email"
          value={formData.email}
          onChange={(val) => setFormData({ ...formData, email: val })}
          editable={editing.contact}
        />
        <EditableRow
          label="Customer contact email"
          value={formData.contactEmail}
          onChange={(val) => setFormData({ ...formData, contactEmail: val })}
          editable={editing.contact}
        />
        <EditableRow
          label="Company phone"
          value={formData.phone}
          onChange={(val) => setFormData({ ...formData, phone: val })}
          editable={editing.contact}
        />
        <EditableRow
          label="Website"
          value={formData.website}
          onChange={(val) => setFormData({ ...formData, website: val })}
          editable={editing.contact}
        />
      </Section>

      <Section
        title="Address"
        onEdit={() => setEditing({ ...editing, address: !editing.address })}
        isEditing={editing.address}
      >
        <EditableRow
          label="Company address"
          value={formData.address}
          onChange={(val) => setFormData({ ...formData, address: val })}
          editable={editing.address}
        />
        <EditableRow
          label="Customer contact address"
          value={formData.contactAddress}
          onChange={(val) => setFormData({ ...formData, contactAddress: val })}
          editable={editing.address}
        />
        <EditableRow
          label="Billing address"
          value={formData.billingAddress}
          onChange={(val) => setFormData({ ...formData, billingAddress: val })}
          editable={editing.address}
        />
      </Section>

      {/* Hidden input to expose JSON data to the page */}
      <input
        type="hidden"
        id="account-settings-data"
        value={JSON.stringify(formData)}
        readOnly
      />
    </div>
  );
}

function Section({
  title,
  children,
  onEdit,
  isEditing,
}: {
  title: string;
  children: React.ReactNode;
  onEdit: () => void;
  isEditing: boolean;
}) {
  return (
    <div className="relative border-b py-6 px-8">
      <div className="mb-4 text-lg font-medium text-gray-700">{title}</div>
      <div className="grid grid-cols-[200px_1fr] gap-y-4">{children}</div>
      <Button
        variant="ghost"
        size="icon"
        onClick={onEdit}
        className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
      >
        <PenLine className="h-5 w-5" />
      </Button>
      {isEditing && (
        <div className="text-sm text-green-600 absolute bottom-2 right-4">
          Editing...
        </div>
      )}
    </div>
  );
}

function EditableRow({
  label,
  value,
  onChange,
  editable,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  editable: boolean;
}) {
  return (
    <>
      <div className="text-sm text-gray-600">{label}</div>
      <div className="text-sm">
        {editable ? (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full border rounded px-2 py-1 text-sm"
          />
        ) : (
          value
        )}
      </div>
    </>
  );
}
