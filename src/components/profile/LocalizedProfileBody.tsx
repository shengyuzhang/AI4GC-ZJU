"use client";

import type { ReactNode } from "react";
import { useLang } from "@/lib/i18n/language-context";

type LocalizedProfileBodyProps = {
  enContent: ReactNode;
  zhContent?: ReactNode;
};

export default function LocalizedProfileBody({
  enContent,
  zhContent,
}: LocalizedProfileBodyProps) {
  const { lang } = useLang();

  if (lang === "zh" && zhContent) {
    return <>{zhContent}</>;
  }

  return <>{enContent}</>;
}
