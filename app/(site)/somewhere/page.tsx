import type { Metadata } from "next";
import { SomewhereBox } from "@/components/somewhere/SomewhereBox";

export const metadata: Metadata = { title: "Somewhere" };

export default function SomewherePage() {
  return (
    <section className="mx-auto flex max-w-wide flex-col items-center px-5 pb-28 pt-32 text-center sm:px-8 md:pt-40">
      <h1 className="display max-w-3xl animate-rise text-[clamp(2.75rem,7vw,5.5rem)]">Open the box.</h1>
      <p className="mt-5 max-w-xl animate-rise font-serif text-[1.375rem] text-snow/75 [animation-delay:120ms]">
        One journey, photograph, postcard or place still waiting, pulled at random from everything kept here.
      </p>
      <div className="mt-16 w-full">
        <SomewhereBox />
      </div>
    </section>
  );
}
