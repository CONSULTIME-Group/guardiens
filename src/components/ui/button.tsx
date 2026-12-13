import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { nodeText, pinceauShape } from "@/lib/lookPreview";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 font-body",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 rounded-pill",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-pill",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-pill",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/90 rounded-pill",
        ghost: "hover:bg-accent hover:text-accent-foreground rounded-lg",
        link: "text-primary underline-offset-4 hover:underline",
        hero: "bg-primary text-primary-foreground hover:bg-primary/90 rounded-pill shadow-lg hover:shadow-xl hover:-translate-y-0.5 text-base",
        heroOutline: "border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded-pill text-base",
      },
      size: {
        default: "h-10 px-6 py-2",
        sm: "h-9 px-4",
        lg: "h-12 px-8",
        xl: "h-14 px-10 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

/**
 * Lot LIS1 : le bouton porte son rôle pour l'allure « pinceau » (inerte tant que
 * html n'a pas data-look="pinceau") : action principale (variante pleine, taille
 * normale ou grande) en coup de pinceau, trait court ou long selon le libellé ;
 * secondaire grand (contour ou secondaire, lg et xl) en lavis de sauge. Les petits
 * boutons et les icônes gardent leur forme. Un data-look-btn passé à la main l'emporte.
 */
function lookRole(variant: ButtonProps["variant"], size: ButtonProps["size"]): "pinceau" | "lavis" | undefined {
  const small = size === "sm" || size === "icon";
  if (!variant || variant === "default" || variant === "hero") return small ? undefined : "pinceau";
  if ((variant === "outline" || variant === "secondary") && (size === "lg" || size === "xl")) return "lavis";
  return undefined;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    const role = lookRole(variant, size);
    const look =
      role && !(props as Record<string, unknown>)["data-look-btn"]
        ? role === "pinceau"
          ? { "data-look-btn": "pinceau", "data-pinceau": pinceauShape(nodeText(props.children)) }
          : { "data-look-btn": "lavis" }
        : {};
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...look} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
