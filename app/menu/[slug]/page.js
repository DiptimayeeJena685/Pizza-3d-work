import { redirect } from "next/navigation";

export default async function MenuDetailAliasPage({ params }) {
  const { slug } = await params;
  redirect(`/?preset=${encodeURIComponent(slug)}`);
}
