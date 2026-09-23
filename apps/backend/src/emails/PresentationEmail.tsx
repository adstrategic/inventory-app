import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";
import {
  brand,
  CtaButton,
  EmailFooter,
  EmailHeader,
  SITE_URL,
} from "./shared.js";

export function PresentationEmail() {
  return (
    <Html>
      <Head />
      <Preview>
        CIMA Produce Inc. — wholesale Tahiti Lime and fresh produce across North
        America
      </Preview>
      <Body
        style={{
          backgroundColor: brand.bg,
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
          margin: 0,
          padding: "24px 12px",
        }}
      >
        <Container
          style={{
            backgroundColor: "#ffffff",
            border: `1px solid ${brand.border}`,
            borderRadius: "8px",
            margin: "0 auto",
            maxWidth: "560px",
            padding: "32px 28px",
          }}
        >
          <EmailHeader />

          <Heading
            as="h1"
            style={{
              color: brand.foreground,
              fontSize: "24px",
              fontWeight: 500,
              lineHeight: "1.3",
              margin: "0 0 16px",
            }}
          >
            Wholesale Tahiti Lime & fresh produce — available for your warehouse
          </Heading>

          <Text style={{ color: brand.muted, fontSize: "14px", lineHeight: "1.6", margin: "0 0 12px" }}>
            Hello,
          </Text>

          <Text style={{ color: brand.muted, fontSize: "14px", lineHeight: "1.6", margin: "0 0 12px" }}>
            We are <strong style={{ color: brand.foreground }}>CIMA Produce Inc.</strong>, a leading
            wholesale supplier of Tahiti Lime and fresh produce. With more than 8 years of experience
            in the North American market, we deliver certified quality from the field to your
            warehouse.
          </Text>

          <Text style={{ color: brand.muted, fontSize: "14px", lineHeight: "1.6", margin: "0 0 12px" }}>
            Our portfolio includes year-round Tahiti Lime and Plantains, plus seasonal Tangerines,
            Oranges, Onions, and Carrots — so we can support your needs throughout the year. We ship
            full containers or by pallet, with all sizes available.
          </Text>

          <Section style={{ margin: "20px 0" }}>
            <Text
              style={{
                color: brand.foreground,
                fontSize: "13px",
                fontWeight: 700,
                margin: "0 0 8px",
              }}
            >
              Why partner with CIMA
            </Text>
            <Text style={{ color: brand.muted, fontSize: "14px", lineHeight: "1.7", margin: 0 }}>
              • Certified producers (USDA, GlobalGAP, PGFS, SMETA)
              <br />
              • Bridge between Latin American growers and North American wholesalers
              <br />
              • Serving the United States and Canada from Doral, Florida
              <br />• Competitive wholesale pricing with reliable, efficient logistics
            </Text>
          </Section>

          <Text style={{ color: brand.muted, fontSize: "14px", lineHeight: "1.6", margin: "0 0 12px" }}>
            We are available and ready to quote your next order. Reach out anytime — we would be glad
            to introduce our products and supply options for your business.
          </Text>

          <CtaButton href={SITE_URL} label="Learn more about us" />

          <EmailFooter />
        </Container>
      </Body>
    </Html>
  );
}

export default PresentationEmail;
