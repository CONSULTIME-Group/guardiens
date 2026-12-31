-- Lot PHOTO12 (31/12/2026) : l'admin lit les notes des photos, pour dire quelle couverture sera refusée.
-- Rejouable. Lecture seule, aucune donnée modifiée. Marqueur : photo12_notes_admin.
-- Retour arrière : DROP POLICY "photo12_notes_admin" ON public.owner_gallery_insights.
DROP POLICY IF EXISTS "photo12_notes_admin" ON public.owner_gallery_insights;
CREATE POLICY "photo12_notes_admin" ON public.owner_gallery_insights
FOR SELECT TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));
