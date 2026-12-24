import { getContent } from "@/lib/content";

export default function HomePage() {
  const { hero } = getContent("home");
  return (
    <section className="container-site section-gap">
      <h1 className="type-display-xl">
        {hero.headline_first} {hero.headline_second}
      </h1>
    </section>
  );
}
