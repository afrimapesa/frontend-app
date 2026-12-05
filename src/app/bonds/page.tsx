import { ComingSoon } from "@/components/coming-soon";

export const metadata = { title: "Government bonds | AFRIMAPESA" };

export default function BondsPage() {
  return (
    <ComingSoon
      title="What African governments pay to borrow"
      when="Arriving December 2026"
    >
      Treasury bill and bond yields from the latest auctions, yield curves,
      Eurobonds and credit ratings for six countries, with inflation-adjusted
      real yields.
    </ComingSoon>
  );
}
