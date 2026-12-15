import { PcPage, partMetadata } from "@/app/_pc/PcPage";

export const metadata = partMetadata("ssd");

// GitHub data is re-fetched at most hourly.
export const revalidate = 3600;

export default function Page() {
  return <PcPage part="ssd" />;
}
