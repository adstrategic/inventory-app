import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Row,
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

export type PriceListItem = {
  name: string;
  price: string;
  quantity?: number | null;
};

export type PriceListEmailProps = {
  dateLabel: string;
  items: PriceListItem[];
};

export function PriceListEmail({ dateLabel, items }: PriceListEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>
        CIMA Produce — price update for {dateLabel}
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
            Today&apos;s wholesale price update
          </Heading>

          <Text style={{ color: brand.muted, fontSize: "14px", lineHeight: "1.6", margin: "0 0 12px" }}>
            Hello,
          </Text>

          <Text style={{ color: brand.muted, fontSize: "14px", lineHeight: "1.6", margin: "0 0 12px" }}>
            Here are today&apos;s reference prices for our available produce ({dateLabel}). Prices are
            for wholesale and may vary by volume, size, and destination — contact us for a firm quote.
          </Text>

          <Text style={{ color: brand.muted, fontSize: "14px", lineHeight: "1.6", margin: "0 0 12px" }}>
            Fob Doral, Fl
          </Text>

          <Section
            style={{
              borderTop: `1px solid ${brand.border}`,
              borderBottom: `1px solid ${brand.border}`,
              margin: "20px 0",
            }}
          >
            {items.length === 0 ? (
              <Text
                style={{
                  color: brand.muted,
                  fontSize: "13px",
                  margin: "16px 0",
                }}
              >
                No products listed for this update.
              </Text>
            ) : (
              items.map((item, index) => (
                <Row
                  key={`${item.name}-${index}`}
                  style={{
                    borderBottom:
                      index < items.length - 1
                        ? `1px solid ${brand.border}`
                        : "none",
                  }}
                >
                  <Column style={{ padding: "12px 0", verticalAlign: "middle" }}>
                    <Text
                      style={{
                        color: brand.foreground,
                        fontSize: "14px",
                        margin: 0,
                      }}
                    >
                      {item.name}
                    </Text>
                    {item.quantity != null && item.quantity > 0 ? (
                      <Text
                        style={{
                          color: brand.muted,
                          fontSize: "12px",
                          margin: "2px 0 0",
                        }}
                      >
                        {item.quantity} boxes/pallets
                      </Text>
                    ) : null}
                  </Column>
                  <Column
                    align="right"
                    style={{ padding: "12px 0", verticalAlign: "middle", width: "120px" }}
                  >
                    <Text
                      style={{
                        color: brand.greenSoft,
                        fontSize: "13px",
                        fontWeight: 700,
                        margin: 0,
                      }}
                    >
                      {item.price}
                    </Text>
                  </Column>
                </Row>
              ))
            )}
          </Section>

          <Text style={{ color: brand.muted, fontSize: "14px", lineHeight: "1.6", margin: "0 0 4px" }}>
            Ready to order or need a custom quote? We are available — reply to this email or call us.
          </Text>

          <CtaButton href={SITE_URL} label="View full catalog" />

          <EmailFooter />
        </Container>
      </Body>
    </Html>
  );
}

export default PriceListEmail;
