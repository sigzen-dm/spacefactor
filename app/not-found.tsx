import Link from "next/link";
import { PageHead, Pages } from "@/components/mk/Parts";

// Unknown URLs return a real HTTP 404 (brief 8.2).
export default function NotFound() {
  return (
    <Pages>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "Page not found", href: "/404" }]} h1="Page not found" lead="The page you are looking for does not exist or has moved." />
      <section className="sec">
        <div className="wrap" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link className="btn btn-k" href="/projects">Browse projects</Link>
          <Link className="btn btn-l" href="/">Go to the home page</Link>
        </div>
      </section>
    </Pages>
  );
}
