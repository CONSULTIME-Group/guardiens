import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Sparkles, Loader2, ImagePlus, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ARTICLE_CATEGORIES, META_DESCRIPTION_MAX, nextPublishedState, type ArticleSaveAction } from "@/lib/admin/articleCategories";
import { useTranslation } from "@/i18n/react";
import { slugify } from "@/lib/normalize";
import { compressArticleCoverFile } from "@/lib/compressImage";
import { trackEvent } from "@/lib/analytics";
import { uploadFailureMetadata, type UploadFailureStage } from "@/lib/uploadFailure";
import { findUnknownPlaceholders, KNOWN_PLACEHOLDERS } from "@/lib/contentPlaceholders";
import { ARTICLE_LINKS_MIN, articleLinkProblem, cleanArticleLinks, readArticleLinks, type ArticleLink } from "@/lib/admin/articleLinks";

// Les notes internes (admin_notes) se lisent par le serveur seulement (lot ART6).
const EDITOR_ARTICLE_COLUMNS =
  "title, slug, category, cover_image_url, excerpt, content, author_name, related_breed, related_city, meta_title, meta_description, hero_image_alt, internal_links, published, published_at";

const ArticleEditor = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const isNew = id === "new";

  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiOpen, setAiOpen] = useState(false);

  const [form, setForm] = useState({
    title: "",
    slug: "",
    category: "conseil_gardien",
    cover_image_url: "",
    excerpt: "",
    content: "",
    author_name: "L'équipe Guardiens",
    related_breed: "",
    related_city: "",
    meta_title: "",
    meta_description: "",
    hero_image_alt: "",
    internal_links: [] as ArticleLink[],
    published: false,
    published_at: null as string | null,
  });

  useEffect(() => {
    if (!isNew && id) {
      supabase.from("articles").select(EDITOR_ARTICLE_COLUMNS).eq("id", id).single().then(({ data }) => {
        if (data) setForm({
          title: data.title || "",
          slug: data.slug || "",
          category: data.category || "conseil_gardien",
          cover_image_url: data.cover_image_url || "",
          excerpt: data.excerpt || "",
          content: data.content || "",
          author_name: data.author_name || "L'équipe Guardiens",
          related_breed: (data as any).related_breed || "",
          related_city: (data as any).related_city || "",
          meta_title: (data as any).meta_title || "",
          meta_description: (data as any).meta_description || "",
          hero_image_alt: (data as any).hero_image_alt || "",
          internal_links: readArticleLinks((data as any).internal_links),
          published: data.published || false,
          published_at: data.published_at,
        });
      });
    }
  }, [id, isNew]);

  // Garde-fou placeholders : clés inconnues détectées à la saisie.
  const unknownPlaceholderKeys = useMemo(
    () => findUnknownPlaceholders(form.content),
    [form.content]
  );

  const updateField = (field: string, value: any) => {
    setForm(prev => {
      const updated = { ...prev, [field]: value };
      if (field === "title" && (isNew || prev.slug === slugify(prev.title))) {
        updated.slug = slugify(value);
      }
      return updated;
    });
  };

  const handleSave = async (action: ArticleSaveAction) => {
    if (!form.title.trim()) { toast.error("Le titre est obligatoire"); return; }
    if (!form.slug.trim()) { toast.error("Le slug est obligatoire"); return; }

    // Check slug uniqueness
    const slugQuery = supabase.from("articles").select("id").eq("slug", form.slug);
    if (!isNew && id) slugQuery.neq("id", id);
    const { data: dupes } = await slugQuery;
    if (dupes && dupes.length > 0) {
      toast.error("Ce slug existe déjà, choisissez un slug unique");
      return;
    }

    if (form.cover_image_url && !/^https:\/\//i.test(form.cover_image_url)) {
      toast.error("L'adresse de la photo doit commencer par https://");
      return;
    }
    const linkIssue = form.internal_links.map(articleLinkProblem).find(Boolean);
    if (linkIssue) { toast.error("Liens vers d'autres pages : " + linkIssue); return; }

    setSaving(true);
    const shouldPublish = nextPublishedState(action, form.published);
    const record: any = {
      title: form.title,
      slug: form.slug,
      category: form.category,
      cover_image_url: form.cover_image_url || null,
      excerpt: form.excerpt,
      content: form.content,
      author_name: form.author_name,
      related_breed: form.related_breed || null,
      related_city: form.related_city || null,
      meta_title: form.meta_title || null,
      meta_description: form.meta_description || null,
      hero_image_alt: form.hero_image_alt.trim() || null,
      internal_links: cleanArticleLinks(form.internal_links),
      published: shouldPublish,
      published_at: shouldPublish && !form.published_at ? new Date().toISOString() : form.published_at,
    };

    let error;
    if (isNew) {
      ({ error } = await supabase.from("articles").insert(record));
    } else {
      ({ error } = await supabase.from("articles").update(record).eq("id", id as string));
    }

    setSaving(false);
    if (error) {
      toast.error("Erreur : " + error.message);
    } else {
      toast.success(shouldPublish ? "Article publié !" : "Article sauvegardé");
      navigate("/admin/articles");
    }
  };

  const generateWithAI = async () => {
    if (!aiPrompt.trim()) return;
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-article", {
        body: { description: aiPrompt },
      });
      if (error) throw error;
      if (data?.content) {
        updateField("content", data.content);
        if (data.title && !form.title) updateField("title", data.title);
        if (data.excerpt && !form.excerpt) updateField("excerpt", data.excerpt);
        toast.success("Article généré ! Vous pouvez le modifier avant de publier.");
      }
    } catch (e: any) {
      toast.error("Erreur IA : " + (e.message || "Réessayez"));
    }
    setGenerating(false);
    setAiOpen(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImage = file.type.startsWith("image/") || /\.(heic|heif)$/i.test(file.name);
    if (!isImage) {
      void trackEvent("article_cover_upload_failed", {
        metadata: { ext: file.name.split(".").pop()?.toLowerCase() || "unknown", size_kb: Math.round(file.size / 1024) },
      });
      toast.error(t("upload.photo_failed"));
      return;
    }
    const { data: authData } = await supabase.auth.getUser();
    const uid = authData?.user?.id;
    if (!uid) { toast.error("Session expirée"); return; }
    let stage: UploadFailureStage = "compress";
    try {
      // Compression avant envoi avec repli dégradé : le brut n'est jamais stocké.
      const compressed = await compressArticleCoverFile(file);
      stage = "upload";
      const ext = compressed.name.split(".").pop() || "webp";
      // Le premier segment DOIT etre l'identifiant utilisateur (regles de securite du stockage).
      const path = `${uid}/articles/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("property-photos").upload(path, compressed);
      if (error) throw error;
      const { data: urlData } = supabase.storage.from("property-photos").getPublicUrl(path);
      updateField("cover_image_url", urlData.publicUrl);
      toast.success("Image uploadée");
    } catch (err) {
      void trackEvent("article_cover_upload_failed", {
        metadata: uploadFailureMetadata(file, stage, err),
      });
      toast.error(t("upload.photo_failed"));
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/admin/articles")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="font-heading text-2xl font-bold">
          {isNew ? "Nouvel article" : "Modifier l'article"}
        </h1>
      </div>

      <div className="space-y-4 bg-card rounded-xl p-6 border">
        <div>
          <Label>Titre</Label>
          <Input value={form.title} onChange={e => updateField("title", e.target.value)} placeholder="Mon article…" />
        </div>

        <div>
          <Label>Slug (URL)</Label>
          <Input value={form.slug} onChange={e => updateField("slug", e.target.value)} placeholder="mon-article" />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label>Catégorie</Label>
            <Select value={form.category} onValueChange={v => updateField("category", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(ARTICLE_CATEGORIES).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Auteur</Label>
            <Input value={form.author_name} onChange={e => updateField("author_name", e.target.value)} />
          </div>
        </div>

        <div>
          <Label>Image de couverture</Label>
          {form.cover_image_url && (
            <div className="relative mb-2">
              <img src={form.cover_image_url} alt="" className="w-full h-48 object-cover rounded-lg" />
              <div className="absolute bottom-2 right-2 flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="bg-background/90 backdrop-blur-sm"
                  onClick={() => document.getElementById("cover-upload")?.click()}
                >
                  Changer l'image
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="bg-background/90 backdrop-blur-sm"
                  onClick={() => updateField("cover_image_url", "")}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
          {!form.cover_image_url && (
            <Button
              type="button"
              variant="outline"
              className="w-full h-32 border-dashed flex flex-col gap-1"
              onClick={() => document.getElementById("cover-upload")?.click()}
            >
              <ImagePlus className="h-6 w-6 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Ajouter une image de couverture</span>
            </Button>
          )}
          <input id="cover-upload" type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          <div className="mt-3">
            <Label htmlFor="cover-image-url">Adresse de la photo</Label>
            <Input
              id="cover-image-url"
              value={form.cover_image_url}
              onChange={e => updateField("cover_image_url", e.target.value.trim())}
              placeholder="https://… (ou ajoutez un fichier ci-dessus)"
              inputMode="url"
            />
          </div>
          <div className="mt-3">
            <Label htmlFor="hero-image-alt">Description de la photo</Label>
            <Input
              id="hero-image-alt"
              value={form.hero_image_alt}
              onChange={e => updateField("hero_image_alt", e.target.value)}
              placeholder="Ce que montre la photo, en une phrase"
              maxLength={200}
            />
            <p className="text-xs text-muted-foreground mt-1">Lue par Google et par les lecteurs d'écran.</p>
          </div>
        </div>

        <div>
          <Label>Résumé <span className="text-muted-foreground text-xs">(max 200 caractères)</span></Label>
          <Textarea
            value={form.excerpt}
            onChange={e => updateField("excerpt", e.target.value)}
            maxLength={200}
            placeholder="Résumé affiché dans les listes et sur les réseaux"
            rows={2}
          />
          <p className="text-xs text-muted-foreground mt-1">{form.excerpt.length}/200</p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <Label>Contenu <span className="text-muted-foreground text-xs">(Markdown)</span></Label>
            <Dialog open={aiOpen} onOpenChange={setAiOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  data-confirm="generate-ai"
                  onClick={(e) => {
                    if (form.content.trim() && !window.confirm("Le contenu actuel sera remplacé par le texte généré. Confirmez-vous la génération ?")) e.preventDefault();
                  }}
                >
                  <Sparkles className="h-4 w-4 mr-2" /> Générer avec l'IA
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Générer un article avec l'IA</DialogTitle>
                </DialogHeader>
                <Textarea
                  value={aiPrompt}
                  onChange={e => setAiPrompt(e.target.value)}
                  placeholder="Ex : Guide complet pour garder un Berger Australien, avec conseils pratiques pour les gardiens"
                  rows={4}
                />
                <Button onClick={generateWithAI} disabled={generating || !aiPrompt.trim()}>
                  {generating ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Génération…</> : "Générer"}
                </Button>
              </DialogContent>
            </Dialog>
          </div>
          <Textarea
            value={form.content}
            onChange={e => updateField("content", e.target.value)}
            placeholder="Écrivez votre article en Markdown…"
            rows={16}
            className="font-mono text-sm"
          />
          {unknownPlaceholderKeys.length > 0 && (
            <div className="mt-2 rounded-lg border border-warning-border bg-warning-soft p-3 text-sm">
              <p className="font-medium text-foreground mb-1">
                Variables de contenu inconnues
              </p>
              <p className="text-muted-foreground mb-1">
                Ces clés ne correspondent à aucune variable connue. Elles seront retirées du texte
                publié, ce qui peut amputer une phrase de son chiffre :
              </p>
              <ul className="list-disc pl-5 text-foreground">
                {unknownPlaceholderKeys.map((k) => (
                  <li key={k}>
                    <code className="text-xs bg-muted px-1 py-0.5 rounded">{`{{${k}}}`}</code>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted-foreground mt-2">
                La liste des clés valides est dans docs/variables-contenu.md.
              </p>
            </div>
          )}
          <details className="mt-2">
            <summary className="text-xs text-muted-foreground cursor-pointer">
              Variables dynamiques disponibles ({KNOWN_PLACEHOLDERS.length})
            </summary>
            <ul className="mt-2 grid sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {KNOWN_PLACEHOLDERS.map((p) => (
                <li key={p.key}>
                  <code className="bg-muted px-1 py-0.5 rounded text-foreground">{`{{${p.key}}}`}</code>
                  {" : "}{p.label}
                  {p.scope !== "global" ? ` (portée ${p.scope})` : ""}
                </li>
              ))}
            </ul>
          </details>
        </div>

        {(form.category === "guide_race") && (
          <div>
            <Label>Race liée</Label>
            <Input value={form.related_breed} onChange={e => updateField("related_breed", e.target.value)} placeholder="Ex : Berger Australien" />
          </div>
        )}

        {(form.category === "guide_lieu") && (
          <div>
            <Label>Ville liée</Label>
            <Input value={form.related_city} onChange={e => updateField("related_city", e.target.value)} placeholder="Ex : Lyon" />
          </div>
        )}

        <section aria-labelledby="internal-links-title" className="space-y-2 pt-2">
          <h2 id="internal-links-title" className="text-sm font-medium">Liens vers d'autres pages du site</h2>
          <p className="text-xs text-muted-foreground">
            {ARTICLE_LINKS_MIN} liens au moins. Adresse qui commence par /, par exemple /actualites/rediger-bonne-annonce-house-sitting.
          </p>
          {form.internal_links.map((link, i) => {
            const problem = articleLinkProblem(link);
            return (
              <div key={i} className="rounded-lg border border-border p-3 space-y-2" data-testid="internal-link-row">
                <div className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor={`link-text-${i}`} className="text-xs">Texte du lien</Label>
                    <Input
                      id={`link-text-${i}`}
                      value={link.text}
                      onChange={e => updateField("internal_links", form.internal_links.map((l, j) => j === i ? { ...l, text: e.target.value } : l))}
                    />
                  </div>
                  <div>
                    <Label htmlFor={`link-url-${i}`} className="text-xs">Adresse</Label>
                    <Input
                      id={`link-url-${i}`}
                      value={link.url}
                      inputMode="url"
                      onChange={e => updateField("internal_links", form.internal_links.map((l, j) => j === i ? { ...l, url: e.target.value } : l))}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <p className={`text-xs ${problem ? "text-destructive" : "text-muted-foreground"}`} role={problem ? "alert" : undefined}>
                    {problem ?? " "}
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => updateField("internal_links", form.internal_links.filter((_, j) => j !== i))}
                  >
                    Retirer
                  </Button>
                </div>
              </div>
            );
          })}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => updateField("internal_links", [...form.internal_links, { text: "", url: "" }])}
          >
            Ajouter un lien
          </Button>
        </section>

        <details className="pt-2" open>
          <summary className="text-sm font-medium cursor-pointer">SEO</summary>
          <div className="space-y-3 pt-3">
            <div>
              <Label>Meta title <span className="text-muted-foreground text-xs">(max 60 car.)</span></Label>
              <Input value={form.meta_title} onChange={e => updateField("meta_title", e.target.value)} placeholder="Auto-généré depuis le titre si vide" />
              <div className="flex items-center justify-between mt-1">
                <p className={`text-xs ${form.meta_title.length > 60 ? "text-destructive font-medium" : "text-muted-foreground"}`}>
                  {form.meta_title.length}/60
                </p>
                {form.meta_title.length > 60 && (
                  <p className="text-xs text-destructive">Trop long, Google tronquera à 60 caractères</p>
                )}
              </div>
            </div>
            <div>
              <Label>Meta description <span className="text-muted-foreground text-xs">(max {META_DESCRIPTION_MAX} car.)</span></Label>
              <Textarea value={form.meta_description} onChange={e => updateField("meta_description", e.target.value)} placeholder="Auto-généré depuis le résumé si vide" rows={2} />
              <div className="flex items-center justify-between mt-1">
                <p className={`text-xs ${form.meta_description.length > META_DESCRIPTION_MAX ? "text-destructive font-medium" : "text-muted-foreground"}`}>
                  {form.meta_description.length}/{META_DESCRIPTION_MAX}
                </p>
                {form.meta_description.length > META_DESCRIPTION_MAX && (
                  <p className="text-xs text-destructive">Trop long, Google tronquera à {META_DESCRIPTION_MAX} caractères</p>
                )}
              </div>
            </div>
          </div>
        </details>

        <div className="flex items-center gap-3 pt-2">
          <span className="text-sm text-muted-foreground">
            Statut : <strong className="text-foreground">{form.published ? "Publié" : "Brouillon"}</strong>
          </span>
        </div>
      </div>

      <div className="flex gap-3 justify-end">
        {form.published && !isNew && (
          <ConfirmDialog
            trigger={<Button variant="ghost" disabled={saving}>Dépublier</Button>}
            title="Dépublier cet article ?"
            description="L'article quitte le site public et repasse en brouillon."
            confirmLabel="Dépublier"
            destructive
            onConfirm={() => handleSave("unpublish")}
          />
        )}
        <Button variant="outline" onClick={() => handleSave("draft")} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
          {form.published ? "Enregistrer" : "Sauvegarder brouillon"}
        </Button>
        <Button onClick={() => handleSave("publish")} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
          Publier
        </Button>
      </div>
    </div>
  );
};

export default ArticleEditor;
