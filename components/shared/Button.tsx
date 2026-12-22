import type { ReactNode, Ref } from "react";
import Link from "next/link";

/**
 * The site's button. The look is CSS (.btn and its variants); this is the one place that decides
 * which element carries it, which class string goes on it, and where target and rel come from.
 *
 * The class strings are the contract: the eight variants below are exactly the strings the pages
 * used to write by hand, so the rendered markup does not change. Anything that needs a class the
 * list does not have is not a button, and keeps its own element.
 */
export type ButtonVariant =
  | "primary" /* btn */
  | "secondary" /* btn s */
  | "secondarySmall" /* btn s sm */
  | "small" /* btn sm */
  | "smallSecondary" /* btn sm s */
  | "tertiarySmall" /* btn t sm */
  | "smallTertiary" /* btn sm t */
  | "sectionPrimary"; /* btn section-primary */

const CLASSES: Record<ButtonVariant, string> = {
  primary: "btn",
  secondary: "btn s",
  secondarySmall: "btn s sm",
  small: "btn sm",
  smallSecondary: "btn sm s",
  tertiarySmall: "btn t sm",
  smallTertiary: "btn sm t",
  sectionPrimary: "btn section-primary",
};

/** Attributes every shape shares. */
type Common = {
  variant: ButtonVariant;
  children: ReactNode;
  /** Extra classes after the button's own, for the rare layout hook. */
  className?: string;
  /** For a link whose text does not say where it goes. */
  ariaLabel?: string;
  /** Marks the link for the page it is already on. */
  ariaCurrent?: "page";
  /** Anonymous analytics label (data-track); see components/shared/Analytics.tsx. */
  dataTrack?: string;
};

type LinkShape = Common & {
  /** A link. `external` opens it in its own tab, with the rel that goes with that. */
  href: string;
  external?: boolean;
  /** Render with next/link, for a route inside this site. */
  nextLink?: boolean;
  as?: never;
  type?: never;
  onClick?: never;
  disabled?: never;
  buttonRef?: never;
  ariaHaspopup?: never;
};

type ButtonShape = Common & {
  as?: "button";
  href?: never;
  external?: never;
  nextLink?: never;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
  ariaHaspopup?: "dialog";
};

/** A styled, non-interactive span. It carries the button look without being a control. */
type SpanShape = Common & {
  as: "span";
  href?: never;
  external?: never;
  nextLink?: never;
  type?: never;
  onClick?: never;
  disabled?: never;
  buttonRef?: never;
  ariaHaspopup?: never;
};

export default function Button(props: LinkShape | ButtonShape | SpanShape) {
  const classes = props.className ? `${CLASSES[props.variant]} ${props.className}` : CLASSES[props.variant];

  if ("href" in props && props.href !== undefined) {
    // One rule for the new tab and the rel that has to come with it, so no page writes them.
    const tab = props.external ? { target: "_blank", rel: "noopener noreferrer" } : {};
    // Only the attributes that are set go on the element. An undefined one would still be written
    // into the serialized props of a server component, which is a byte the page does not need.
    const aria = {
      ...(props.ariaCurrent ? { "aria-current": props.ariaCurrent } : {}),
      ...(props.ariaLabel ? { "aria-label": props.ariaLabel } : {}),
      ...(props.dataTrack ? { "data-track": props.dataTrack } : {}),
    };
    if (props.nextLink) {
      return (
        <Link className={classes} href={props.href} {...tab} {...aria}>
          {props.children}
        </Link>
      );
    }
    return (
      <a className={classes} href={props.href} {...tab} {...aria}>
        {props.children}
      </a>
    );
  }

  if (props.as === "span") {
    return <span className={classes}>{props.children}</span>;
  }

  const behaviour = {
    ...(props.disabled !== undefined ? { disabled: props.disabled } : {}),
    ...(props.onClick ? { onClick: props.onClick } : {}),
    ...(props.buttonRef ? { ref: props.buttonRef } : {}),
    ...(props.ariaHaspopup ? { "aria-haspopup": props.ariaHaspopup } : {}),
    ...(props.dataTrack ? { "data-track": props.dataTrack } : {}),
  };
  return (
    <button className={classes} type={props.type ?? "button"} {...behaviour}>
      {props.children}
    </button>
  );
}
