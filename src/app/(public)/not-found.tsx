import { ActionLink } from "@/components/ui/ActionLink";

export default function PublicNotFound() {
  return (
    <section className="not-found-page">
      <p className="eyebrow">A wrong turn</p>
      <h1>This page is not here.</h1>
      <p>
        The link may have changed, or the page may no longer be available.
      </p>
      <ActionLink href="/">Return to the home page</ActionLink>
    </section>
  );
}
