import { PackGuideTable } from "@/components/product/sections";
import { getStorefront } from "@/lib/catalog/storefront";

/** Our packs with live prices and price per sponge, for guides that talk about price. */
export async function LivePackTable() {
  const { packs } = await getStorefront();
  if (!packs.length) return null;
  return (
    <div className="my-5">
      <PackGuideTable packs={packs} />
    </div>
  );
}
