import Link from "next/link";
import type {
  ComponentProps,
  MouseEventHandler,
  ReactNode,
} from "react";

type ActionLinkProps = {
  children: ReactNode;
  href: ComponentProps<typeof Link>["href"];
  variant?: "primary" | "outline" | "text";
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

export function ActionLink({
  children,
  href,
  onClick,
  variant = "primary",
}: ActionLinkProps) {
  return (
    <Link
      className={`action-link action-link-${variant}`}
      href={href}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
