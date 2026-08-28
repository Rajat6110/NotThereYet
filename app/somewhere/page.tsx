import type { Metadata } from "next";
import { SomewhereBox } from "@/components/somewhere/SomewhereBox";
import { Reveal } from "@/components/ui/Reveal";
import { NaturePage } from "@/components/ui/NaturePage";
import { NATURE } from "@/lib/demo-images";

export const metadata: Metadata = { title: "Somewhere" };

export default function SomewherePage() {
  return (
    <NaturePage src={NATURE.blackSand} alt="A black sand coastline under wide light">
      <section className="mx-auto flex max-w-page flex-col items-center px-4 pt-24 pb-32 text-center sm:px-6">
        <Reveal>
          <p className="eyebrow text-forest-mist">SOMEWHERE</p>
          <h1 className="display mt-4 max-w-2xl text-display text-paper">
            Open the box. See what you find.
          </h1>
          <p className="mx-auto mt-6 max-w-measure text-paper/75">
            One trip, one photograph, one postcard, one place still waiting — pulled at random
            from everything kept here. Like opening an old box.
          </p>
        </Reveal>
        <Reveal delay={160} className="mt-12 w-full max-w-3xl">
          <SomewhereBox />
        </Reveal>
      </section>
    </NaturePage>
  );
}