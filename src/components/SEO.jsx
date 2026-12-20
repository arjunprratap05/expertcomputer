import React from "react";
import { Helmet } from "react-helmet-async";

const DEFAULT_SITE = {
    name: "Expert Computer Academy",
    domain: "https://expertcomputeracademy.in",
    defaultImage: "https://expertcomputeracademy.in/og-banner.jpg",
    email: "admissions@expertcomputeracademy.in"
};

export default function SEO({
    title = "Expert Computer Academy Patna | IT & Software Training Since 1987",
    description = "ISO 9001:2015 & MSME certified computer institute in Boring Road, Patna offering ADCA, Python, Java, Full Stack Web Development, Tally Prime & Generative AI.",
    keywords = "Expert Computer Academy Patna, best computer institute in Boring Road Patna, ADCA course Patna, Python training Patna, Tally Prime course Patna",
    url = DEFAULT_SITE.domain,
    image = DEFAULT_SITE.defaultImage,
    type = "website",
    schema = null
}) {
    const baseOrganizationSchema = {
        "@context": "https://schema.org",
        "@type": "EducationalOrganization",
        "@id": `${DEFAULT_SITE.domain}/#organization`,
        name: DEFAULT_SITE.name,
        url: DEFAULT_SITE.domain,
        foundingDate: "1987",
        email: DEFAULT_SITE.email,
        address: {
            "@type": "PostalAddress",
            streetAddress: "Boring Road Crossing",
            addressLocality: "Patna",
            addressRegion: "Bihar",
            postalCode: "800001",
            addressCountry: "IN"
        }
    };

    const schemaList = schema
        ? Array.isArray(schema)
            ? [baseOrganizationSchema, ...schema]
            : [baseOrganizationSchema, schema]
        : [baseOrganizationSchema];

    return (
        <Helmet>
            <title>{title}</title>
            <meta name="description" content={description} />
            {keywords && <meta name="keywords" content={keywords} />}
            <meta name="robots" content="index, follow, max-image-preview:large" />
            <link rel="canonical" href={url} />

            {/* Open Graph */}
            <meta property="og:site_name" content={DEFAULT_SITE.name} />
            <meta property="og:type" content={type} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:url" content={url} />
            <meta property="og:image" content={image} />

            {/* Twitter Card */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={image} />

            {/* JSON-LD Structured Data */}
            {schemaList.map((item, idx) => (
                <script key={idx} type="application/ld+json">
                    {JSON.stringify(item)}
                </script>
            ))}
        </Helmet>
    );
}