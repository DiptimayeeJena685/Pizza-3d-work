import { redirect } from "next/navigation";

export default async function InvoiceAliasPage({ params }) {
  const { id } = await params;
  redirect(`/bill?id=${encodeURIComponent(id)}`);
}
