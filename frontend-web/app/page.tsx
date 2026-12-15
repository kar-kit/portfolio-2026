import { PcPage, partMetadata } from "./_pc/PcPage";

export const metadata = partMetadata(null);

// GitHub data is re-fetched at most hourly.
export const revalidate = 3600;

export default function Home() {
  return <PcPage part={null} />;
}
