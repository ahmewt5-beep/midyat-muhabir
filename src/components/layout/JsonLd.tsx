import React from "react";

interface JsonLdProps {
  type:
    | "WebSite"
    | "Organization"
    | "LocalBusiness"
    | "NewsArticle"
    | "NewsMediaOrganization"
    | "BreadcrumbList";
  data: Record<string, unknown>;
}

export default function JsonLd({ type, data }: JsonLdProps) {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": type,
    ...data,
  };

  // XSS / </script> break-out koruması: '<' karakterini \u003c olarak kaçır
  const safeJson = JSON.stringify(schema).replace(/</g, "\\u003c");

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson }} />;
}
