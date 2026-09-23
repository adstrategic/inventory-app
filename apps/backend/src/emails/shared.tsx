import {
  Img,
  Link,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

export const brand = {
  green: "#0e5829",
  greenSoft: "#2c854d",
  orange: "#f97316",
  muted: "#6b7280",
  foreground: "#111827",
  border: "#e5e7eb",
  bg: "#f9fafb",
} as const;

export const SITE_URL = "https://www.cimaproduceinc.com/";
export const CONTACT_EMAIL = "sales@cimaproduceinc.com";
export const CONTACT_PHONE = "+1 786 641 3347";
export const CONTACT_ADDRESS = "7850 Nw 25 St Suit 102, Doral FL 33122";

/** Inline CID used when sending via Resend (see lead-generation-email.service). */
export const LOGO_CONTENT_ID = "logo-cima";
export const LOGO_CID_SRC = `cid:${LOGO_CONTENT_ID}`;

export function EmailHeader({
  logoSrc = LOGO_CID_SRC,
}: {
  logoSrc?: string;
}) {
  return (
    <Section style={{ marginBottom: "24px" }}>
      <Img
        src={logoSrc}
        alt="CIMA Produce Inc."
        width={140}
        height={105}
        style={{
          display: "block",
          width: "140px",
          height: "auto",
          maxWidth: "140px",
        }}
      />
    </Section>
  );
}

export function EmailFooter() {
  return (
    <Section style={{ marginTop: "32px", borderTop: `1px solid ${brand.border}`, paddingTop: "20px" }}>
      <Text style={{ margin: 0, fontSize: "14px", color: brand.muted, lineHeight: "1.5" }}>
        Best regards,
        <br />
        <strong style={{ color: brand.foreground }}>The CIMA team</strong>
      </Text>
      <Text style={{ margin: "16px 0 0", fontSize: "12px", color: brand.muted, lineHeight: "1.6" }}>
        CIMA Produce Inc.
        <br />
        {CONTACT_ADDRESS}
        <br />
        <Link href={`mailto:${CONTACT_EMAIL}`} style={{ color: brand.greenSoft }}>
          {CONTACT_EMAIL}
        </Link>
        {" · "}
        <Link href={`tel:${CONTACT_PHONE.replace(/\s/g, "")}`} style={{ color: brand.greenSoft }}>
          {CONTACT_PHONE}
        </Link>
        <br />
        <Link href={SITE_URL} style={{ color: brand.greenSoft }}>
          cimaproduceinc.com
        </Link>
      </Text>
    </Section>
  );
}

export function CtaButton({ href, label }: { href: string; label: string }) {
  return (
    <Section style={{ marginTop: "24px" }}>
      <Link
        href={href}
        style={{
          display: "inline-block",
          backgroundColor: brand.greenSoft,
          color: "#ffffff",
          padding: "12px 20px",
          borderRadius: "6px",
          textDecoration: "none",
          fontSize: "14px",
          fontWeight: 600,
        }}
      >
        {label}
      </Link>
    </Section>
  );
}
