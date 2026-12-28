import { ReactNode } from "react";
import PageBreadcrumb from "@/components/seo/PageBreadcrumb";
import { useLocation } from "@/lib/router-compat";
import { isCheckPath, isContentPath, isEmailPath, isToolPath } from "@/lib/admin/toolsCatalog";

interface AdminPageHeaderProps {
  title: string;
  description?: string;
  breadcrumb?: { label: string; to?: string }[];
  actions?: ReactNode;
}

/**
 * Unified header for every admin page.
 * Provides a consistent breadcrumb + h1 + optional action area.
 */
export const AdminPageHeader = ({ title, description, breadcrumb, actions }: AdminPageHeaderProps) => {
  const { pathname } = useLocation();
  // Lot OUT1 : depuis un outil, « Outils » ramène à la liste. Le fil attend href : « to » restait un texte sans lien.
  const items = [
    { label: "Admin", to: "/admin" },
    ...(isToolPath(pathname) ? [{ label: "Outils", to: "/admin/outils" }] : []),
    ...(isCheckPath(pathname) ? [{ label: "Contrôles des membres", to: "/admin/controles" }] : []),
    ...(isEmailPath(pathname) ? [{ label: "Emails", to: "/admin/emails" }] : []),
    ...(isContentPath(pathname) ? [{ label: "Contenus", to: "/admin/contenus" }] : []),
    ...(breadcrumb ?? []),
    { label: title },
  ].map(({ label, to }: { label: string; to?: string }) => ({ label, href: to }));
  return (
    <div className="space-y-3 mb-6">
      <PageBreadcrumb items={items} />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-muted-foreground max-w-2xl">{description}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
};

export default AdminPageHeader;
