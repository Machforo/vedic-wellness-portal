import Layout from "@/components/Layout";
import PageHeader from "@/components/PageHeader";
import EnquiryCTA from "@/components/EnquiryCTA";

/** The body comes from the admin's Hospital screens, through PageExtras in Layout. */
export default function HospitalPage() {
  return (
    <Layout>
      <PageHeader title="Our Hospital" subtitle="Ayurvedic teaching hospital, OPD departments and Panchkarma care" breadcrumbs={[{ label: "Hospital" }]} />
      <EnquiryCTA />
    </Layout>
  );
}
