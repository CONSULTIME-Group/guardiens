import { Navigate } from "@/lib/router-compat";

/**
 * Lot REG2 (30/12/2026) : tous les emails se règlent dans Paramètres, Emails
 * et alertes. Cette adresse figure dans les emails déjà envoyés : elle y mène.
 */
const EmailPreferences = () => <Navigate to="/settings?section=notifications" replace />;

export default EmailPreferences;
