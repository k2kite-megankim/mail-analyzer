"use client";

import { useEffect, useState } from "react";
import type { SajuInput } from "@/types/saju";

const STORAGE_KEY = "funny-saju:self";

export type SavedInput = {
  birthDate: string;
  birthTimePeriod: string;
  birthTimeHour: string;
  name: string;
};

function toFormData(saved: SavedInput): FormData {
  const fd = new FormData();
  fd.set("birthDate", saved.birthDate);
  fd.set("birthTimePeriod", saved.birthTimePeriod);
  fd.set("birthTimeHour", saved.birthTimeHour);
  fd.set("name", saved.name);
  return fd;
}

function fromSajuInput(input: SajuInput, formData: FormData): SavedInput {
  return {
    birthDate: input.birthDate,
    birthTimePeriod: String(formData.get("birthTimePeriod") ?? ""),
    birthTimeHour: String(formData.get("birthTimeHour") ?? ""),
    name: input.name,
  };
}

export function useSavedInput() {
  const [savedInput, setSavedInput] = useState<SavedInput | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSavedInput(JSON.parse(raw) as SavedInput);
    } catch {
      // localStorage blocked → silently fall through to form
    }
    setHydrated(true);
  }, []);

  function saveInput(input: SajuInput, formData: FormData) {
    try {
      const saved = fromSajuInput(input, formData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      setSavedInput(saved);
    } catch {
      // localStorage blocked → ignore
    }
  }

  function clearInput() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setSavedInput(null);
  }

  return {
    savedInput,
    hydrated,
    savedFormData: savedInput ? toFormData(savedInput) : null,
    saveInput,
    clearInput,
  };
}
