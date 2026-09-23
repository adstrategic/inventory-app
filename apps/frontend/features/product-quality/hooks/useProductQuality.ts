"use client";

import { useCallback, useState } from "react";
import {
  compressImageToDataUrl,
  defaultProductQualityForm,
  type ProductQualityForm,
  type ProductQualityRecipient,
  type YesNo,
} from "../types";

export function useProductQuality() {
  const [form, setForm] = useState<ProductQualityForm>(defaultProductQualityForm);
  const [photos, setPhotos] = useState<string[]>([]);
  const [recipients, setRecipients] = useState<ProductQualityRecipient[]>([]);
  const [newEmail, setNewEmail] = useState("");
  const [isAddingPhotos, setIsAddingPhotos] = useState(false);

  const updateField = useCallback(
    <K extends keyof ProductQualityForm>(key: K, value: ProductQualityForm[K]) => {
      setForm((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  const setYesNo = useCallback(
    (
      key: "buyerContacted" | "returnMade" | "repackAuthorized",
      value: YesNo,
    ) => {
      updateField(key, value);
    },
    [updateField],
  );

  const addPhotos = useCallback(async (files: FileList | File[]) => {
    const selected = Array.from(files);
    if (selected.length === 0) return;

    setIsAddingPhotos(true);
    try {
      const compressed = await Promise.all(
        selected.map((file) => compressImageToDataUrl(file)),
      );
      setPhotos((current) => [...current, ...compressed]);
    } finally {
      setIsAddingPhotos(false);
    }
  }, []);

  const removePhoto = useCallback((index: number) => {
    setPhotos((current) => current.filter((_, i) => i !== index));
  }, []);

  const addRecipient = useCallback(() => {
    const email = newEmail.trim().toLowerCase();
    if (!email || !email.includes("@")) return false;
    if (recipients.some((r) => r.email === email)) {
      setNewEmail("");
      return false;
    }
    setRecipients((current) => [...current, { id: Date.now(), email }]);
    setNewEmail("");
    return true;
  }, [newEmail, recipients]);

  const removeRecipient = useCallback((id: number) => {
    setRecipients((current) => current.filter((r) => r.id !== id));
  }, []);

  return {
    form,
    photos,
    recipients,
    newEmail,
    isAddingPhotos,
    updateField,
    setYesNo,
    addPhotos,
    removePhoto,
    setNewEmail,
    addRecipient,
    removeRecipient,
  };
}
