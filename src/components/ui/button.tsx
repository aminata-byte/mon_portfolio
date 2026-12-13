import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/lib/utils/cx";

export type ButtonVariant = "primary" | "accent" | "outline" | "outline-dark";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 px-6 text-sm font-medium tracking-wide " +
  "transition-colors duration-200 ease-editorial disabled:pointer-events-none disabled:opacity-50";

/**
 * primary : navy plein, sur fond clair.
 * accent : doré plein, sur fond navy (un seul CTA principal par écran).
 * outline : contour ink, sur fond clair.
 * outline-dark : contour doré, sur fond navy.
 */
const variants: Record<ButtonVariant, string> = {
  primary: "bg-navy text-ivory hover:bg-ink",
  accent: "bg-gold text-navy hover:bg-ivory",
  outline: "border border-ink text-ink hover:bg-ink hover:text-ivory",
  "outline-dark": "border border-gold text-ivory hover:bg-gold hover:text-navy",
};

export function buttonClasses(variant: ButtonVariant = "primary", className?: string): string {
  return cx(base, variants[variant], className);
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({ variant = "primary", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, className)} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant };

export function ButtonLink({ variant = "primary", className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClasses(variant, className)} {...props} />;
}
