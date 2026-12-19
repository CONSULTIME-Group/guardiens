import { KpiTile, Pager, SearchInput, usePagedSearch } from "@/components/admin/ui";
import { adminLabel, ALMA_FACT_TYPE_LABELS } from "@/lib/admin/labels";
import { fetchAllRows } from "@/lib/admin/fetchAllRows";
import { ReplyChipCard } from "./_components/alma/ReplyChipCard";
import { reportAdminReadError, UNAVAILABLE_LABEL } from "@/lib/admin/readError";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "@/lib/router-compat";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PilotageTab } from "./_components/alma/PilotageTab";
import { ALMA_SURFACES } from "@/lib/alma/surfaces";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, AlertTriangle, Sparkles, MessageCircle, BookOpen } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AffinityOnboardingFunnelCard } from "@/components/admin/AffinityOnboardingFunnelCard";
import { ConversationsTab } from "./_components/alma/ConversationsTab";
import { MoodsTab } from "./_components/alma/MoodsTab";
import { DiscoveryFunnelCard } from "./_components/alma/DiscoveryFunnelCard";
import { CollapsibleSection } from "./_components/dashboard/CollapsibleSection";

import { trackEvent } from "@/lib/analytics";
import { WHISPER_PRIORITY } from "@/lib/alma/whisper-types";
import {
  kpisFromCounts,
  momentsFromCounts,
  whispersFromCounts,
  rangeSinceISO,
  toCsv,
  type BubbleStatsPayload,
  type WhisperCountRow,
} from "@/lib/admin/alma-analytics";


type Range = "7d" | "30d" | "90d";

const RANGE_LABEL: Record<Range, string> = {
  "7d": "7 derniers jours",
  "30d": "30 derniers jours",
  "90d": "90 derniers jours",
};

const fmtPct = (v: number) => `${(v * 100).toFixed(1)} %`;
const fmtDate = (iso: string | null) =>
  iso ? format(new Date(iso), "d MMM yyyy HH:mm", { locale: fr }) : "·";

const ALMA_TABS = ["conversations", "cultural-facts", "whispers", "bubbles", "moods", "pilotage"];

/** Pilote l'adoption et l'impact d'Alma (bulles + whispers). */
export default function AdminAlma() {
  const seenRef = useRef(false);
  const [range, setRange] = useState<Range>("30d");
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab");
  const urlTab = ALMA_TABS.includes(rawTab ?? "") ? (rawTab as string) : "conversations";
  // Lot J3 : l'onglet actif vit dans l'état local. Avant, il ne dépendait que
  // de l'adresse : toute réécriture de l'adresse (retour, lien, recalage)
  // ramenait l'écran sur Conversations et bloquait clic et flèches.
  const [tab, setTab] = useState<string>(urlTab);
  useEffect(() => { setTab(urlTab); }, [urlTab]);

  useEffect(() => {
    if (seenRef.current) return;
    seenRef.current = true;
    void trackEvent("admin_alma_dashboard_seen");
  }, []);

  const since = useMemo(() => rangeSinceISO(range), [range]);

  const handleTabChange = (next: string) => {
    setTab(next);
    const params = new URLSearchParams(searchParams);
    if (next === "conversations") params.delete("tab");
    else params.set("tab", next);
    setSearchParams(params, { replace: true });
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Alma"
        description="Conversations avec Alma, humeurs, whispers, bulles et pilotage du compagnon culturel."
      />

      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground">Période</span>
        <Select value={range} onValueChange={(v) => setRange(v as Range)}>
          <SelectTrigger className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(["7d", "30d", "90d"] as Range[]).map((r) => (
              <SelectItem key={r} value={r}>
                {RANGE_LABEL[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <CollapsibleSection title="Parcours d'affinité à l'inscription">
        <AffinityOnboardingFunnelCard since={since} />
      </CollapsibleSection>

      <CollapsibleSection title="Entonnoir de découverte d'Alma">
        <DiscoveryFunnelCard since={since} />
      </CollapsibleSection>


      <Tabs value={tab} onValueChange={handleTabChange}>
        <div className="overflow-x-auto -mx-1 px-1"><TabsList className="w-max">
          <TabsTrigger value="bubbles">
            <Sparkles className="h-4 w-4 mr-2" aria-hidden="true" /> Bulles
          </TabsTrigger>
          <TabsTrigger value="whispers">
            <MessageCircle className="h-4 w-4 mr-2" aria-hidden="true" /> Murmures
          </TabsTrigger>
          <TabsTrigger value="cultural-facts">
            <BookOpen className="h-4 w-4 mr-2" aria-hidden="true" /> Faits culturels
          </TabsTrigger>
          <TabsTrigger value="conversations">
            <MessageCircle className="h-4 w-4 mr-2" aria-hidden="true" /> Conversations
          </TabsTrigger>
          <TabsTrigger value="moods">
            <Sparkles className="h-4 w-4 mr-2" aria-hidden="true" /> Humeurs
          </TabsTrigger>
          <TabsTrigger value="pilotage">
            <Sparkles className="h-4 w-4 mr-2" aria-hidden="true" /> Pilotage
          </TabsTrigger>
        </TabsList></div>

        <TabsContent value="bubbles" className="mt-4">
          <BubblesTab since={since} range={range} />
        </TabsContent>

        <TabsContent value="whispers" className="mt-4">
          <WhispersTab since={since} range={range} />
        </TabsContent>

        <TabsContent value="cultural-facts" className="mt-4">
          <CulturalFactsTab since={since} />
        </TabsContent>

        <TabsContent value="conversations" className="mt-4">
          <ConversationsTab since={since} />
        </TabsContent>

        <TabsContent value="moods" className="mt-4">
          <MoodsTab />
        </TabsContent>

        <TabsContent value="pilotage" className="mt-4">
          <PilotageTab range={range} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ══════════════════════════ Onglet Bulles ══════════════════════════ */

function BubblesTab({ since, range }: { since: string; range: Range }) {
  // Lot A10 : agrégat SQL, aucune lecture d'événements côté navigateur.
  const { data: bubble, isLoading, isError } = useQuery({
    queryKey: ["admin-alma-bubbles", since],
    queryFn: async (): Promise<BubbleStatsPayload> => {
      const { data, error } = await supabase.rpc("admin_a10_alma_bubble_stats" as any, { p_since: since });
      if (error) { reportAdminReadError("Alma : bulles", error); throw error; }
      return data as unknown as BubbleStatsPayload;
    },
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const kpis = useMemo(() => kpisFromCounts(bubble ?? { unique_7d: 0, unique_30d: 0, by_type: [] }), [bubble]);
  const moments = useMemo(() => momentsFromCounts(bubble?.by_type ?? []), [bubble]);
  // Lot ADM17 (lot B G3) : « … » pendant la lecture, jamais 0.
  const show = (v: number | string) => (isError ? UNAVAILABLE_LABEL : isLoading ? "…" : v);

  const onExport = () => {
    void trackEvent("admin_alma_export_csv_clicked", {
      metadata: { tab: "bubbles", range },
    });
    const csv = toCsv(
      moments.map((m) => ({
        moment: m.moment,
        label: m.label,
        role: m.role,
        views: m.views,
        actions: m.actions,
        adoption_rate: `${(m.adoptionRate * 100).toFixed(2)}%`,
        last_used_at: m.lastUsedAt ?? "",
      })),
      ["moment", "label", "role", "views", "actions", "adoption_rate", "last_used_at"],
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `alma-bubbles-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Personnes uniques (7 j)" value={show(kpis.uniqueUsers7d)} />
        <KpiCard label="Personnes uniques (30 j)" value={show(kpis.uniqueUsers30d)} />
        <KpiCard label="Vues totales" value={show(kpis.totalViews)} />
        <KpiCard label="Taux d'engagement" value={show(fmtPct(kpis.engagementRate))} />
      </div>

      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={onExport} disabled={moments.length === 0}>
          <Download className="h-4 w-4 mr-2" aria-hidden="true" /> Exporter CSV
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Moment</TableHead>
                <TableHead>Rôle</TableHead>
                <TableHead className="text-right">Vues</TableHead>
                <TableHead className="text-right">Actions</TableHead>
                <TableHead className="text-right">Taux d'adoption</TableHead>
                <TableHead>Dernière utilisation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-6">
                    Chargement…
                  </TableCell>
                </TableRow>
              ) : (
                moments.map((m) => (
                  <TableRow key={m.moment}>
                    <TableCell>
                      <div className="font-medium">{m.label}</div>
                      <div className="text-xs text-muted-foreground">{m.moment}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">
                        {m.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{m.views}</TableCell>
                    <TableCell className="text-right tabular-nums">{m.actions}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {fmtPct(m.adoptionRate)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {fmtDate(m.lastUsedAt)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

/* ══════════════════════════ Onglet Whispers ══════════════════════════ */

/**
 * Lot ADM17 (lot B G4) : sans aucun clic d'action enregistré sur la période,
 * le taux n'est pas une mesure (0 clic depuis le 18/09/2026 pour des milliers
 * d'émissions) : « Non mesuré » plutôt que « 0,0 % ».
 */
export function whisperActionMeasured(t: { emitted: number; actionRate: number }): boolean {
  return t.emitted === 0 || t.actionRate > 0;
}

function WhispersTab({ since, range }: { since: string; range: Range }) {
  const { data: whisperRows = [], isLoading, isError: whispersError } = useQuery({
    queryKey: ["admin-alma-whispers", since],
    queryFn: async (): Promise<WhisperCountRow[]> => {
      const { data, error } = await supabase.rpc("admin_a10_whisper_stats" as any, { p_since: since });
      if (error) { reportAdminReadError("Alma : murmures", error); throw error; }
      return (data ?? []) as unknown as WhisperCountRow[];
    },
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const { data: freqRes } = useQuery({
    queryKey: ["admin-alma-frequency"],
    queryFn: async () =>
      // Lecture paginée : l'API coupe à 1 000 lignes, il y a plus de profils.
      fetchAllRows<{ alma_frequency: string | null }>((from, to) =>
        supabase.from("profiles").select("alma_frequency").order("id").range(from, to)),
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
  });


  const stats = useMemo(
    () => whispersFromCounts(whisperRows, WHISPER_PRIORITY as Record<string, "P0" | "P1" | "P2">),
    [whisperRows],
  );

  const totals = useMemo(() => {
    const emitted = stats.reduce((s, r) => s + r.emitted, 0);
    const actions = stats.reduce((s, r) => s + r.actions, 0);
    const dismissed = stats.reduce((s, r) => s + r.dismissed, 0);
    const blacklisted = stats.reduce((s, r) => s + r.blacklistedUsers, 0);
    return {
      emitted,
      actionRate: emitted > 0 ? actions / emitted : 0,
      dismissRate: emitted > 0 ? dismissed / emitted : 0,
      blacklisted,
    };
  }, [stats]);

  const freq = useMemo(() => freqRes?.rows ?? [], [freqRes]);
  const freqPartial = freqRes?.truncated ?? false;

  const freqBreakdown = useMemo(() => {
    const acc = { silent: 0, low: 0, balanced: 0, talkative: 0 } as Record<string, number>;
    for (const row of freq) {
      const k = row.alma_frequency ?? "balanced";
      acc[k] = (acc[k] ?? 0) + 1;
    }
    const total = freq.length || 1;
    return { counts: acc, total };
  }, [freq]);

  const blacklistedRows = useMemo(
    () => stats.filter((s) => s.blacklistedUsers > 0),
    [stats],
  );

  const onExport = () => {
    void trackEvent("admin_alma_export_csv_clicked", {
      metadata: { tab: "whispers", range },
    });
    const csv = toCsv(
      stats.map((s) => ({
        whisper_type: s.whisperType,
        priority: s.priority,
        emitted: s.emitted,
        actions: s.actions,
        dismissed: s.dismissed,
        action_rate: `${(s.actionRate * 100).toFixed(2)}%`,
        dismiss_rate: `${(s.dismissRate * 100).toFixed(2)}%`,
        blacklisted_users: s.blacklistedUsers,
      })),
      [
        "whisper_type",
        "priority",
        "emitted",
        "actions",
        "dismissed",
        "action_rate",
        "dismiss_rate",
        "blacklisted_users",
      ],
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `alma-whispers-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Murmures émis" value={whispersError ? UNAVAILABLE_LABEL : totals.emitted} />
        <KpiCard
          label="Taux d'action"
          value={whispersError ? UNAVAILABLE_LABEL : isLoading ? "…" : whisperActionMeasured(totals) ? fmtPct(totals.actionRate) : "Non mesuré"}
        />
        <KpiCard label="Taux de rejet" value={whispersError ? UNAVAILABLE_LABEL : fmtPct(totals.dismissRate)} />
        <KpiCard label="Personnes qui ont coupé ce type" value={whispersError ? UNAVAILABLE_LABEL : totals.blacklisted} />
      </div>

      <ReplyChipCard since={since} />

      <Card>
        <CardContent className="p-6 space-y-3">
          <h3 className="text-sm font-semibold">Répartition des fréquences choisies</h3>
          {freqPartial && (
            <p className="text-xs text-warning">Données partielles : plafond de 50 000 lignes atteint.</p>
          )}
          {(["silent", "low", "balanced", "talkative"] as const).map((k) => {
            const c = freqBreakdown.counts[k] ?? 0;
            const pct = (c / freqBreakdown.total) * 100;
            return (
              <div key={k}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="capitalize">{k}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {c} ({pct.toFixed(1)} %)
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary"
                    style={{ width: `${pct}%` }}
                    aria-hidden="true"
                  />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={onExport} disabled={stats.length === 0}>
          <Download className="h-4 w-4 mr-2" aria-hidden="true" /> Exporter CSV
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type de whisper</TableHead>
                <TableHead>Priorité</TableHead>
                <TableHead className="text-right">Émis</TableHead>
                <TableHead className="text-right">Actions</TableHead>
                <TableHead className="text-right">Rejets</TableHead>
                <TableHead className="text-right">Taux action</TableHead>
                <TableHead className="text-right">Taux dismiss</TableHead>
                <TableHead className="text-right">Blacklistés</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-6">
                    Chargement…
                  </TableCell>
                </TableRow>
              ) : stats.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-6">
                    Aucun whisper émis sur cette période.
                  </TableCell>
                </TableRow>
              ) : (
                stats.map((s) => {
                  const noisy = s.dismissRate > 0.5;
                  return (
                    <TableRow key={s.whisperType}>
                      <TableCell className="font-mono text-xs">{s.whisperType}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            s.priority === "P0"
                              ? "destructive"
                              : s.priority === "P1"
                                ? "default"
                                : "secondary"
                          }
                        >
                          {s.priority}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{s.emitted}</TableCell>
                      <TableCell className="text-right tabular-nums">{s.actions}</TableCell>
                      <TableCell className="text-right tabular-nums">{s.dismissed}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {fmtPct(s.actionRate)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        <span className={noisy ? "inline-flex items-center gap-1 text-destructive font-semibold" : ""}>
                          {noisy && <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />}
                          {fmtPct(s.dismissRate)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {s.blacklistedUsers}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {blacklistedRows.length > 0 && (
        <Card>
          <CardContent className="p-6 space-y-3">
            <h3 className="text-sm font-semibold">
              Types blacklistés par au moins un utilisateur
            </h3>
            <p className="text-xs text-muted-foreground">
              Utile pour repérer les whispers qui bruitent trop.
            </p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type de whisper</TableHead>
                  <TableHead className="text-right">Personnes concernées</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {blacklistedRows.map((r) => (
                  <TableRow key={r.whisperType}>
                    <TableCell className="font-mono text-xs">{r.whisperType}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {r.blacklistedUsers}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/* ══════════════════════════ KPI card ══════════════════════════ */

function KpiCard({ label, value }: { label: string; value: string | number }) {
  return <KpiTile label={label} value={value} />;
}

/* ══════════════════════════ Onglet Faits culturels ══════════════════════════ */

/**
 * Libellés connus. La liste du filtre se construit dynamiquement à partir des
 * `fact_type` réellement présents en base : un type seedé sans libellé reste
 * filtrable, sous sa clé technique.
 */
const FACT_TYPE_LABELS: Record<string, string> = {
  breed_did_you_know: "Race",
  city_did_you_know: "Ville",
  seasonal_advice: "Conseil saisonnier",
  founder_anecdote: "Anecdote fondatrice",
  home_care_tip: "Entretien de la maison",
  pet_care_tip: "Soin des animaux",
  animal_humor: "Humour animalier",
  usage_nudge: "Invitation d'usage",
  dog_behavior_tip: "Comportement chien",
  cat_behavior_tip: "Comportement chat",
  mutual_aid_tip: "Entraide",
  social_stat: "Stat sociale",
};

export function buildFactTypeOptions(
  facts: Array<{ fact_type: string }>,
): Array<{ value: string; label: string; count: number }> {
  const counts = new Map<string, number>();
  for (const f of facts) {
    const key = f.fact_type ?? "";
    if (!key) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const options = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([value, count]) => ({
      value,
      label: FACT_TYPE_LABELS[value] ?? adminLabel(value),
      count,
    }));
  return [{ value: "all", label: "Tous", count: facts.length }, ...options];
}

const EMPTY_CULTURAL_STATS: { rows: Array<{ id: string; views: number; clicks: number }>; truncated: boolean } = {
  rows: [],
  truncated: false,
};


interface CulturalFactRow {
  id: string;
  fact_type: string;
  content: string;
  context_filter: Record<string, unknown>;
  active: boolean;
  source_url: string | null;
  seasonal_start_month: number | null;
  seasonal_end_month: number | null;
  created_at: string;
}

/** Contexte d'un fait culturel, lisible : « Surface : Tableau de bord gardien ». */
function contextSummary(ctx: unknown): string {
  if (!ctx || typeof ctx !== "object") return "·";
  const parts = Object.entries(ctx as Record<string, unknown>).map(([k, v]) => {
    const vals = (Array.isArray(v) ? v : [v]).map((x) => (typeof x === "string" ? adminLabel(x) : String(x)));
    return `${adminLabel(k)} : ${vals.join(", ")}`;
  });
  return parts.length ? parts.join(" · ") : "·";
}

function CulturalFactsTab({ since }: { since: string }) {
  const qc = useQueryClient();
  const seenRef = useRef(false);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [surfaceFilter, setSurfaceFilter] = useState<string>("");

  useEffect(() => {
    if (seenRef.current) return;
    seenRef.current = true;
    void trackEvent("admin_alma_cultural_facts_tab_seen");
  }, []);

  const { data: facts = [], isLoading } = useQuery({
    queryKey: ["admin-alma-cultural-facts"],
    queryFn: async (): Promise<CulturalFactRow[]> => {
      // Lot A10 : liste complète paginée.
      try {
        const { rows } = await fetchAllRows<CulturalFactRow>((from, to) =>
          (supabase.from("alma_cultural_facts" as any) as any)
            .select("*")
            .order("fact_type", { ascending: true })
            .order("created_at", { ascending: false })
            .order("id")
            .range(from, to));
        return rows;
      } catch (e) {
        reportAdminReadError("Alma : faits culturels", e);
        throw e;
      }
    },
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });


  const { data: statsResult = EMPTY_CULTURAL_STATS } = useQuery({
    queryKey: ["admin-alma-cultural-stats", since],
    queryFn: async () => {
      // Lot A10 : agrégat SQL par fait, sans plafond.
      const { data, error } = await supabase.rpc("admin_a10_cultural_fact_stats" as any, { p_since: since });
      if (error) { reportAdminReadError("Alma : faits culturels", error); throw error; }
      const rows = ((data ?? []) as unknown as Array<{ fact_id: string; views: number; clicks: number }>).map((r) => ({
        id: r.fact_id, views: Number(r.views) || 0, clicks: Number(r.clicks) || 0,
      }));
      return { rows, truncated: false };
    },
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const stats = statsResult.rows;

  const factTypeOptions = useMemo(() => buildFactTypeOptions(facts), [facts]);

  const statsById = useMemo(() => {
    const m = new Map<string, { views: number; clicks: number }>();
    for (const s of stats) m.set(s.id, { views: s.views, clicks: s.clicks });
    return m;
  }, [stats]);

  const filtered = useMemo(() => {
    return facts.filter((f) => {
      if (typeFilter !== "all" && f.fact_type !== typeFilter) return false;
      if (surfaceFilter.trim()) {
        const surf = (f.context_filter as any)?.surface;
        const target = surfaceFilter.trim();
        if (Array.isArray(surf)) {
          if (!surf.includes(target)) return false;
        } else if (typeof surf === "string") {
          if (surf !== target) return false;
        } else {
          return false;
        }
      }
      return true;
    });
  }, [facts, typeFilter, surfaceFilter]);
  // Lot A11b : recherche commune et pagination par 24, présentation seulement.
  const pagedFacts = usePagedSearch(filtered, (f) => `${f.content ?? ""} ${f.fact_type ?? ""} ${f.source_url ?? ""}`);

  const toggleActive = async (fact: CulturalFactRow) => {
    const next = !fact.active;
    const { error } = await supabase
      .from("alma_cultural_facts" as any)
      .update({ active: next } as any)
      .eq("id", fact.id);
    if (error) {
      toast.error("Impossible de modifier le fait, réessayez.");
      return;
    }
    toast.success(next ? "Fait réactivé" : "Fait désactivé");
    void trackEvent("admin_alma_cultural_fact_toggled", {
      metadata: { fact_id: fact.id, active: next },
    });
    // Trace d'audit (même mécanisme que AdminUsers: insertion admin_action_logs).
    try {
      const { data: userData } = await supabase.auth.getUser();
      const adminId = userData.user?.id ?? null;
      if (adminId) {
        await supabase.from("admin_action_logs").insert({
          admin_id: adminId,
          action: "alma_cultural_fact_toggled",
          target_type: "alma_cultural_fact",
          target_id: fact.id,
          metadata: { active: next },
        });
      }
    } catch {
      /* silent : l'audit ne doit pas casser le toggle */
    }
    void qc.invalidateQueries({ queryKey: ["admin-alma-cultural-facts"] });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {factTypeOptions.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label} ({t.count})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <input
          type="text"
          aria-label="Filtrer par surface"
          placeholder="Filtrer par surface (ex : dashboard)"
          value={surfaceFilter}
          onChange={(e) => setSurfaceFilter(e.target.value)}
          className="h-9 px-3 rounded-md border border-input bg-background text-sm w-64"
        />
        <SearchInput value={pagedFacts.query} onChange={pagedFacts.setQuery} placeholder="Rechercher un fait" />
        <span className="text-xs text-muted-foreground">
          {pagedFacts.total} trouvé{pagedFacts.total > 1 ? "s" : ""}
        </span>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Contenu</TableHead>
                <TableHead>Contexte</TableHead>
                <TableHead className="text-right">Vues (30j)</TableHead>
                <TableHead className="text-right">Clics action</TableHead>
                <TableHead className="text-right">Taux clic</TableHead>
                <TableHead>Actif</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-6">
                    Chargement…
                  </TableCell>
                </TableRow>
              ) : pagedFacts.total === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-6">
                    Aucun fait pour ces filtres.
                  </TableCell>
                </TableRow>
              ) : (
                pagedFacts.visible.map((f) => {
                  const s = statsById.get(f.id) ?? { views: 0, clicks: 0 };
                  const clickRate = s.views > 0 ? s.clicks / s.views : 0;
                  return (
                    <TableRow key={f.id} className={!f.active ? "opacity-60" : undefined}>
                      <TableCell>
                        <Badge variant="secondary" className="text-[10px]">
                          {adminLabel(f.fact_type, ALMA_FACT_TYPE_LABELS)}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-md">
                        <div className="text-sm">{f.content}</div>
                        {f.source_url && (
                          <div className="text-xs text-muted-foreground truncate">
                            {f.source_url}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-[11px] max-w-xs truncate">
                        {contextSummary(f.context_filter)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{s.views}</TableCell>
                      <TableCell className="text-right tabular-nums">{s.clicks}</TableCell>
                      <TableCell className="text-right tabular-nums">{fmtPct(clickRate)}</TableCell>
                      <TableCell>
                        <Badge variant={f.active ? "default" : "outline"}>
                          {f.active ? "Actif" : "Désactivé"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="ghost" onClick={() => toggleActive(f)}>
                          {f.active ? "Désactiver" : "Réactiver"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
          <div className="px-4 pb-3">
            <Pager page={pagedFacts.page} total={pagedFacts.total} onPage={pagedFacts.setPage} />
          </div>
        </CardContent>
      </Card>

      <MatchingDiagnosisCard />
    </div>
  );
}

/* ══════════════════════════ Diagnostic matching ══════════════════════════ */

// Même source que `surfaceFromPath` du dock : toute surface câblée est simulable.
const DIAG_SURFACES = ALMA_SURFACES;

interface DiagRow {
  fact_type: string;
  count_eligible: number;
  count_muted: number;
  count_seasonal_blocked: number;
  count_surface_blocked: number;
  count_context_blocked: number;
}

interface DiagResult {
  eligible_fact_types: DiagRow[];
  picked_type_probability: Record<string, number>;
  total_seeds_by_type: Record<string, number>;
  inputs: Record<string, unknown>;
}

function MatchingDiagnosisCard() {
  const [surface, setSurface] = useState<string>("owner_dashboard");
  const [role, setRole] = useState<string>("owner");
  const [contextJson, setContextJson] = useState<string>("{}");
  const [userId, setUserId] = useState<string>("");
  const [result, setResult] = useState<DiagResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onRun = async () => {
    setError(null);
    setLoading(true);
    let parsedContext: unknown;
    try {
      parsedContext = contextJson.trim() ? JSON.parse(contextJson) : {};
    } catch (e) {
      setError("Contexte JSON invalide.");
      setLoading(false);
      return;
    }
    const { data, error: rpcError } = await supabase.rpc(
      "admin_alma_matching_diagnosis" as any,
      {
        p_surface: surface,
        p_role: role,
        p_context: parsedContext as any,
        p_user_id: userId.trim() || null,
      },
    );
    setLoading(false);
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    setResult(data as unknown as DiagResult);
    void trackEvent("admin_alma_matching_diagnosis_run", {
      metadata: { surface, role },
    });
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <div>
          <h3 className="text-sm font-semibold">Diagnostic matching</h3>
          <p className="text-xs text-muted-foreground">
            Simule le tirage d'un fait culturel Alma pour une surface, un rôle et un contexte donnés. Détaille pourquoi tel fact_type est bloqué.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground" htmlFor="diag-surface">Surface</label>
            <Select value={surface} onValueChange={setSurface}>
              <SelectTrigger id="diag-surface"><SelectValue /></SelectTrigger>
              <SelectContent>
                {DIAG_SURFACES.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground" htmlFor="diag-role">Rôle</label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger id="diag-role"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="owner">owner</SelectItem>
                <SelectItem value="sitter">sitter</SelectItem>
                <SelectItem value="both">both</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1 md:col-span-2">
            <label className="text-xs text-muted-foreground" htmlFor="diag-user">
              User ID (optionnel, pour appliquer les mutes de la personne)
            </label>
            <input
              id="diag-user"
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="uuid"
              className="h-9 w-full px-3 rounded-md border border-input bg-background text-sm font-mono"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted-foreground" htmlFor="diag-context">
            Contexte JSON (ex : {"{"}"animal_species":"dog","city":"Lyon"{"}"})
          </label>
          <textarea
            id="diag-context"
            value={contextJson}
            onChange={(e) => setContextJson(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm font-mono"
          />
        </div>

        <div className="flex items-center gap-3">
          <Button size="sm" onClick={onRun} disabled={loading}>
            {loading ? "Simulation…" : "Simuler"}
          </Button>
          {error && <span className="text-xs text-destructive">{error}</span>}
        </div>

        {result && (
          <div className="space-y-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fact type</TableHead>
                  <TableHead className="text-right">Amorces actives</TableHead>
                  <TableHead className="text-right">Éligibles</TableHead>
                  <TableHead className="text-right">En sourdine</TableHead>
                  <TableHead className="text-right">Saison</TableHead>
                  <TableHead className="text-right">Surface</TableHead>
                  <TableHead className="text-right">Contexte</TableHead>
                  <TableHead className="text-right">Proba tirage</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.eligible_fact_types.map((r) => {
                  const total = result.total_seeds_by_type[r.fact_type] ?? 0;
                  const prob = result.picked_type_probability[r.fact_type] ?? 0;
                  const noEligible = r.count_eligible === 0;
                  return (
                    <TableRow key={r.fact_type} className={noEligible ? "opacity-70" : undefined}>
                      <TableCell className="text-xs" title={r.fact_type}>{adminLabel(r.fact_type, ALMA_FACT_TYPE_LABELS)}</TableCell>
                      <TableCell className="text-right tabular-nums">{total}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        <span className={noEligible ? "text-destructive font-semibold" : "text-foreground"}>
                          {r.count_eligible}
                        </span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">{r.count_muted}</TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">{r.count_seasonal_blocked}</TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">{r.count_surface_blocked}</TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">{r.count_context_blocked}</TableCell>
                      <TableCell className="text-right tabular-nums">{prob.toFixed(2)} %</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <p className="text-xs text-muted-foreground">
              Éligibles = seeds actifs restants après filtres. Une ligne à zéro signale un fact_type dormant sur ce contexte.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

