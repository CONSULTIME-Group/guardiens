export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      _backup_admin_signals_s1_20260928: {
        Row: {
          definition: string | null
          function_name: string | null
          saved_at: string | null
        }
        ComputedFields: never
        Insert: {
          definition?: string | null
          function_name?: string | null
          saved_at?: string | null
        }
        Update: {
          definition?: string | null
          function_name?: string | null
          saved_at?: string | null
        }
        Relationships: []
      }
      _backup_article_cadre_juridique_20261116: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_article_chalet_20261204: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          content_updated_at: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          content_updated_at?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          content_updated_at?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_article_expat_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_article_hospitalisation_20261204: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          content_updated_at: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          content_updated_at?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          content_updated_at?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_article_house_sitting_20261001: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_article_house_sitting_20261001b: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_article_house_sitting_20261001c: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_article_house_sitting_20261004: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          backed_up_at: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          backed_up_at?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          backed_up_at?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_article_mois_20261204: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          content_updated_at: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          content_updated_at?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          content_updated_at?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_article_noel_20261129: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_article_petites_missions_20261123: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_article_reunion_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_article_vacances_hiver_20261208: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          content_updated_at: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          content_updated_at?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          content_updated_at?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_a5_20261014: {
        Row: {
          content: string | null
          id: string | null
          saved_at: string | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          id?: string | null
          saved_at?: string | null
          slug?: string | null
        }
        Update: {
          content?: string | null
          id?: string | null
          saved_at?: string | null
          slug?: string | null
        }
        Relationships: []
      }
      _backup_articles_audit5_20261116: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_caledonie_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_chien_chat_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_confiance_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_expatries_echange_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_gardes_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_gratuite_20261004: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_gsc_20261001: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_gsc_tables_20261001: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_hiver_jardin_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_lot2_20261124: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_lot3_20261004: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_lot4_20261004: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_lot6_20261004: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_maillage_lot01_20261018: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_maillage_lot02_20261018: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_maillage_lot03_20261018: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_plantes_securite_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_preparation_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_race3_20261129: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_saisons_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_seo1_gratuit_20261019: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot01_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot02_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot03_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot04_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot05_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot06_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot07_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot08_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot09_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot10_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot11_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot12_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot13_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot14_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot15_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot16_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot17_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot18_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot19_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot20_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot21_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot22_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot23_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot24_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot25_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot26_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot27_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot28_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot29_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot30_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot31_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot32_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot33_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot34_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot35_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot36_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot37_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot38_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot39_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot40_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot41_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot42_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot43_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot44_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot45_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot46_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot47_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot48_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot49_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot50_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot51_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot52_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot53_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot54_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot55_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot56_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_suite_lot57_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_tahiti_20261017: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_articles_tri_20261129: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_breed_content_20260825: {
        Row: {
          alimentation: string | null
          breed: string | null
          compatibility: string | null
          difficulty_level: string | null
          exercise_needs: string | null
          generated_at: string | null
          grooming: string | null
          health_notes: string | null
          id: string | null
          ideal_for: string | null
          image_alt: string | null
          image_credit: string | null
          image_url: string | null
          rich_content: string | null
          sitter_tips: string | null
          species: string | null
          stranger_behavior: string | null
          temperament: string | null
        }
        ComputedFields: never
        Insert: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Update: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Relationships: []
      }
      _backup_breed_profiles_race2_20261129: {
        Row: {
          alimentation: string | null
          backed_up_at: string | null
          breed: string | null
          compatibility: string | null
          difficulty_level: string | null
          exercise_needs: string | null
          generated_at: string | null
          grooming: string | null
          health_notes: string | null
          id: string | null
          ideal_for: string | null
          image_alt: string | null
          image_credit: string | null
          image_url: string | null
          rich_content: string | null
          sitter_tips: string | null
          species: string | null
          stranger_behavior: string | null
          temperament: string | null
        }
        ComputedFields: never
        Insert: {
          alimentation?: string | null
          backed_up_at?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Update: {
          alimentation?: string | null
          backed_up_at?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Relationships: []
      }
      _backup_breed_profiles_race3_20261129: {
        Row: {
          alimentation: string | null
          breed: string | null
          compatibility: string | null
          difficulty_level: string | null
          exercise_needs: string | null
          generated_at: string | null
          grooming: string | null
          health_notes: string | null
          id: string | null
          ideal_for: string | null
          image_alt: string | null
          image_credit: string | null
          image_url: string | null
          rich_content: string | null
          sitter_tips: string | null
          species: string | null
          stranger_behavior: string | null
          temperament: string | null
        }
        ComputedFields: never
        Insert: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Update: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Relationships: []
      }
      _backup_breed_profiles_race9a_20261130: {
        Row: {
          alimentation: string | null
          breed: string | null
          compatibility: string | null
          difficulty_level: string | null
          exercise_needs: string | null
          generated_at: string | null
          grooming: string | null
          health_notes: string | null
          id: string | null
          ideal_for: string | null
          image_alt: string | null
          image_credit: string | null
          image_url: string | null
          rich_content: string | null
          sitter_tips: string | null
          species: string | null
          stranger_behavior: string | null
          temperament: string | null
        }
        ComputedFields: never
        Insert: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Update: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Relationships: []
      }
      _backup_breed_profiles_race9b_20261130: {
        Row: {
          alimentation: string | null
          breed: string | null
          compatibility: string | null
          difficulty_level: string | null
          exercise_needs: string | null
          generated_at: string | null
          grooming: string | null
          health_notes: string | null
          id: string | null
          ideal_for: string | null
          image_alt: string | null
          image_credit: string | null
          image_url: string | null
          rich_content: string | null
          sitter_tips: string | null
          species: string | null
          stranger_behavior: string | null
          temperament: string | null
        }
        ComputedFields: never
        Insert: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Update: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Relationships: []
      }
      _backup_breed_profiles_race9c_20261130: {
        Row: {
          alimentation: string | null
          breed: string | null
          compatibility: string | null
          difficulty_level: string | null
          exercise_needs: string | null
          generated_at: string | null
          grooming: string | null
          health_notes: string | null
          id: string | null
          ideal_for: string | null
          image_alt: string | null
          image_credit: string | null
          image_url: string | null
          rich_content: string | null
          sitter_tips: string | null
          species: string | null
          stranger_behavior: string | null
          temperament: string | null
        }
        ComputedFields: never
        Insert: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Update: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Relationships: []
      }
      _backup_breed_profiles_race9d_20261130: {
        Row: {
          alimentation: string | null
          breed: string | null
          compatibility: string | null
          difficulty_level: string | null
          exercise_needs: string | null
          generated_at: string | null
          grooming: string | null
          health_notes: string | null
          id: string | null
          ideal_for: string | null
          image_alt: string | null
          image_credit: string | null
          image_url: string | null
          rich_content: string | null
          sitter_tips: string | null
          species: string | null
          stranger_behavior: string | null
          temperament: string | null
        }
        ComputedFields: never
        Insert: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Update: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Relationships: []
      }
      _backup_breed_profiles_race9e_20261130: {
        Row: {
          alimentation: string | null
          breed: string | null
          compatibility: string | null
          difficulty_level: string | null
          exercise_needs: string | null
          generated_at: string | null
          grooming: string | null
          health_notes: string | null
          id: string | null
          ideal_for: string | null
          image_alt: string | null
          image_credit: string | null
          image_url: string | null
          rich_content: string | null
          sitter_tips: string | null
          species: string | null
          stranger_behavior: string | null
          temperament: string | null
        }
        ComputedFields: never
        Insert: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Update: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Relationships: []
      }
      _backup_breed_profiles_race9f_20261130: {
        Row: {
          alimentation: string | null
          breed: string | null
          compatibility: string | null
          difficulty_level: string | null
          exercise_needs: string | null
          generated_at: string | null
          grooming: string | null
          health_notes: string | null
          id: string | null
          ideal_for: string | null
          image_alt: string | null
          image_credit: string | null
          image_url: string | null
          rich_content: string | null
          sitter_tips: string | null
          species: string | null
          stranger_behavior: string | null
          temperament: string | null
        }
        ComputedFields: never
        Insert: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Update: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Relationships: []
      }
      _backup_breed_profiles_race9g_20261130: {
        Row: {
          alimentation: string | null
          breed: string | null
          compatibility: string | null
          difficulty_level: string | null
          exercise_needs: string | null
          generated_at: string | null
          grooming: string | null
          health_notes: string | null
          id: string | null
          ideal_for: string | null
          image_alt: string | null
          image_credit: string | null
          image_url: string | null
          rich_content: string | null
          sitter_tips: string | null
          species: string | null
          stranger_behavior: string | null
          temperament: string | null
        }
        ComputedFields: never
        Insert: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Update: {
          alimentation?: string | null
          breed?: string | null
          compatibility?: string | null
          difficulty_level?: string | null
          exercise_needs?: string | null
          generated_at?: string | null
          grooming?: string | null
          health_notes?: string | null
          id?: string | null
          ideal_for?: string | null
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string | null
          species?: string | null
          stranger_behavior?: string | null
          temperament?: string | null
        }
        Relationships: []
      }
      _backup_claim_outcome_rpc_20260919: {
        Row: {
          acl: unknown[] | null
          captured_at: string | null
          definition: string | null
          signature: string | null
        }
        ComputedFields: never
        Insert: {
          acl?: unknown[] | null
          captured_at?: string | null
          definition?: string | null
          signature?: string | null
        }
        Update: {
          acl?: unknown[] | null
          captured_at?: string | null
          definition?: string | null
          signature?: string | null
        }
        Relationships: []
      }
      _backup_content_seo_trigger_20261003_2130: {
        Row: {
          definition: string | null
          proacl: unknown[] | null
          signature: string | null
        }
        ComputedFields: never
        Insert: {
          definition?: string | null
          proacl?: unknown[] | null
          signature?: string | null
        }
        Update: {
          definition?: string | null
          proacl?: unknown[] | null
          signature?: string | null
        }
        Relationships: []
      }
      _backup_content_seo_trigger_20261003_2235: {
        Row: {
          definition: string | null
          proacl: unknown[] | null
          signature: string | null
        }
        ComputedFields: never
        Insert: {
          definition?: string | null
          proacl?: unknown[] | null
          signature?: string | null
        }
        Update: {
          definition?: string | null
          proacl?: unknown[] | null
          signature?: string | null
        }
        Relationships: []
      }
      _backup_cron_auth_20260918: {
        Row: {
          active: boolean | null
          command: string | null
          jobid: number | null
          jobname: string | null
          schedule: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          command?: string | null
          jobid?: number | null
          jobname?: string | null
          schedule?: string | null
        }
        Update: {
          active?: boolean | null
          command?: string | null
          jobid?: number | null
          jobname?: string | null
          schedule?: string | null
        }
        Relationships: []
      }
      _backup_cron_observability_20260920: {
        Row: {
          active: boolean | null
          command: string | null
          jobid: number | null
          jobname: string | null
          schedule: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          command?: string | null
          jobid?: number | null
          jobname?: string | null
          schedule?: string | null
        }
        Update: {
          active?: boolean | null
          command?: string | null
          jobid?: number | null
          jobname?: string | null
          schedule?: string | null
        }
        Relationships: []
      }
      _backup_cron_push_n2_20261011: {
        Row: {
          active: boolean | null
          command: string | null
          jobid: number | null
          jobname: string | null
          schedule: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          command?: string | null
          jobid?: number | null
          jobname?: string | null
          schedule?: string | null
        }
        Update: {
          active?: boolean | null
          command?: string | null
          jobid?: number | null
          jobname?: string | null
          schedule?: string | null
        }
        Relationships: []
      }
      _backup_dashboard_snapshot_s1b_20260928: {
        Row: {
          definition: string
          function_name: string
          id: number
          saved_at: string
        }
        ComputedFields: never
        Insert: {
          definition: string
          function_name: string
          id?: number
          saved_at?: string
        }
        Update: {
          definition?: string
          function_name?: string
          id?: number
          saved_at?: string
        }
        Relationships: []
      }
      _backup_departements_20261014: {
        Row: {
          h1_title: string | null
          highlights: string | null
          id: string | null
          intro_text: string | null
          meta_description: string | null
          meta_title: string | null
          published: boolean | null
          saved_at: string | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          h1_title?: string | null
          highlights?: string | null
          id?: string | null
          intro_text?: string | null
          meta_description?: string | null
          meta_title?: string | null
          published?: boolean | null
          saved_at?: string | null
          slug?: string | null
        }
        Update: {
          h1_title?: string | null
          highlights?: string | null
          id?: string | null
          intro_text?: string | null
          meta_description?: string | null
          meta_title?: string | null
          published?: boolean | null
          saved_at?: string | null
          slug?: string | null
        }
        Relationships: []
      }
      _backup_digest_cron_20260919: {
        Row: {
          active: boolean | null
          command: string | null
          jobid: number | null
          jobname: string | null
          schedule: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          command?: string | null
          jobid?: number | null
          jobname?: string | null
          schedule?: string | null
        }
        Update: {
          active?: boolean | null
          command?: string | null
          jobid?: number | null
          jobname?: string | null
          schedule?: string | null
        }
        Relationships: []
      }
      _backup_email_prefs_rpc_20260919: {
        Row: {
          acl: unknown[] | null
          captured_at: string | null
          definition: string | null
          signature: string | null
        }
        ComputedFields: never
        Insert: {
          acl?: unknown[] | null
          captured_at?: string | null
          definition?: string | null
          signature?: string | null
        }
        Update: {
          acl?: unknown[] | null
          captured_at?: string | null
          definition?: string | null
          signature?: string | null
        }
        Relationships: []
      }
      _backup_email_queue_rpc_acl_20260918: {
        Row: {
          acl: unknown[] | null
          captured_at: string | null
          owner_role: unknown
          signature: string | null
        }
        ComputedFields: never
        Insert: {
          acl?: unknown[] | null
          captured_at?: string | null
          owner_role?: unknown
          signature?: string | null
        }
        Update: {
          acl?: unknown[] | null
          captured_at?: string | null
          owner_role?: unknown
          signature?: string | null
        }
        Relationships: []
      }
      _backup_email_send_log_mirror_20260824: {
        Row: {
          created_at: string | null
          error_message: string | null
          id: string | null
          message_id: string | null
          metadata: Json | null
          recipient_email: string | null
          resend_id: string | null
          status: string | null
          template_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          error_message?: string | null
          id?: string | null
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string | null
          resend_id?: string | null
          status?: string | null
          template_name?: string | null
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          id?: string | null
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string | null
          resend_id?: string | null
          status?: string | null
          template_name?: string | null
        }
        Relationships: []
      }
      _backup_faq_urgence_20261014: {
        Row: {
          answer: string | null
          id: string | null
          published: boolean | null
          question: string | null
          saved_at: string | null
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          id?: string | null
          published?: boolean | null
          question?: string | null
          saved_at?: string | null
        }
        Update: {
          answer?: string | null
          id?: string | null
          published?: boolean | null
          question?: string | null
          saved_at?: string | null
        }
        Relationships: []
      }
      _backup_fn_acl_20260920: {
        Row: {
          acl: string | null
          args: string | null
          fn_oid: string | null
          proname: unknown
          saved_at: string | null
        }
        ComputedFields: never
        Insert: {
          acl?: string | null
          args?: string | null
          fn_oid?: string | null
          proname?: unknown
          saved_at?: string | null
        }
        Update: {
          acl?: string | null
          args?: string | null
          fn_oid?: string | null
          proname?: unknown
          saved_at?: string | null
        }
        Relationships: []
      }
      _backup_fusion_conv_20260802: {
        Row: {
          archived_by: string[] | null
          context_type:
            | Database["public"]["Enums"]["conversation_context"]
            | null
          created_at: string | null
          first_message_sent: boolean | null
          id: string | null
          last_message_at: string | null
          owner_id: string | null
          reminder_sent_at: string | null
          sauvegarde_le: string | null
          sit_id: string | null
          sitter_id: string | null
          small_mission_id: string | null
          unread_reminder_sent_at: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          archived_by?: string[] | null
          context_type?:
            | Database["public"]["Enums"]["conversation_context"]
            | null
          created_at?: string | null
          first_message_sent?: boolean | null
          id?: string | null
          last_message_at?: string | null
          owner_id?: string | null
          reminder_sent_at?: string | null
          sauvegarde_le?: string | null
          sit_id?: string | null
          sitter_id?: string | null
          small_mission_id?: string | null
          unread_reminder_sent_at?: string | null
          updated_at?: string | null
        }
        Update: {
          archived_by?: string[] | null
          context_type?:
            | Database["public"]["Enums"]["conversation_context"]
            | null
          created_at?: string | null
          first_message_sent?: boolean | null
          id?: string | null
          last_message_at?: string | null
          owner_id?: string | null
          reminder_sent_at?: string | null
          sauvegarde_le?: string | null
          sit_id?: string | null
          sitter_id?: string | null
          small_mission_id?: string | null
          unread_reminder_sent_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_fusion_msg_20260802: {
        Row: {
          content: string | null
          conversation_id: string | null
          created_at: string | null
          id: string | null
          is_system: boolean | null
          metadata: Json | null
          moderation_hidden_at: string | null
          moderation_hidden_by: string | null
          photo_url: string | null
          read_at: string | null
          sauvegarde_le: string | null
          sender_id: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          conversation_id?: string | null
          created_at?: string | null
          id?: string | null
          is_system?: boolean | null
          metadata?: Json | null
          moderation_hidden_at?: string | null
          moderation_hidden_by?: string | null
          photo_url?: string | null
          read_at?: string | null
          sauvegarde_le?: string | null
          sender_id?: string | null
        }
        Update: {
          content?: string | null
          conversation_id?: string | null
          created_at?: string | null
          id?: string | null
          is_system?: boolean | null
          metadata?: Json | null
          moderation_hidden_at?: string | null
          moderation_hidden_by?: string | null
          photo_url?: string | null
          read_at?: string | null
          sauvegarde_le?: string | null
          sender_id?: string | null
        }
        Relationships: []
      }
      _backup_fusion_securite_confiance_20261116: {
        Row: {
          admin_notes: string | null
          author_name: string | null
          canonical_url: string | null
          category: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string | null
          excerpt: string | null
          hero_image_alt: string | null
          id: string | null
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean | null
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_notes?: string | null
          author_name?: string | null
          canonical_url?: string | null
          category?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string | null
          excerpt?: string | null
          hero_image_alt?: string | null
          id?: string | null
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean | null
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          slug?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_home_ambiance_20260823: {
        Row: {
          backed_up_at: string | null
          new_home_ambiance: string[] | null
          old_home_ambiance: string[] | null
          tags_retires: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          new_home_ambiance?: string[] | null
          old_home_ambiance?: string[] | null
          tags_retires?: number | null
          user_id?: string | null
        }
        Update: {
          backed_up_at?: string | null
          new_home_ambiance?: string[] | null
          old_home_ambiance?: string[] | null
          tags_retires?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      _backup_identity_purge_rpc_20260918: {
        Row: {
          acl: unknown[] | null
          captured_at: string | null
          definition: string | null
          signature: string | null
        }
        ComputedFields: never
        Insert: {
          acl?: unknown[] | null
          captured_at?: string | null
          definition?: string | null
          signature?: string | null
        }
        Update: {
          acl?: unknown[] | null
          captured_at?: string | null
          definition?: string | null
          signature?: string | null
        }
        Relationships: []
      }
      _backup_l2_photos_20261007: {
        Row: {
          backed_up_at: string
          cover_photo_url: string | null
          photos: string[] | null
          property_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string
          cover_photo_url?: string | null
          photos?: string[] | null
          property_id: string
          user_id: string
        }
        Update: {
          backed_up_at?: string
          cover_photo_url?: string | null
          photos?: string[] | null
          property_id?: string
          user_id?: string
        }
        Relationships: []
      }
      _backup_mission_category_e6_20261011: {
        Row: {
          category: Database["public"]["Enums"]["small_mission_category"] | null
          id: string | null
        }
        ComputedFields: never
        Insert: {
          category?:
            | Database["public"]["Enums"]["small_mission_category"]
            | null
          id?: string | null
        }
        Update: {
          category?:
            | Database["public"]["Enums"]["small_mission_category"]
            | null
          id?: string | null
        }
        Relationships: []
      }
      _backup_mission_conv_link_20260927: {
        Row: {
          id: string | null
          kind: string | null
          previous_value: string | null
          saved_at: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          kind?: string | null
          previous_value?: string | null
          saved_at?: string | null
        }
        Update: {
          id?: string | null
          kind?: string | null
          previous_value?: string | null
          saved_at?: string | null
        }
        Relationships: []
      }
      _backup_mission_coords_e10_20261011: {
        Row: {
          id: string | null
          latitude: number | null
          longitude: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          latitude?: number | null
          longitude?: number | null
        }
        Update: {
          id?: string | null
          latitude?: number | null
          longitude?: number | null
        }
        Relationships: []
      }
      _backup_notification_email_rpc_20260918: {
        Row: {
          acl: unknown[] | null
          captured_at: string | null
          definition: string | null
          signature: string | null
        }
        ComputedFields: never
        Insert: {
          acl?: unknown[] | null
          captured_at?: string | null
          definition?: string | null
          signature?: string | null
        }
        Update: {
          acl?: unknown[] | null
          captured_at?: string | null
          definition?: string | null
          signature?: string | null
        }
        Relationships: []
      }
      _backup_notifications_orphelines_20261101: {
        Row: {
          actor_avatar_url: string | null
          actor_name: string | null
          body: string
          created_at: string
          id: string
          link: string | null
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_avatar_url?: string | null
          actor_name?: string | null
          body?: string
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title?: string
          type?: string
          user_id: string
        }
        Update: {
          actor_avatar_url?: string | null
          actor_name?: string | null
          body?: string
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      _backup_owner_help_e2a_20261011: {
        Row: {
          available_for_help: boolean | null
          id: string | null
        }
        ComputedFields: never
        Insert: {
          available_for_help?: boolean | null
          id?: string | null
        }
        Update: {
          available_for_help?: boolean | null
          id?: string | null
        }
        Relationships: []
      }
      _backup_owner_seo_flags_20261003_1945: {
        Row: {
          id: string | null
          saved_at: string | null
          seo_dirty_at: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string | null
          saved_at?: string | null
          seo_dirty_at?: string | null
        }
        Update: {
          id?: string | null
          saved_at?: string | null
          seo_dirty_at?: string | null
        }
        Relationships: []
      }
      _backup_policies_sec1_20260929: {
        Row: {
          cmd: string | null
          kind: string | null
          name: string | null
          permissive: string | null
          qual: string | null
          roles: string | null
          saved_at: string | null
          schemaname: string | null
          tablename: string | null
          with_check: string | null
        }
        ComputedFields: never
        Insert: {
          cmd?: string | null
          kind?: string | null
          name?: string | null
          permissive?: string | null
          qual?: string | null
          roles?: string | null
          saved_at?: string | null
          schemaname?: string | null
          tablename?: string | null
          with_check?: string | null
        }
        Update: {
          cmd?: string | null
          kind?: string | null
          name?: string | null
          permissive?: string | null
          qual?: string | null
          roles?: string | null
          saved_at?: string | null
          schemaname?: string | null
          tablename?: string | null
          with_check?: string | null
        }
        Relationships: []
      }
      _backup_polynesie_20261014: {
        Row: {
          content: string | null
          id: string | null
          intro_text: string | null
          meta_description: string | null
          published: boolean | null
          saved_at: string | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          id?: string | null
          intro_text?: string | null
          meta_description?: string | null
          published?: boolean | null
          saved_at?: string | null
          slug?: string | null
        }
        Update: {
          content?: string | null
          id?: string | null
          intro_text?: string | null
          meta_description?: string | null
          published?: boolean | null
          saved_at?: string | null
          slug?: string | null
        }
        Relationships: []
      }
      _backup_prerender_family_state_20261003_1725: {
        Row: {
          backed_up_at: string | null
          family: string | null
          last_global_hash: string | null
          last_hash: string | null
          last_marked_at: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          family?: string | null
          last_global_hash?: string | null
          last_hash?: string | null
          last_marked_at?: string | null
          updated_at?: string | null
        }
        Update: {
          backed_up_at?: string | null
          family?: string | null
          last_global_hash?: string | null
          last_hash?: string | null
          last_marked_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_prerender_jobs_20261003_1830: {
        Row: {
          data: NonNullable<Json>
          kind: string
          name: string
          taken_at: string
        }
        ComputedFields: never
        Insert: {
          data: NonNullable<Json>
          kind: string
          name: string
          taken_at?: string
        }
        Update: {
          data?: NonNullable<Json>
          kind?: string
          name?: string
          taken_at?: string
        }
        Relationships: []
      }
      _backup_profile_guard_20260918: {
        Row: {
          acl: unknown[] | null
          captured_at: string | null
          definition: string | null
          signature: string | null
        }
        ComputedFields: never
        Insert: {
          acl?: unknown[] | null
          captured_at?: string | null
          definition?: string | null
          signature?: string | null
        }
        Update: {
          acl?: unknown[] | null
          captured_at?: string | null
          definition?: string | null
          signature?: string | null
        }
        Relationships: []
      }
      _backup_profile_seo_triggers_20261003_1800: {
        Row: {
          acl: string[] | null
          definition: string
          kind: string
          name: string
          taken_at: string
        }
        ComputedFields: never
        Insert: {
          acl?: string[] | null
          definition: string
          kind: string
          name: string
          taken_at?: string
        }
        Update: {
          acl?: string[] | null
          definition?: string
          kind?: string
          name?: string
          taken_at?: string
        }
        Relationships: []
      }
      _backup_profiles_geo_20261213: {
        Row: {
          city: string | null
          country: string | null
          departement_code: string | null
          geocode_attempts: number | null
          id: string | null
          latitude: number | null
          longitude: number | null
          postal_code: string | null
          saved_at: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          departement_code?: string | null
          geocode_attempts?: number | null
          id?: string | null
          latitude?: number | null
          longitude?: number | null
          postal_code?: string | null
          saved_at?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          departement_code?: string | null
          geocode_attempts?: number | null
          id?: string | null
          latitude?: number | null
          longitude?: number | null
          postal_code?: string | null
          saved_at?: string | null
        }
        Relationships: []
      }
      _backup_property_photos_20260820: {
        Row: {
          backed_up_at: string
          cover_photo_url: string | null
          photos: string[] | null
          property_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string
          cover_photo_url?: string | null
          photos?: string[] | null
          property_id: string
          user_id?: string | null
        }
        Update: {
          backed_up_at?: string
          cover_photo_url?: string | null
          photos?: string[] | null
          property_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      _backup_release_claim_rpc_20260918: {
        Row: {
          acl: unknown[] | null
          captured_at: string | null
          definition: string | null
          signature: string | null
        }
        ComputedFields: never
        Insert: {
          acl?: unknown[] | null
          captured_at?: string | null
          definition?: string | null
          signature?: string | null
        }
        Update: {
          acl?: unknown[] | null
          captured_at?: string | null
          definition?: string | null
          signature?: string | null
        }
        Relationships: []
      }
      _backup_seo_city_pages_content_20261004: {
        Row: {
          content: string | null
          id: string | null
          intro_text: string | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          id?: string | null
          intro_text?: string | null
          slug?: string | null
        }
        Update: {
          content?: string | null
          id?: string | null
          intro_text?: string | null
          slug?: string | null
        }
        Relationships: []
      }
      _backup_seo_city_pages_lot2_20261001: {
        Row: {
          active_sits_count: number | null
          aggregate_cities: string[] | null
          allow_nearby_indexing: boolean | null
          backed_up_at: string | null
          canonical_url: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          created_at: string | null
          department: string | null
          excerpt: string | null
          geocode_attempts: number | null
          geocoded_at: string | null
          h1_title: string | null
          hero_image_alt: string | null
          id: string | null
          intro_text: string | null
          latitude: number | null
          longitude: number | null
          meta_description: string | null
          meta_title: string | null
          nearby_sitter_count: number | null
          noindex: boolean | null
          published: boolean | null
          search_tsv: unknown
          seo_dirty_at: string | null
          sitter_count: number | null
          slug: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active_sits_count?: number | null
          aggregate_cities?: string[] | null
          allow_nearby_indexing?: boolean | null
          backed_up_at?: string | null
          canonical_url?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          department?: string | null
          excerpt?: string | null
          geocode_attempts?: number | null
          geocoded_at?: string | null
          h1_title?: string | null
          hero_image_alt?: string | null
          id?: string | null
          intro_text?: string | null
          latitude?: number | null
          longitude?: number | null
          meta_description?: string | null
          meta_title?: string | null
          nearby_sitter_count?: number | null
          noindex?: boolean | null
          published?: boolean | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          sitter_count?: number | null
          slug?: string | null
          updated_at?: string | null
        }
        Update: {
          active_sits_count?: number | null
          aggregate_cities?: string[] | null
          allow_nearby_indexing?: boolean | null
          backed_up_at?: string | null
          canonical_url?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          department?: string | null
          excerpt?: string | null
          geocode_attempts?: number | null
          geocoded_at?: string | null
          h1_title?: string | null
          hero_image_alt?: string | null
          id?: string | null
          intro_text?: string | null
          latitude?: number | null
          longitude?: number | null
          meta_description?: string | null
          meta_title?: string | null
          nearby_sitter_count?: number | null
          noindex?: boolean | null
          published?: boolean | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          sitter_count?: number | null
          slug?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_seo_city_pages_lot2b_20261001: {
        Row: {
          active_sits_count: number | null
          aggregate_cities: string[] | null
          allow_nearby_indexing: boolean | null
          backed_up_at: string | null
          canonical_url: string | null
          city: string | null
          content: string | null
          cover_image_url: string | null
          created_at: string | null
          department: string | null
          excerpt: string | null
          geocode_attempts: number | null
          geocoded_at: string | null
          h1_title: string | null
          hero_image_alt: string | null
          id: string | null
          intro_text: string | null
          latitude: number | null
          longitude: number | null
          meta_description: string | null
          meta_title: string | null
          nearby_sitter_count: number | null
          noindex: boolean | null
          published: boolean | null
          search_tsv: unknown
          seo_dirty_at: string | null
          sitter_count: number | null
          slug: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active_sits_count?: number | null
          aggregate_cities?: string[] | null
          allow_nearby_indexing?: boolean | null
          backed_up_at?: string | null
          canonical_url?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          department?: string | null
          excerpt?: string | null
          geocode_attempts?: number | null
          geocoded_at?: string | null
          h1_title?: string | null
          hero_image_alt?: string | null
          id?: string | null
          intro_text?: string | null
          latitude?: number | null
          longitude?: number | null
          meta_description?: string | null
          meta_title?: string | null
          nearby_sitter_count?: number | null
          noindex?: boolean | null
          published?: boolean | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          sitter_count?: number | null
          slug?: string | null
          updated_at?: string | null
        }
        Update: {
          active_sits_count?: number | null
          aggregate_cities?: string[] | null
          allow_nearby_indexing?: boolean | null
          backed_up_at?: string | null
          canonical_url?: string | null
          city?: string | null
          content?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          department?: string | null
          excerpt?: string | null
          geocode_attempts?: number | null
          geocoded_at?: string | null
          h1_title?: string | null
          hero_image_alt?: string | null
          id?: string | null
          intro_text?: string | null
          latitude?: number | null
          longitude?: number | null
          meta_description?: string | null
          meta_title?: string | null
          nearby_sitter_count?: number | null
          noindex?: boolean | null
          published?: boolean | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          sitter_count?: number | null
          slug?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_seo_city_pages_meta_20261004: {
        Row: {
          city: string | null
          h1_title: string | null
          id: string | null
          meta_description: string | null
          meta_title: string | null
          slug: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          h1_title?: string | null
          id?: string | null
          meta_description?: string | null
          meta_title?: string | null
          slug?: string | null
          updated_at?: string | null
        }
        Update: {
          city?: string | null
          h1_title?: string | null
          id?: string | null
          meta_description?: string | null
          meta_title?: string | null
          slug?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_seo_city_pages_urgence_20261116: {
        Row: {
          content: string | null
          id: string | null
          saved_at: string | null
          slug: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          id?: string | null
          saved_at?: string | null
          slug?: string | null
          updated_at?: string | null
        }
        Update: {
          content?: string | null
          id?: string | null
          saved_at?: string | null
          slug?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_seo_city_pages_vil3_20261116: {
        Row: {
          active_sits_count: number | null
          aggregate_cities: string[] | null
          allow_nearby_indexing: boolean | null
          canonical_url: string | null
          city: string | null
          content: string | null
          content_updated_at: string | null
          cover_image_url: string | null
          created_at: string | null
          department: string | null
          excerpt: string | null
          geocode_attempts: number | null
          geocoded_at: string | null
          h1_title: string | null
          hero_image_alt: string | null
          id: string | null
          intro_text: string | null
          latitude: number | null
          longitude: number | null
          meta_description: string | null
          meta_title: string | null
          nearby_sitter_count: number | null
          noindex: boolean | null
          published: boolean | null
          search_tsv: unknown
          seo_dirty_at: string | null
          sitter_count: number | null
          slug: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active_sits_count?: number | null
          aggregate_cities?: string[] | null
          allow_nearby_indexing?: boolean | null
          canonical_url?: string | null
          city?: string | null
          content?: string | null
          content_updated_at?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          department?: string | null
          excerpt?: string | null
          geocode_attempts?: number | null
          geocoded_at?: string | null
          h1_title?: string | null
          hero_image_alt?: string | null
          id?: string | null
          intro_text?: string | null
          latitude?: number | null
          longitude?: number | null
          meta_description?: string | null
          meta_title?: string | null
          nearby_sitter_count?: number | null
          noindex?: boolean | null
          published?: boolean | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          sitter_count?: number | null
          slug?: string | null
          updated_at?: string | null
        }
        Update: {
          active_sits_count?: number | null
          aggregate_cities?: string[] | null
          allow_nearby_indexing?: boolean | null
          canonical_url?: string | null
          city?: string | null
          content?: string | null
          content_updated_at?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          department?: string | null
          excerpt?: string | null
          geocode_attempts?: number | null
          geocoded_at?: string | null
          h1_title?: string | null
          hero_image_alt?: string | null
          id?: string | null
          intro_text?: string | null
          latitude?: number | null
          longitude?: number | null
          meta_description?: string | null
          meta_title?: string | null
          nearby_sitter_count?: number | null
          noindex?: boolean | null
          published?: boolean | null
          search_tsv?: unknown
          seo_dirty_at?: string | null
          sitter_count?: number | null
          slug?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_seo_family_state_20261003_2130: {
        Row: {
          family: string | null
          last_global_hash: string | null
          last_hash: string | null
          last_marked_at: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          family?: string | null
          last_global_hash?: string | null
          last_hash?: string | null
          last_marked_at?: string | null
          updated_at?: string | null
        }
        Update: {
          family?: string | null
          last_global_hash?: string | null
          last_hash?: string | null
          last_marked_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_seo_refresh_targeted_20261001: {
        Row: {
          family: string | null
          id: string | null
          seo_dirty_at: string | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          family?: string | null
          id?: string | null
          seo_dirty_at?: string | null
          slug?: string | null
        }
        Update: {
          family?: string | null
          id?: string | null
          seo_dirty_at?: string | null
          slug?: string | null
        }
        Relationships: []
      }
      _backup_sit_city_l1_20261007: {
        Row: {
          backed_up_at: string | null
          city: string | null
          country: string | null
          departement_code: string | null
          id: string | null
          status: Database["public"]["Enums"]["sit_status"] | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          city?: string | null
          country?: string | null
          departement_code?: string | null
          id?: string | null
          status?: Database["public"]["Enums"]["sit_status"] | null
          updated_at?: string | null
        }
        Update: {
          backed_up_at?: string | null
          city?: string | null
          country?: string | null
          departement_code?: string | null
          id?: string | null
          status?: Database["public"]["Enums"]["sit_status"] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_sitter_booleans_20260820: {
        Row: {
          demanding_breeds_ok: boolean | null
          farm_animals_ok: boolean | null
          has_license: boolean | null
          has_vehicle: boolean | null
          indoor_cats_only: boolean | null
          prefer_visitors: boolean | null
          smoker: boolean | null
          strict_rules_ok: boolean | null
          travels_with_children: boolean | null
          travels_with_own_animals: boolean | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          demanding_breeds_ok?: boolean | null
          farm_animals_ok?: boolean | null
          has_license?: boolean | null
          has_vehicle?: boolean | null
          indoor_cats_only?: boolean | null
          prefer_visitors?: boolean | null
          smoker?: boolean | null
          strict_rules_ok?: boolean | null
          travels_with_children?: boolean | null
          travels_with_own_animals?: boolean | null
          user_id?: string | null
        }
        Update: {
          demanding_breeds_ok?: boolean | null
          farm_animals_ok?: boolean | null
          has_license?: boolean | null
          has_vehicle?: boolean | null
          indoor_cats_only?: boolean | null
          prefer_visitors?: boolean | null
          smoker?: boolean | null
          strict_rules_ok?: boolean | null
          travels_with_children?: boolean | null
          travels_with_own_animals?: boolean | null
          user_id?: string | null
        }
        Relationships: []
      }
      _backup_small_mission_plantation_20261002: {
        Row: {
          backed_up_at: string | null
          category: Database["public"]["Enums"]["small_mission_category"] | null
          description: string | null
          exchange_offer: string | null
          id: string | null
          max_participants: number | null
          mission_type: Database["public"]["Enums"]["mission_type_enum"] | null
          slug: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          category?:
            | Database["public"]["Enums"]["small_mission_category"]
            | null
          description?: string | null
          exchange_offer?: string | null
          id?: string | null
          max_participants?: number | null
          mission_type?: Database["public"]["Enums"]["mission_type_enum"] | null
          slug?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          backed_up_at?: string | null
          category?:
            | Database["public"]["Enums"]["small_mission_category"]
            | null
          description?: string | null
          exchange_offer?: string | null
          id?: string | null
          max_participants?: number | null
          mission_type?: Database["public"]["Enums"]["mission_type_enum"] | null
          slug?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      _backup_small_missions_offres_20260921: {
        Row: {
          accepting_applications: boolean | null
          category: Database["public"]["Enums"]["small_mission_category"] | null
          ce_que_vous_apprendrez: string | null
          city: string | null
          close_reason: string | null
          closed_at: string | null
          created_at: string | null
          date_needed: string | null
          declarations: Json | null
          description: string | null
          duration_estimate: string | null
          end_date: string | null
          exchange_offer: string | null
          hebergement: string | null
          hidden_at: string | null
          hidden_by: string | null
          id: string | null
          last_wave_at: string | null
          latitude: number | null
          longitude: number | null
          max_participants: number | null
          mission_type: Database["public"]["Enums"]["mission_type_enum"] | null
          moderation_hidden_at: string | null
          moderation_hidden_by: string | null
          mois_accueil: string[] | null
          nature_projet: string | null
          notify_after: string | null
          offre: string[] | null
          pet_size: string | null
          pet_species: string | null
          photos: string[] | null
          postal_code: string | null
          repas: boolean | null
          savoir_faire_attendus: string[] | null
          savoir_faire_transmis: string[] | null
          slug: string | null
          status: Database["public"]["Enums"]["small_mission_status"] | null
          title: string | null
          updated_at: string | null
          user_id: string | null
          view_count: number | null
          wave_count: number | null
        }
        ComputedFields: never
        Insert: {
          accepting_applications?: boolean | null
          category?:
            | Database["public"]["Enums"]["small_mission_category"]
            | null
          ce_que_vous_apprendrez?: string | null
          city?: string | null
          close_reason?: string | null
          closed_at?: string | null
          created_at?: string | null
          date_needed?: string | null
          declarations?: Json | null
          description?: string | null
          duration_estimate?: string | null
          end_date?: string | null
          exchange_offer?: string | null
          hebergement?: string | null
          hidden_at?: string | null
          hidden_by?: string | null
          id?: string | null
          last_wave_at?: string | null
          latitude?: number | null
          longitude?: number | null
          max_participants?: number | null
          mission_type?: Database["public"]["Enums"]["mission_type_enum"] | null
          moderation_hidden_at?: string | null
          moderation_hidden_by?: string | null
          mois_accueil?: string[] | null
          nature_projet?: string | null
          notify_after?: string | null
          offre?: string[] | null
          pet_size?: string | null
          pet_species?: string | null
          photos?: string[] | null
          postal_code?: string | null
          repas?: boolean | null
          savoir_faire_attendus?: string[] | null
          savoir_faire_transmis?: string[] | null
          slug?: string | null
          status?: Database["public"]["Enums"]["small_mission_status"] | null
          title?: string | null
          updated_at?: string | null
          user_id?: string | null
          view_count?: number | null
          wave_count?: number | null
        }
        Update: {
          accepting_applications?: boolean | null
          category?:
            | Database["public"]["Enums"]["small_mission_category"]
            | null
          ce_que_vous_apprendrez?: string | null
          city?: string | null
          close_reason?: string | null
          closed_at?: string | null
          created_at?: string | null
          date_needed?: string | null
          declarations?: Json | null
          description?: string | null
          duration_estimate?: string | null
          end_date?: string | null
          exchange_offer?: string | null
          hebergement?: string | null
          hidden_at?: string | null
          hidden_by?: string | null
          id?: string | null
          last_wave_at?: string | null
          latitude?: number | null
          longitude?: number | null
          max_participants?: number | null
          mission_type?: Database["public"]["Enums"]["mission_type_enum"] | null
          moderation_hidden_at?: string | null
          moderation_hidden_by?: string | null
          mois_accueil?: string[] | null
          nature_projet?: string | null
          notify_after?: string | null
          offre?: string[] | null
          pet_size?: string | null
          pet_species?: string | null
          photos?: string[] | null
          postal_code?: string | null
          repas?: boolean | null
          savoir_faire_attendus?: string[] | null
          savoir_faire_transmis?: string[] | null
          slug?: string | null
          status?: Database["public"]["Enums"]["small_mission_status"] | null
          title?: string | null
          updated_at?: string | null
          user_id?: string | null
          view_count?: number | null
          wave_count?: number | null
        }
        Relationships: []
      }
      _backup_view_grants_20260920: {
        Row: {
          grantee: unknown
          privilege_type: string | null
          saved_at: string | null
          table_name: unknown
        }
        ComputedFields: never
        Insert: {
          grantee?: unknown
          privilege_type?: string | null
          saved_at?: string | null
          table_name?: unknown
        }
        Update: {
          grantee?: unknown
          privilege_type?: string | null
          saved_at?: string | null
          table_name?: unknown
        }
        Relationships: []
      }
      _backup_y3_textes_20261013: {
        Row: {
          old_text: string | null
          old_text2: string | null
          row_id: string | null
          src: string | null
        }
        ComputedFields: never
        Insert: {
          old_text?: string | null
          old_text2?: string | null
          row_id?: string | null
          src?: string | null
        }
        Update: {
          old_text?: string | null
          old_text2?: string | null
          row_id?: string | null
          src?: string | null
        }
        Relationships: []
      }
      _backup_z2_villes_20261014: {
        Row: {
          content: string | null
          excerpt: string | null
          id: string | null
          intro_text: string | null
          meta_description: string | null
          saved_at: string | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          excerpt?: string | null
          id?: string | null
          intro_text?: string | null
          meta_description?: string | null
          saved_at?: string | null
          slug?: string | null
        }
        Update: {
          content?: string | null
          excerpt?: string | null
          id?: string | null
          intro_text?: string | null
          meta_description?: string | null
          saved_at?: string | null
          slug?: string | null
        }
        Relationships: []
      }
      _score_rebalance_20260830: {
        Row: {
          apres: number | null
          avant: number | null
          id: string | null
          role: Database["public"]["Enums"]["user_role"] | null
        }
        ComputedFields: never
        Insert: {
          apres?: number | null
          avant?: number | null
          id?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
        }
        Update: {
          apres?: number | null
          avant?: number | null
          id?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
        }
        Relationships: []
      }
      account_deletion_requests: {
        Row: {
          cancelled_at: string | null
          id: string
          notes: string | null
          processed_at: string | null
          processed_by: string | null
          requested_at: string
          requester_email: string | null
          scheduled_deletion_at: string
          source: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cancelled_at?: string | null
          id?: string
          notes?: string | null
          processed_at?: string | null
          processed_by?: string | null
          requested_at?: string
          requester_email?: string | null
          scheduled_deletion_at?: string
          source?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          cancelled_at?: string | null
          id?: string
          notes?: string | null
          processed_at?: string | null
          processed_by?: string | null
          requested_at?: string
          requester_email?: string | null
          scheduled_deletion_at?: string
          source?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      admin_action_logs: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          id: string
          metadata: Json | null
          note: string | null
          report_id: string | null
          target_id: string | null
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          id?: string
          metadata?: Json | null
          note?: string | null
          report_id?: string | null
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          note?: string | null
          report_id?: string | null
          target_id?: string | null
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_action_logs_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_activity_analysis: {
        Row: {
          actions: Json | null
          generated_at: string
          generated_by: string | null
          id: string
          snapshot: Json | null
          snapshot_at: string | null
          summary: string | null
        }
        ComputedFields: never
        Insert: {
          actions?: Json | null
          generated_at?: string
          generated_by?: string | null
          id?: string
          snapshot?: Json | null
          snapshot_at?: string | null
          summary?: string | null
        }
        Update: {
          actions?: Json | null
          generated_at?: string
          generated_by?: string | null
          id?: string
          snapshot?: Json | null
          snapshot_at?: string | null
          summary?: string | null
        }
        Relationships: []
      }
      admin_alert_preferences: {
        Row: {
          contact_email: boolean
          health_email: boolean
          suspicious_email: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact_email?: boolean
          health_email?: boolean
          suspicious_email?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          contact_email?: boolean
          health_email?: boolean
          suspicious_email?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_message_logs: {
        Row: {
          admin_id: string
          content: string
          conversation_id: string | null
          error_message: string | null
          id: string
          message_id: string | null
          recipient_email: string | null
          recipient_id: string
          recipient_name: string | null
          sent_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          content: string
          conversation_id?: string | null
          error_message?: string | null
          id?: string
          message_id?: string | null
          recipient_email?: string | null
          recipient_id: string
          recipient_name?: string | null
          sent_at?: string
          status?: string
        }
        Update: {
          admin_id?: string
          content?: string
          conversation_id?: string | null
          error_message?: string | null
          id?: string
          message_id?: string | null
          recipient_email?: string | null
          recipient_id?: string
          recipient_name?: string | null
          sent_at?: string
          status?: string
        }
        Relationships: []
      }
      admin_signals: {
        Row: {
          action_taken: string | null
          admin_id: string | null
          detected_at: string
          entity_id: string
          entity_type: string
          id: string
          metadata: NonNullable<Json>
          resolved_at: string | null
          severity: string
          signal_type: string
        }
        ComputedFields: never
        Insert: {
          action_taken?: string | null
          admin_id?: string | null
          detected_at?: string
          entity_id: string
          entity_type: string
          id?: string
          metadata?: NonNullable<Json>
          resolved_at?: string | null
          severity: string
          signal_type: string
        }
        Update: {
          action_taken?: string | null
          admin_id?: string | null
          detected_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          metadata?: NonNullable<Json>
          resolved_at?: string | null
          severity?: string
          signal_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_signals_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "admin_signals_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_signals_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_signals_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_signals_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      admin_subscription_logs: {
        Row: {
          action: string
          id: string
          note: string
          params: Json | null
          performed_at: string | null
          performed_by: string | null
          result: Json | null
          stripe_called: boolean | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          id?: string
          note: string
          params?: Json | null
          performed_at?: string | null
          performed_by?: string | null
          result?: Json | null
          stripe_called?: boolean | null
          user_id?: string | null
        }
        Update: {
          action?: string
          id?: string
          note?: string
          params?: Json | null
          performed_at?: string | null
          performed_by?: string | null
          result?: Json | null
          stripe_called?: boolean | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_subscription_logs_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "admin_subscription_logs_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_subscription_logs_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_subscription_logs_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_subscription_logs_performed_by_fkey"
            columns: ["performed_by"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "admin_subscription_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "admin_subscription_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_subscription_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_subscription_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_subscription_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      ai_photo_analysis_quota: {
        Row: {
          count: number
          day: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          day?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          count?: number
          day?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      alert_preferences: {
        Row: {
          active: boolean
          alert_types: string[]
          city: string | null
          created_at: string
          departement: string | null
          frequence: string
          heure_envoi: string
          id: string
          label: string
          postal_code: string | null
          radius_km: number | null
          region_code: string | null
          source: string | null
          user_id: string
          zone_type: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          alert_types?: string[]
          city?: string | null
          created_at?: string
          departement?: string | null
          frequence?: string
          heure_envoi?: string
          id?: string
          label?: string
          postal_code?: string | null
          radius_km?: number | null
          region_code?: string | null
          source?: string | null
          user_id: string
          zone_type: string
        }
        Update: {
          active?: boolean
          alert_types?: string[]
          city?: string | null
          created_at?: string
          departement?: string | null
          frequence?: string
          heure_envoi?: string
          id?: string
          label?: string
          postal_code?: string | null
          radius_km?: number | null
          region_code?: string | null
          source?: string | null
          user_id?: string
          zone_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "alert_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "alert_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alert_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alert_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alert_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      alma_conversations: {
        Row: {
          active_role: string
          answer: string | null
          chips: Json | null
          classification: Json | null
          created_at: string
          id: string
          input_mode: string | null
          latency_ms: number | null
          page_path: string | null
          proposed_action: Json | null
          question: string | null
          refusal_reason: string | null
          register: string | null
          sources_count: number | null
          surface: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_role: string
          answer?: string | null
          chips?: Json | null
          classification?: Json | null
          created_at?: string
          id?: string
          input_mode?: string | null
          latency_ms?: number | null
          page_path?: string | null
          proposed_action?: Json | null
          question?: string | null
          refusal_reason?: string | null
          register?: string | null
          sources_count?: number | null
          surface: string
          user_id: string
        }
        Update: {
          active_role?: string
          answer?: string | null
          chips?: Json | null
          classification?: Json | null
          created_at?: string
          id?: string
          input_mode?: string | null
          latency_ms?: number | null
          page_path?: string | null
          proposed_action?: Json | null
          question?: string | null
          refusal_reason?: string | null
          register?: string | null
          sources_count?: number | null
          surface?: string
          user_id?: string
        }
        Relationships: []
      }
      alma_cultural_facts: {
        Row: {
          active: boolean
          content: string
          context_filter: NonNullable<Json>
          created_at: string
          cta_action: string | null
          cta_label: string | null
          fact_type: string
          id: string
          needs_pro_referral: boolean
          priority: number
          search_tsv: unknown
          seasonal_end_month: number | null
          seasonal_start_month: number | null
          source_url: string | null
          target_role: string
          target_state: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          content: string
          context_filter?: NonNullable<Json>
          created_at?: string
          cta_action?: string | null
          cta_label?: string | null
          fact_type: string
          id?: string
          needs_pro_referral?: boolean
          priority?: number
          search_tsv?: never
          seasonal_end_month?: number | null
          seasonal_start_month?: number | null
          source_url?: string | null
          target_role?: string
          target_state?: string
          weight?: number
        }
        Update: {
          active?: boolean
          content?: string
          context_filter?: NonNullable<Json>
          created_at?: string
          cta_action?: string | null
          cta_label?: string | null
          fact_type?: string
          id?: string
          needs_pro_referral?: boolean
          priority?: number
          search_tsv?: never
          seasonal_end_month?: number | null
          seasonal_start_month?: number | null
          source_url?: string | null
          target_role?: string
          target_state?: string
          weight?: number
        }
        Relationships: []
      }
      alma_feedback: {
        Row: {
          conversation_id: string
          created_at: string
          id: string
          user_id: string
          value: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          id?: string
          user_id: string
          value: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          id?: string
          user_id?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "alma_feedback_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "alma_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      alma_journal_shown: {
        Row: {
          acted_at: string | null
          created_at: string
          id: string
          rule_key: string
          shown_on: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acted_at?: string | null
          created_at?: string
          id?: string
          rule_key: string
          shown_on?: string
          user_id: string
        }
        Update: {
          acted_at?: string | null
          created_at?: string
          id?: string
          rule_key?: string
          shown_on?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alma_journal_shown_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "alma_journal_shown_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alma_journal_shown_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alma_journal_shown_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alma_journal_shown_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      alma_mood_views: {
        Row: {
          created_at: string
          id: string
          mood: string
          mood_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mood: string
          mood_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          mood?: string
          mood_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alma_mood_views_mood_id_fkey"
            columns: ["mood_id"]
            isOneToOne: false
            referencedRelation: "alma_moods"
            referencedColumns: ["id"]
          },
        ]
      }
      alma_moods: {
        Row: {
          active: boolean
          content: string
          created_at: string
          id: string
          mood: string
          season: string | null
          time_of_day: string | null
          weather_condition: string | null
          weight: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          content: string
          created_at?: string
          id?: string
          mood: string
          season?: string | null
          time_of_day?: string | null
          weather_condition?: string | null
          weight?: number
        }
        Update: {
          active?: boolean
          content?: string
          created_at?: string
          id?: string
          mood?: string
          season?: string | null
          time_of_day?: string | null
          weather_condition?: string | null
          weight?: number
        }
        Relationships: []
      }
      alma_replay_runs: {
        Row: {
          created_at: string
          failed: number
          id: string
          passed: number
          results: NonNullable<Json>
          run_by: string
          total: number
          version: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          failed?: number
          id?: string
          passed?: number
          results?: NonNullable<Json>
          run_by: string
          total?: number
          version?: string | null
        }
        Update: {
          created_at?: string
          failed?: number
          id?: string
          passed?: number
          results?: NonNullable<Json>
          run_by?: string
          total?: number
          version?: string | null
        }
        Relationships: []
      }
      alma_weather_cache: {
        Row: {
          condition: string
          fetched_at: string
          id: string
          temperature: number | null
          zone_key: string
        }
        ComputedFields: never
        Insert: {
          condition: string
          fetched_at?: string
          id?: string
          temperature?: number | null
          zone_key: string
        }
        Update: {
          condition?: string
          fetched_at?: string
          id?: string
          temperature?: number | null
          zone_key?: string
        }
        Relationships: []
      }
      alma_whisper_history: {
        Row: {
          action_taken: string | null
          dismissed_reason: string | null
          emitted_at: string
          id: string
          metadata: Json | null
          session_id: string | null
          surface: string
          user_id: string
          whisper_type: string
        }
        ComputedFields: never
        Insert: {
          action_taken?: string | null
          dismissed_reason?: string | null
          emitted_at?: string
          id?: string
          metadata?: Json | null
          session_id?: string | null
          surface: string
          user_id: string
          whisper_type: string
        }
        Update: {
          action_taken?: string | null
          dismissed_reason?: string | null
          emitted_at?: string
          id?: string
          metadata?: Json | null
          session_id?: string | null
          surface?: string
          user_id?: string
          whisper_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "alma_whisper_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "alma_whisper_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alma_whisper_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alma_whisper_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alma_whisper_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      analysis_requests: {
        Row: {
          admin_notes: string | null
          city_context: string | null
          created_at: string
          delivered_at: string | null
          delivered_url: string | null
          details: string | null
          email: string | null
          id: string
          ip_hash: string | null
          request_type: Database["public"]["Enums"]["analysis_request_type"]
          status: Database["public"]["Enums"]["analysis_request_status"]
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          city_context?: string | null
          created_at?: string
          delivered_at?: string | null
          delivered_url?: string | null
          details?: string | null
          email?: string | null
          id?: string
          ip_hash?: string | null
          request_type: Database["public"]["Enums"]["analysis_request_type"]
          status?: Database["public"]["Enums"]["analysis_request_status"]
          subject: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          city_context?: string | null
          created_at?: string
          delivered_at?: string | null
          delivered_url?: string | null
          details?: string | null
          email?: string | null
          id?: string
          ip_hash?: string | null
          request_type?: Database["public"]["Enums"]["analysis_request_type"]
          status?: Database["public"]["Enums"]["analysis_request_status"]
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          created_at: string | null
          event_type: string
          id: string
          metadata: Json | null
          source: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          event_type: string
          id?: string
          metadata?: Json | null
          source?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          event_type?: string
          id?: string
          metadata?: Json | null
          source?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      animal_associations: {
        Row: {
          address: string | null
          adoption_url: string | null
          association_type: string
          city: string
          consent_email_resend_id: string | null
          consent_email_sent_to: string | null
          consent_granted_at: string | null
          consent_note: string | null
          consent_requested_at: string | null
          consent_status: string
          contact_email: string | null
          contact_page_url: string | null
          created_at: string
          departement_code: string
          description: string
          donation_url: string | null
          facebook_url: string | null
          founded_year: number | null
          id: string
          instagram_url: string | null
          internal_note: string | null
          key_figures: NonNullable<Json>
          legal_form: string | null
          logo_url: string | null
          name: string
          needs: string[]
          needs_details: NonNullable<Json>
          photo_credit: string | null
          photos: NonNullable<Json>
          postal_code: string | null
          press: NonNullable<Json>
          rna: string | null
          siren: string | null
          slug: string
          sources: NonNullable<Json>
          species: string[]
          status: string
          tagline: string | null
          updated_at: string
          verified_at: string
          volunteer_url: string | null
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          adoption_url?: string | null
          association_type: string
          city: string
          consent_email_resend_id?: string | null
          consent_email_sent_to?: string | null
          consent_granted_at?: string | null
          consent_note?: string | null
          consent_requested_at?: string | null
          consent_status?: string
          contact_email?: string | null
          contact_page_url?: string | null
          created_at?: string
          departement_code: string
          description: string
          donation_url?: string | null
          facebook_url?: string | null
          founded_year?: number | null
          id?: string
          instagram_url?: string | null
          internal_note?: string | null
          key_figures?: NonNullable<Json>
          legal_form?: string | null
          logo_url?: string | null
          name: string
          needs?: string[]
          needs_details?: NonNullable<Json>
          photo_credit?: string | null
          photos?: NonNullable<Json>
          postal_code?: string | null
          press?: NonNullable<Json>
          rna?: string | null
          siren?: string | null
          slug: string
          sources?: NonNullable<Json>
          species?: string[]
          status?: string
          tagline?: string | null
          updated_at?: string
          verified_at: string
          volunteer_url?: string | null
          website_url?: string | null
        }
        Update: {
          address?: string | null
          adoption_url?: string | null
          association_type?: string
          city?: string
          consent_email_resend_id?: string | null
          consent_email_sent_to?: string | null
          consent_granted_at?: string | null
          consent_note?: string | null
          consent_requested_at?: string | null
          consent_status?: string
          contact_email?: string | null
          contact_page_url?: string | null
          created_at?: string
          departement_code?: string
          description?: string
          donation_url?: string | null
          facebook_url?: string | null
          founded_year?: number | null
          id?: string
          instagram_url?: string | null
          internal_note?: string | null
          key_figures?: NonNullable<Json>
          legal_form?: string | null
          logo_url?: string | null
          name?: string
          needs?: string[]
          needs_details?: NonNullable<Json>
          photo_credit?: string | null
          photos?: NonNullable<Json>
          postal_code?: string | null
          press?: NonNullable<Json>
          rna?: string | null
          siren?: string | null
          slug?: string
          sources?: NonNullable<Json>
          species?: string[]
          status?: string
          tagline?: string | null
          updated_at?: string
          verified_at?: string
          volunteer_url?: string | null
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "animal_associations_departement_code_fkey"
            columns: ["departement_code"]
            isOneToOne: false
            referencedRelation: "departements"
            referencedColumns: ["code"]
          },
        ]
      }
      anon_insert_throttle: {
        Row: {
          bucket_minute: string
          count: number
          table_name: string
        }
        ComputedFields: never
        Insert: {
          bucket_minute: string
          count?: number
          table_name: string
        }
        Update: {
          bucket_minute?: string
          count?: number
          table_name?: string
        }
        Relationships: []
      }
      application_action_tokens: {
        Row: {
          action: string
          application_id: string
          created_at: string
          expires_at: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          application_id: string
          created_at?: string
          expires_at?: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          action?: string
          application_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "application_action_tokens_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      applications: {
        Row: {
          created_at: string
          decline_reason: string | null
          decline_variant: number | null
          declined_at: string | null
          guide_read_at: string | null
          id: string
          message: string | null
          pricing_flag: boolean
          sit_id: string
          sitter_id: string
          status: Database["public"]["Enums"]["application_status"]
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decline_reason?: string | null
          decline_variant?: number | null
          declined_at?: string | null
          guide_read_at?: string | null
          id?: string
          message?: string | null
          pricing_flag?: boolean
          sit_id: string
          sitter_id: string
          status?: Database["public"]["Enums"]["application_status"]
          viewed_at?: string | null
        }
        Update: {
          created_at?: string
          decline_reason?: string | null
          decline_variant?: number | null
          declined_at?: string | null
          guide_read_at?: string | null
          id?: string
          message?: string | null
          pricing_flag?: boolean
          sit_id?: string
          sitter_id?: string
          status?: Database["public"]["Enums"]["application_status"]
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "applications_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "applications_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      article_refresh_logs: {
        Row: {
          admin_id: string | null
          after_content_hash: string | null
          applied: boolean
          article_id: string
          before_content_hash: string
          changes_count: number | null
          created_at: string
          dry_run: boolean
          error_message: string | null
          gemini_model: string | null
          id: string
          input_tokens: number | null
          noindex_after: boolean | null
          output_tokens: number | null
          removed_patterns: Json | null
          triggered_at: string
          warnings: Json | null
        }
        ComputedFields: never
        Insert: {
          admin_id?: string | null
          after_content_hash?: string | null
          applied?: boolean
          article_id: string
          before_content_hash: string
          changes_count?: number | null
          created_at?: string
          dry_run?: boolean
          error_message?: string | null
          gemini_model?: string | null
          id?: string
          input_tokens?: number | null
          noindex_after?: boolean | null
          output_tokens?: number | null
          removed_patterns?: Json | null
          triggered_at?: string
          warnings?: Json | null
        }
        Update: {
          admin_id?: string | null
          after_content_hash?: string | null
          applied?: boolean
          article_id?: string
          before_content_hash?: string
          changes_count?: number | null
          created_at?: string
          dry_run?: boolean
          error_message?: string | null
          gemini_model?: string | null
          id?: string
          input_tokens?: number | null
          noindex_after?: boolean | null
          output_tokens?: number | null
          removed_patterns?: Json | null
          triggered_at?: string
          warnings?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "article_refresh_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "article_refresh_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_refresh_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_refresh_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "article_refresh_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "article_refresh_logs_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "articles"
            referencedColumns: ["id"]
          },
        ]
      }
      articles: {
        Row: {
          admin_notes: string | null
          author_name: string
          canonical_url: string | null
          category: string
          city: string | null
          content: string
          content_updated_at: string | null
          cover_image_url: string | null
          cover_image_url_backup: string | null
          created_at: string
          excerpt: string
          hero_image_alt: string | null
          id: string
          internal_links: Json | null
          meta_description: string | null
          meta_title: string | null
          noindex: boolean | null
          published: boolean
          published_at: string | null
          region: string | null
          related_breed: string | null
          related_city: string | null
          search_tsv: unknown
          seo_dirty_at: string | null
          slug: string
          tags: string[] | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          author_name?: string
          canonical_url?: string | null
          category?: string
          city?: string | null
          content?: string
          content_updated_at?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string
          excerpt?: string
          hero_image_alt?: string | null
          id?: string
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: never
          seo_dirty_at?: string | null
          slug: string
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          author_name?: string
          canonical_url?: string | null
          category?: string
          city?: string | null
          content?: string
          content_updated_at?: string | null
          cover_image_url?: string | null
          cover_image_url_backup?: string | null
          created_at?: string
          excerpt?: string
          hero_image_alt?: string | null
          id?: string
          internal_links?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          noindex?: boolean | null
          published?: boolean
          published_at?: string | null
          region?: string | null
          related_breed?: string | null
          related_city?: string | null
          search_tsv?: never
          seo_dirty_at?: string | null
          slug?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      articles_content_backup: {
        Row: {
          backed_up_at: string
          content: string | null
          id: string | null
          reason: string | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string
          content?: string | null
          id?: string | null
          reason?: string | null
          slug?: string | null
        }
        Update: {
          backed_up_at?: string
          content?: string | null
          id?: string | null
          reason?: string | null
          slug?: string | null
        }
        Relationships: []
      }
      backup_qualite_20260908: {
        Row: {
          champ: string | null
          sauvegarde_le: string | null
          slug: string | null
          source_table: string | null
          valeur: string | null
        }
        ComputedFields: never
        Insert: {
          champ?: string | null
          sauvegarde_le?: string | null
          slug?: string | null
          source_table?: string | null
          valeur?: string | null
        }
        Update: {
          champ?: string | null
          sauvegarde_le?: string | null
          slug?: string | null
          source_table?: string | null
          valeur?: string | null
        }
        Relationships: []
      }
      backup_sourcage_20260914: {
        Row: {
          champ: string
          id: number
          row_id: string
          sauvegarde_le: string
          source_table: string
          valeur_origine: string | null
        }
        ComputedFields: never
        Insert: {
          champ: string
          id?: number
          row_id: string
          sauvegarde_le?: string
          source_table: string
          valeur_origine?: string | null
        }
        Update: {
          champ?: string
          id?: number
          row_id?: string
          sauvegarde_le?: string
          source_table?: string
          valeur_origine?: string | null
        }
        Relationships: []
      }
      badge_attributions: {
        Row: {
          badge_id: string
          created_at: string | null
          giver_id: string | null
          id: string
          is_manual: boolean | null
          mission_id: string | null
          sit_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          badge_id: string
          created_at?: string | null
          giver_id?: string | null
          id?: string
          is_manual?: boolean | null
          mission_id?: string | null
          sit_id?: string | null
          user_id: string
        }
        Update: {
          badge_id?: string
          created_at?: string | null
          giver_id?: string | null
          id?: string
          is_manual?: boolean | null
          mission_id?: string | null
          sit_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "badge_attributions_giver_id_fkey"
            columns: ["giver_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "badge_attributions_giver_id_fkey"
            columns: ["giver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_giver_id_fkey"
            columns: ["giver_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_giver_id_fkey"
            columns: ["giver_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_giver_id_fkey"
            columns: ["giver_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "badge_attributions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_entraide_proofs"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "badge_attributions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "badge_attributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      blocked_users: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
          id?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      breed_profiles: {
        Row: {
          alimentation: string
          breed: string
          compatibility: string
          difficulty_level: string
          exercise_needs: string
          generated_at: string
          grooming: string
          health_notes: string
          id: string
          ideal_for: string
          image_alt: string | null
          image_credit: string | null
          image_url: string | null
          rich_content: string | null
          sitter_tips: string
          species: string
          stranger_behavior: string
          temperament: string
        }
        ComputedFields: never
        Insert: {
          alimentation?: string
          breed: string
          compatibility?: string
          difficulty_level?: string
          exercise_needs?: string
          generated_at?: string
          grooming?: string
          health_notes?: string
          id?: string
          ideal_for?: string
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string
          species: string
          stranger_behavior?: string
          temperament?: string
        }
        Update: {
          alimentation?: string
          breed?: string
          compatibility?: string
          difficulty_level?: string
          exercise_needs?: string
          generated_at?: string
          grooming?: string
          health_notes?: string
          id?: string
          ideal_for?: string
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string
          species?: string
          stranger_behavior?: string
          temperament?: string
        }
        Relationships: []
      }
      breed_profiles_archive: {
        Row: {
          alimentation: string
          archive_reason: string | null
          archived_at: string
          breed: string
          compatibility: string
          difficulty_level: string
          exercise_needs: string
          generated_at: string
          grooming: string
          health_notes: string
          id: string
          ideal_for: string
          image_alt: string | null
          image_credit: string | null
          image_url: string | null
          rich_content: string | null
          sitter_tips: string
          species: string
          stranger_behavior: string
          temperament: string
        }
        ComputedFields: never
        Insert: {
          alimentation?: string
          archive_reason?: string | null
          archived_at?: string
          breed: string
          compatibility?: string
          difficulty_level?: string
          exercise_needs?: string
          generated_at?: string
          grooming?: string
          health_notes?: string
          id?: string
          ideal_for?: string
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string
          species: string
          stranger_behavior?: string
          temperament?: string
        }
        Update: {
          alimentation?: string
          archive_reason?: string | null
          archived_at?: string
          breed?: string
          compatibility?: string
          difficulty_level?: string
          exercise_needs?: string
          generated_at?: string
          grooming?: string
          health_notes?: string
          id?: string
          ideal_for?: string
          image_alt?: string | null
          image_credit?: string | null
          image_url?: string | null
          rich_content?: string | null
          sitter_tips?: string
          species?: string
          stranger_behavior?: string
          temperament?: string
        }
        Relationships: []
      }
      city_guide_places: {
        Row: {
          address: string
          category: Database["public"]["Enums"]["guide_place_category"]
          city_guide_id: string
          created_at: string
          description: string
          distance_km: number | null
          dogs_welcome: boolean
          google_place_id: string | null
          google_rating: number | null
          google_rating_attempted_at: string | null
          google_rating_count: number | null
          id: string
          latitude: number | null
          leash_required: boolean | null
          longitude: number | null
          name: string
          photo_url: string | null
          place_kind: string | null
          source_url: string | null
          tips: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string
          category: Database["public"]["Enums"]["guide_place_category"]
          city_guide_id: string
          created_at?: string
          description?: string
          distance_km?: number | null
          dogs_welcome?: boolean
          google_place_id?: string | null
          google_rating?: number | null
          google_rating_attempted_at?: string | null
          google_rating_count?: number | null
          id?: string
          latitude?: number | null
          leash_required?: boolean | null
          longitude?: number | null
          name: string
          photo_url?: string | null
          place_kind?: string | null
          source_url?: string | null
          tips?: string | null
          verified_at?: string | null
        }
        Update: {
          address?: string
          category?: Database["public"]["Enums"]["guide_place_category"]
          city_guide_id?: string
          created_at?: string
          description?: string
          distance_km?: number | null
          dogs_welcome?: boolean
          google_place_id?: string | null
          google_rating?: number | null
          google_rating_attempted_at?: string | null
          google_rating_count?: number | null
          id?: string
          latitude?: number | null
          leash_required?: boolean | null
          longitude?: number | null
          name?: string
          photo_url?: string | null
          place_kind?: string | null
          source_url?: string | null
          tips?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "city_guide_places_city_guide_id_fkey"
            columns: ["city_guide_id"]
            isOneToOne: false
            referencedRelation: "city_guides"
            referencedColumns: ["id"]
          },
        ]
      }
      city_guide_places_archive: {
        Row: {
          address: string
          archive_reason: string | null
          archived_at: string
          category: Database["public"]["Enums"]["guide_place_category"]
          city_guide_id: string
          created_at: string
          description: string
          dogs_welcome: boolean
          google_place_id: string | null
          google_rating: number | null
          id: string
          latitude: number | null
          leash_required: boolean | null
          longitude: number | null
          name: string
          photo_url: string | null
          tips: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string
          archive_reason?: string | null
          archived_at?: string
          category: Database["public"]["Enums"]["guide_place_category"]
          city_guide_id: string
          created_at?: string
          description?: string
          dogs_welcome?: boolean
          google_place_id?: string | null
          google_rating?: number | null
          id?: string
          latitude?: number | null
          leash_required?: boolean | null
          longitude?: number | null
          name: string
          photo_url?: string | null
          tips?: string | null
        }
        Update: {
          address?: string
          archive_reason?: string | null
          archived_at?: string
          category?: Database["public"]["Enums"]["guide_place_category"]
          city_guide_id?: string
          created_at?: string
          description?: string
          dogs_welcome?: boolean
          google_place_id?: string | null
          google_rating?: number | null
          id?: string
          latitude?: number | null
          leash_required?: boolean | null
          longitude?: number | null
          name?: string
          photo_url?: string | null
          tips?: string | null
        }
        Relationships: []
      }
      city_guide_places_guide1_backup: {
        Row: {
          city_guide_id: string
          id: string
          row_data: NonNullable<Json>
          saved_at: string
        }
        ComputedFields: never
        Insert: {
          city_guide_id: string
          id: string
          row_data: NonNullable<Json>
          saved_at?: string
        }
        Update: {
          city_guide_id?: string
          id?: string
          row_data?: NonNullable<Json>
          saved_at?: string
        }
        Relationships: []
      }
      city_guides: {
        Row: {
          city: string
          country: string
          created_at: string
          department: string
          generated_at: string
          id: string
          ideal_for: string
          intro: string
          latitude: number | null
          leash_rule: string | null
          leash_rule_source: string | null
          longitude: number | null
          osm_enrich_attempted_at: string | null
          osm_enrich_last_result: string | null
          pipeline_lock_until: string | null
          places_source_attempted_at: string | null
          places_source_passes: number
          places_source_report: Json | null
          places_source_result: string | null
          places_sourced_at: string | null
          postal_code: string
          publish_when_sourced: boolean
          published: boolean
          seo_dirty_at: string | null
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city: string
          country?: string
          created_at?: string
          department?: string
          generated_at?: string
          id?: string
          ideal_for?: string
          intro?: string
          latitude?: number | null
          leash_rule?: string | null
          leash_rule_source?: string | null
          longitude?: number | null
          osm_enrich_attempted_at?: string | null
          osm_enrich_last_result?: string | null
          pipeline_lock_until?: string | null
          places_source_attempted_at?: string | null
          places_source_passes?: number
          places_source_report?: Json | null
          places_source_result?: string | null
          places_sourced_at?: string | null
          postal_code?: string
          publish_when_sourced?: boolean
          published?: boolean
          seo_dirty_at?: string | null
          slug: string
          updated_at?: string
        }
        Update: {
          city?: string
          country?: string
          created_at?: string
          department?: string
          generated_at?: string
          id?: string
          ideal_for?: string
          intro?: string
          latitude?: number | null
          leash_rule?: string | null
          leash_rule_source?: string | null
          longitude?: number | null
          osm_enrich_attempted_at?: string | null
          osm_enrich_last_result?: string | null
          pipeline_lock_until?: string | null
          places_source_attempted_at?: string | null
          places_source_passes?: number
          places_source_report?: Json | null
          places_source_result?: string | null
          places_sourced_at?: string | null
          postal_code?: string
          publish_when_sourced?: boolean
          published?: boolean
          seo_dirty_at?: string | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      city_guides_guide1_backup: {
        Row: {
          id: string
          osm_requests: Json | null
          row_data: NonNullable<Json>
          saved_at: string
        }
        ComputedFields: never
        Insert: {
          id: string
          osm_requests?: Json | null
          row_data: NonNullable<Json>
          saved_at?: string
        }
        Update: {
          id?: string
          osm_requests?: Json | null
          row_data?: NonNullable<Json>
          saved_at?: string
        }
        Relationships: []
      }
      community_answer_votes: {
        Row: {
          answer_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          answer_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_answer_votes_answer_id_fkey"
            columns: ["answer_id"]
            isOneToOne: false
            referencedRelation: "community_answers"
            referencedColumns: ["id"]
          },
        ]
      }
      community_answers: {
        Row: {
          author_id: string
          body: string
          created_at: string
          helpful_count: number
          id: string
          is_author_pick: boolean
          is_hidden: boolean
          parent_answer_id: string | null
          question_id: string
          reports_count: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          helpful_count?: number
          id?: string
          is_author_pick?: boolean
          is_hidden?: boolean
          parent_answer_id?: string | null
          question_id: string
          reports_count?: number
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          helpful_count?: number
          id?: string
          is_author_pick?: boolean
          is_hidden?: boolean
          parent_answer_id?: string | null
          question_id?: string
          reports_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_answers_parent_answer_id_fkey"
            columns: ["parent_answer_id"]
            isOneToOne: false
            referencedRelation: "community_answers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "community_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      community_questions: {
        Row: {
          accepted_answer_id: string | null
          answers_count: number
          author_id: string
          body: string
          category: Database["public"]["Enums"]["community_question_category"]
          city: string | null
          created_at: string
          helpful_count: number
          id: string
          is_hidden: boolean
          is_pinned: boolean
          latitude: number | null
          longitude: number | null
          reports_count: number
          status: Database["public"]["Enums"]["community_question_status"]
          tags: string[]
          title: string
          updated_at: string
          views_count: number
        }
        ComputedFields: never
        Insert: {
          accepted_answer_id?: string | null
          answers_count?: number
          author_id: string
          body?: string
          category: Database["public"]["Enums"]["community_question_category"]
          city?: string | null
          created_at?: string
          helpful_count?: number
          id?: string
          is_hidden?: boolean
          is_pinned?: boolean
          latitude?: number | null
          longitude?: number | null
          reports_count?: number
          status?: Database["public"]["Enums"]["community_question_status"]
          tags?: string[]
          title: string
          updated_at?: string
          views_count?: number
        }
        Update: {
          accepted_answer_id?: string | null
          answers_count?: number
          author_id?: string
          body?: string
          category?: Database["public"]["Enums"]["community_question_category"]
          city?: string | null
          created_at?: string
          helpful_count?: number
          id?: string
          is_hidden?: boolean
          is_pinned?: boolean
          latitude?: number | null
          longitude?: number | null
          reports_count?: number
          status?: Database["public"]["Enums"]["community_question_status"]
          tags?: string[]
          title?: string
          updated_at?: string
          views_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "fk_accepted_answer"
            columns: ["accepted_answer_id"]
            isOneToOne: false
            referencedRelation: "community_answers"
            referencedColumns: ["id"]
          },
        ]
      }
      community_reports: {
        Row: {
          created_at: string
          id: string
          item_id: string
          item_type: string
          reason: string | null
          reporter_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          item_type: string
          reason?: string | null
          reporter_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          item_type?: string
          reason?: string | null
          reporter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "community_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      competences_validees: {
        Row: {
          categorie: string
          created_at: string | null
          id: string
          label: string
          usage_count: number | null
        }
        ComputedFields: never
        Insert: {
          categorie: string
          created_at?: string | null
          id?: string
          label: string
          usage_count?: number | null
        }
        Update: {
          categorie?: string
          created_at?: string | null
          id?: string
          label?: string
          usage_count?: number | null
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          admin_notes: string | null
          assigned_to: string | null
          created_at: string
          email: string
          id: string
          message: string
          name: string
          resolved_at: string | null
          source: string | null
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          assigned_to?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          resolved_at?: string | null
          source?: string | null
          status?: string
          subject?: string
        }
        Update: {
          admin_notes?: string | null
          assigned_to?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          resolved_at?: string | null
          source?: string | null
          status?: string
          subject?: string
        }
        Relationships: []
      }
      content_defect_test_cases: {
        Row: {
          created_at: string
          doit_matcher: boolean
          id: number
          origine: string | null
          regle_attendue: string
          texte: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doit_matcher: boolean
          id?: number
          origine?: string | null
          regle_attendue: string
          texte: string
        }
        Update: {
          created_at?: string
          doit_matcher?: boolean
          id?: number
          origine?: string | null
          regle_attendue?: string
          texte?: string
        }
        Relationships: []
      }
      content_freeze: {
        Row: {
          created_at: string
          frozen_until: string
          reason: string | null
          slug: string
          source_table: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          frozen_until: string
          reason?: string | null
          slug: string
          source_table?: string
        }
        Update: {
          created_at?: string
          frozen_until?: string
          reason?: string | null
          slug?: string
          source_table?: string
        }
        Relationships: []
      }
      content_quality_alerts: {
        Row: {
          article_id: string
          detected_at: string
          excerpt: string
          id: number
          resolved_at: string | null
          rule_code: string
          slug: string
          source_table: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          detected_at?: string
          excerpt: string
          id?: number
          resolved_at?: string | null
          rule_code: string
          slug: string
          source_table?: string
        }
        Update: {
          article_id?: string
          detected_at?: string
          excerpt?: string
          id?: number
          resolved_at?: string | null
          rule_code?: string
          slug?: string
          source_table?: string
        }
        Relationships: []
      }
      conversations: {
        Row: {
          archived_by: string[] | null
          context_type:
            | Database["public"]["Enums"]["conversation_context"]
            | null
          created_at: string
          first_message_sent: boolean
          id: string
          last_message_at: string | null
          owner_id: string
          reminder_sent_at: string | null
          sit_id: string | null
          sitter_id: string
          small_mission_id: string | null
          unread_reminder_sent_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_by?: string[] | null
          context_type?:
            | Database["public"]["Enums"]["conversation_context"]
            | null
          created_at?: string
          first_message_sent?: boolean
          id?: string
          last_message_at?: string | null
          owner_id: string
          reminder_sent_at?: string | null
          sit_id?: string | null
          sitter_id: string
          small_mission_id?: string | null
          unread_reminder_sent_at?: string | null
          updated_at?: string
        }
        Update: {
          archived_by?: string[] | null
          context_type?:
            | Database["public"]["Enums"]["conversation_context"]
            | null
          created_at?: string
          first_message_sent?: boolean
          id?: string
          last_message_at?: string | null
          owner_id?: string
          reminder_sent_at?: string | null
          sit_id?: string | null
          sitter_id?: string
          small_mission_id?: string | null
          unread_reminder_sent_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "conversations_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "conversations_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "conversations_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "conversations_small_mission_id_fkey"
            columns: ["small_mission_id"]
            isOneToOne: false
            referencedRelation: "public_entraide_proofs"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "conversations_small_mission_id_fkey"
            columns: ["small_mission_id"]
            isOneToOne: false
            referencedRelation: "public_small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_small_mission_id_fkey"
            columns: ["small_mission_id"]
            isOneToOne: false
            referencedRelation: "small_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      cron_run_log: {
        Row: {
          edge_name: string
          error_message: string | null
          finished_at: string | null
          id: string
          metrics: NonNullable<Json>
          started_at: string
          status: string | null
        }
        ComputedFields: never
        Insert: {
          edge_name: string
          error_message?: string | null
          finished_at?: string | null
          id?: string
          metrics?: NonNullable<Json>
          started_at?: string
          status?: string | null
        }
        Update: {
          edge_name?: string
          error_message?: string | null
          finished_at?: string | null
          id?: string
          metrics?: NonNullable<Json>
          started_at?: string
          status?: string | null
        }
        Relationships: []
      }
      departements: {
        Row: {
          code: string
          code_region: string
          created_at: string
          nom: string
          nom_region: string
        }
        ComputedFields: never
        Insert: {
          code: string
          code_region: string
          created_at?: string
          nom: string
          nom_region: string
        }
        Update: {
          code?: string
          code_region?: string
          created_at?: string
          nom?: string
          nom_region?: string
        }
        Relationships: []
      }
      departure_tokens: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          profile_id: string
          revoked_at: string | null
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          profile_id: string
          revoked_at?: string | null
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          profile_id?: string
          revoked_at?: string | null
          token?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "departure_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "departure_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "departure_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "departure_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "departure_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      deploy_fingerprints: {
        Row: {
          fingerprint: string
          first_seen_at: string
          id: string
          last_seen_at: string
          marked_at: string | null
          marked_rows: number | null
          seen_count: number
        }
        ComputedFields: never
        Insert: {
          fingerprint: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          marked_at?: string | null
          marked_rows?: number | null
          seen_count?: number
        }
        Update: {
          fingerprint?: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          marked_at?: string | null
          marked_rows?: number | null
          seen_count?: number
        }
        Relationships: []
      }
      email_campaign_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          mission_id: string | null
          path: string | null
          user_id: string | null
          utm_campaign: string
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          mission_id?: string | null
          path?: string | null
          user_id?: string | null
          utm_campaign: string
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          mission_id?: string | null
          path?: string | null
          user_id?: string | null
          utm_campaign?: string
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      email_cap_bypass_log: {
        Row: {
          category: string | null
          created_at: string
          defer_reason: string | null
          id: string
          recipient_email: string
          scheduled_for: string | null
          template_name: string
          ttl_deadline: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          defer_reason?: string | null
          id?: string
          recipient_email: string
          scheduled_for?: string | null
          template_name: string
          ttl_deadline?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          defer_reason?: string | null
          id?: string
          recipient_email?: string
          scheduled_for?: string | null
          template_name?: string
          ttl_deadline?: string | null
        }
        Relationships: []
      }
      email_deep_link_tokens: {
        Row: {
          consumed_at: string | null
          conversation_id: string | null
          created_at: string
          expires_at: string
          id: string
          message_id: string | null
          target_path: string
          template_name: string | null
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consumed_at?: string | null
          conversation_id?: string | null
          created_at?: string
          expires_at: string
          id?: string
          message_id?: string | null
          target_path: string
          template_name?: string | null
          token: string
          user_id: string
        }
        Update: {
          consumed_at?: string | null
          conversation_id?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          message_id?: string | null
          target_path?: string
          template_name?: string | null
          token?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_deep_link_tokens_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      email_deferred_queue: {
        Row: {
          attempts: number
          created_at: string
          defer_reason: string
          first_enqueued_at: string
          id: string
          idempotency_key: string | null
          last_attempt_at: string | null
          last_error: string | null
          recipient_email: string
          scheduled_for: string
          status: string
          template_data: NonNullable<Json>
          template_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          defer_reason: string
          first_enqueued_at?: string
          id?: string
          idempotency_key?: string | null
          last_attempt_at?: string | null
          last_error?: string | null
          recipient_email: string
          scheduled_for: string
          status?: string
          template_data?: NonNullable<Json>
          template_name: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          defer_reason?: string
          first_enqueued_at?: string
          id?: string
          idempotency_key?: string | null
          last_attempt_at?: string | null
          last_error?: string | null
          recipient_email?: string
          scheduled_for?: string
          status?: string
          template_data?: NonNullable<Json>
          template_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_delivery_snapshots: {
        Row: {
          bounce_rate: number
          breaches: NonNullable<Json>
          click_rate: number
          complaint_rate: number
          created_at: string
          id: string
          open_rate: number
          per_template: NonNullable<Json>
          snapshot_date: string
          total_bounced: number
          total_clicked: number
          total_complained: number
          total_delivered: number
          total_opened: number
          total_sent: number
          window_days: number
        }
        ComputedFields: never
        Insert: {
          bounce_rate?: number
          breaches?: NonNullable<Json>
          click_rate?: number
          complaint_rate?: number
          created_at?: string
          id?: string
          open_rate?: number
          per_template?: NonNullable<Json>
          snapshot_date: string
          total_bounced?: number
          total_clicked?: number
          total_complained?: number
          total_delivered?: number
          total_opened?: number
          total_sent?: number
          window_days: number
        }
        Update: {
          bounce_rate?: number
          breaches?: NonNullable<Json>
          click_rate?: number
          complaint_rate?: number
          created_at?: string
          id?: string
          open_rate?: number
          per_template?: NonNullable<Json>
          snapshot_date?: string
          total_bounced?: number
          total_clicked?: number
          total_complained?: number
          total_delivered?: number
          total_opened?: number
          total_sent?: number
          window_days?: number
        }
        Relationships: []
      }
      email_delivery_thresholds: {
        Row: {
          alert_enabled: boolean
          alert_recipient: string | null
          bounce_pct_max: number
          complaint_pct_max: number
          id: number
          min_sends: number
          open_pct_min: number
          updated_at: string
          window_days: number
        }
        ComputedFields: never
        Insert: {
          alert_enabled?: boolean
          alert_recipient?: string | null
          bounce_pct_max?: number
          complaint_pct_max?: number
          id?: number
          min_sends?: number
          open_pct_min?: number
          updated_at?: string
          window_days?: number
        }
        Update: {
          alert_enabled?: boolean
          alert_recipient?: string | null
          bounce_pct_max?: number
          complaint_pct_max?: number
          id?: number
          min_sends?: number
          open_pct_min?: number
          updated_at?: string
          window_days?: number
        }
        Relationships: []
      }
      email_engagement_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_prefix: string | null
          message_id: string
          target_url: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_prefix?: string | null
          message_id: string
          target_url?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_prefix?: string | null
          message_id?: string
          target_url?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      email_idempotency_hits: {
        Row: {
          created_at: string
          hit_type: string
          id: string
          idempotency_key: string
          metadata: Json | null
          recipient_email: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hit_type: string
          id?: string
          idempotency_key: string
          metadata?: Json | null
          recipient_email: string
          template_name: string
        }
        Update: {
          created_at?: string
          hit_type?: string
          id?: string
          idempotency_key?: string
          metadata?: Json | null
          recipient_email?: string
          template_name?: string
        }
        Relationships: []
      }
      email_preferences: {
        Row: {
          alert_emails: boolean
          created_at: string
          digest_emails: boolean
          mutual_aid_frequency: string
          nearby_daily_digest: boolean
          nearby_daily_radius_km: number
          new_mission_digest: boolean
          new_sit_digest: boolean
          product_emails: boolean
          sit_alert_frequency: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alert_emails?: boolean
          created_at?: string
          digest_emails?: boolean
          mutual_aid_frequency?: string
          nearby_daily_digest?: boolean
          nearby_daily_radius_km?: number
          new_mission_digest?: boolean
          new_sit_digest?: boolean
          product_emails?: boolean
          sit_alert_frequency?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          alert_emails?: boolean
          created_at?: string
          digest_emails?: boolean
          mutual_aid_frequency?: string
          nearby_daily_digest?: boolean
          nearby_daily_radius_km?: number
          new_mission_digest?: boolean
          new_sit_digest?: boolean
          product_emails?: boolean
          sit_alert_frequency?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          bounced_at: string | null
          click_count: number
          complained_at: string | null
          created_at: string
          delivered_at: string | null
          error_message: string | null
          first_clicked_at: string | null
          first_opened_at: string | null
          id: string
          last_clicked_at: string | null
          last_clicked_url: string | null
          last_opened_at: string | null
          message_id: string | null
          metadata: Json | null
          open_count: number
          recipient_email: string
          resend_id: string | null
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          bounced_at?: string | null
          click_count?: number
          complained_at?: string | null
          created_at?: string
          delivered_at?: string | null
          error_message?: string | null
          first_clicked_at?: string | null
          first_opened_at?: string | null
          id?: string
          last_clicked_at?: string | null
          last_clicked_url?: string | null
          last_opened_at?: string | null
          message_id?: string | null
          metadata?: Json | null
          open_count?: number
          recipient_email: string
          resend_id?: string | null
          status: string
          template_name: string
        }
        Update: {
          bounced_at?: string | null
          click_count?: number
          complained_at?: string | null
          created_at?: string
          delivered_at?: string | null
          error_message?: string | null
          first_clicked_at?: string | null
          first_opened_at?: string | null
          id?: string
          last_clicked_at?: string | null
          last_clicked_url?: string | null
          last_opened_at?: string | null
          message_id?: string | null
          metadata?: Json | null
          open_count?: number
          recipient_email?: string
          resend_id?: string | null
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          last_run_at: string | null
          mass_email_use_queue: boolean
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          last_run_at?: string | null
          mass_email_use_queue?: boolean
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          last_run_at?: string | null
          mass_email_use_queue?: boolean
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      emergency_sitter_profiles: {
        Row: {
          animal_types: string[]
          blocked_until: string | null
          created_at: string
          id: string
          interventions_count: number
          is_active: boolean
          radius_km: number
          refusal_count: number
          sms_alerts: boolean
          updated_at: string
          user_id: string
          weekly_availability: Json | null
        }
        ComputedFields: never
        Insert: {
          animal_types?: string[]
          blocked_until?: string | null
          created_at?: string
          id?: string
          interventions_count?: number
          is_active?: boolean
          radius_km?: number
          refusal_count?: number
          sms_alerts?: boolean
          updated_at?: string
          user_id: string
          weekly_availability?: Json | null
        }
        Update: {
          animal_types?: string[]
          blocked_until?: string | null
          created_at?: string
          id?: string
          interventions_count?: number
          is_active?: boolean
          radius_km?: number
          refusal_count?: number
          sms_alerts?: boolean
          updated_at?: string
          user_id?: string
          weekly_availability?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "emergency_sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "emergency_sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      error_logs: {
        Row: {
          admin_notes: string | null
          col_no: number | null
          context: Json | null
          created_at: string
          fingerprint: string
          first_seen_at: string
          fix_attempted_at: string | null
          fix_pr_url: string | null
          fix_requested_at: string | null
          fix_requested_by: string | null
          id: string
          last_seen_at: string
          line_no: number | null
          message: string
          occurrences: number
          resolved_at: string | null
          resolved_by: string | null
          severity: string
          source: string | null
          stack: string | null
          url: string | null
          user_agent: string | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          col_no?: number | null
          context?: Json | null
          created_at?: string
          fingerprint: string
          first_seen_at?: string
          fix_attempted_at?: string | null
          fix_pr_url?: string | null
          fix_requested_at?: string | null
          fix_requested_by?: string | null
          id?: string
          last_seen_at?: string
          line_no?: number | null
          message: string
          occurrences?: number
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          source?: string | null
          stack?: string | null
          url?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          col_no?: number | null
          context?: Json | null
          created_at?: string
          fingerprint?: string
          first_seen_at?: string
          fix_attempted_at?: string | null
          fix_pr_url?: string | null
          fix_requested_at?: string | null
          fix_requested_by?: string | null
          id?: string
          last_seen_at?: string
          line_no?: number | null
          message?: string
          occurrences?: number
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          source?: string | null
          stack?: string | null
          url?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      external_experiences: {
        Row: {
          admin_note: string | null
          animal_types: string
          city: string | null
          country: string | null
          created_at: string
          duration: string
          experience_date: string
          id: string
          platform_name: string
          screenshot_urls: string[]
          summary: string
          user_id: string | null
          verification_status: Database["public"]["Enums"]["verification_status"]
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          animal_types?: string
          city?: string | null
          country?: string | null
          created_at?: string
          duration?: string
          experience_date?: string
          id?: string
          platform_name?: string
          screenshot_urls?: string[]
          summary?: string
          user_id?: string | null
          verification_status?: Database["public"]["Enums"]["verification_status"]
        }
        Update: {
          admin_note?: string | null
          animal_types?: string
          city?: string | null
          country?: string | null
          created_at?: string
          duration?: string
          experience_date?: string
          id?: string
          platform_name?: string
          screenshot_urls?: string[]
          summary?: string
          user_id?: string | null
          verification_status?: Database["public"]["Enums"]["verification_status"]
        }
        Relationships: [
          {
            foreignKeyName: "external_experiences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "external_experiences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_experiences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_experiences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_experiences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      faq_entries: {
        Row: {
          answer: string
          category: string
          created_at: string
          id: string
          published: boolean
          question: string
          search_tsv: unknown
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          category?: string
          created_at?: string
          id?: string
          published?: boolean
          question: string
          search_tsv?: never
          sort_order?: number
          updated_at?: string
        }
        Update: {
          answer?: string
          category?: string
          created_at?: string
          id?: string
          published?: boolean
          question?: string
          search_tsv?: never
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          target_id: string
          target_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          target_id: string
          target_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          target_id?: string
          target_type?: string
          user_id?: string
        }
        Relationships: []
      }
      feature_flags: {
        Row: {
          applies_since: string | null
          description: string | null
          enabled: boolean
          key: string
          updated_at: string
          updated_by: string | null
          value_int: number | null
        }
        ComputedFields: never
        Insert: {
          applies_since?: string | null
          description?: string | null
          enabled?: boolean
          key: string
          updated_at?: string
          updated_by?: string | null
          value_int?: number | null
        }
        Update: {
          applies_since?: string | null
          description?: string | null
          enabled?: boolean
          key?: string
          updated_at?: string
          updated_by?: string | null
          value_int?: number | null
        }
        Relationships: []
      }
      garde_accords: {
        Row: {
          accepted: boolean
          accepted_at: string | null
          created_at: string
          declined: boolean
          declined_at: string | null
          document_content: Json | null
          document_hash: string | null
          garde_id: string
          id: string
          ip_address: string | null
          role: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted?: boolean
          accepted_at?: string | null
          created_at?: string
          declined?: boolean
          declined_at?: string | null
          document_content?: Json | null
          document_hash?: string | null
          garde_id: string
          id?: string
          ip_address?: string | null
          role?: string | null
          user_id: string
        }
        Update: {
          accepted?: boolean
          accepted_at?: string | null
          created_at?: string
          declined?: boolean
          declined_at?: string | null
          document_content?: Json | null
          document_hash?: string | null
          garde_id?: string
          id?: string
          ip_address?: string | null
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "garde_accords_garde_id_fkey"
            columns: ["garde_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "garde_accords_garde_id_fkey"
            columns: ["garde_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "garde_accords_garde_id_fkey"
            columns: ["garde_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "garde_accords_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "garde_accords_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "garde_accords_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "garde_accords_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "garde_accords_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      geocode_cache: {
        Row: {
          city_name: string
          created_at: string
          id: string
          lat: number
          lng: number
          normalized_name: string
        }
        ComputedFields: never
        Insert: {
          city_name: string
          created_at?: string
          id?: string
          lat: number
          lng: number
          normalized_name: string
        }
        Update: {
          city_name?: string
          created_at?: string
          id?: string
          lat?: number
          lng?: number
          normalized_name?: string
        }
        Relationships: []
      }
      geocode_quota: {
        Row: {
          bucket: string
          hits: number
          window_start: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          hits?: number
          window_start: string
        }
        Update: {
          bucket?: string
          hits?: number
          window_start?: string
        }
        Relationships: []
      }
      google_review_prompts: {
        Row: {
          acted_at: string | null
          action: string | null
          shown_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acted_at?: string | null
          action?: string | null
          shown_at?: string
          user_id: string
        }
        Update: {
          acted_at?: string | null
          action?: string | null
          shown_at?: string
          user_id?: string
        }
        Relationships: []
      }
      guide_osm_requests: {
        Row: {
          city_guide_id: string
          created_at: string
          dry_run: boolean
          elements: Json | null
          id: number
          mirror: number
          net_id: number | null
          outcome: string | null
          radius: number
          round: number
          statement: string
          status: string
          tries: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city_guide_id: string
          created_at?: string
          dry_run?: boolean
          elements?: Json | null
          id?: number
          mirror?: number
          net_id?: number | null
          outcome?: string | null
          radius: number
          round: number
          statement: string
          status?: string
          tries?: number
          updated_at?: string
        }
        Update: {
          city_guide_id?: string
          created_at?: string
          dry_run?: boolean
          elements?: Json | null
          id?: number
          mirror?: number
          net_id?: number | null
          outcome?: string | null
          radius?: number
          round?: number
          statement?: string
          status?: string
          tries?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guide_osm_requests_city_guide_id_fkey"
            columns: ["city_guide_id"]
            isOneToOne: false
            referencedRelation: "city_guides"
            referencedColumns: ["id"]
          },
        ]
      }
      guide_requests: {
        Row: {
          active_sits_count: number
          admin_notes: string | null
          auto_attempted_at: string | null
          auto_attempts: number
          city: string
          city_guide_id: string | null
          country: string | null
          created_at: string
          department: string | null
          first_requested_at: string
          id: string
          last_seen_at: string
          latitude: number | null
          longitude: number | null
          postal_code: string | null
          slug: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_sits_count?: number
          admin_notes?: string | null
          auto_attempted_at?: string | null
          auto_attempts?: number
          city: string
          city_guide_id?: string | null
          country?: string | null
          created_at?: string
          department?: string | null
          first_requested_at?: string
          id?: string
          last_seen_at?: string
          latitude?: number | null
          longitude?: number | null
          postal_code?: string | null
          slug: string
          status?: string
          updated_at?: string
        }
        Update: {
          active_sits_count?: number
          admin_notes?: string | null
          auto_attempted_at?: string | null
          auto_attempts?: number
          city?: string
          city_guide_id?: string | null
          country?: string | null
          created_at?: string
          department?: string | null
          first_requested_at?: string
          id?: string
          last_seen_at?: string
          latitude?: number | null
          longitude?: number | null
          postal_code?: string | null
          slug?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      helps_line_tokens: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          profile_id: string
          revoked_at: string | null
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          profile_id: string
          revoked_at?: string | null
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          profile_id?: string
          revoked_at?: string | null
          token?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "helps_line_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "helps_line_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "helps_line_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "helps_line_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "helps_line_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      hero_weights: {
        Row: {
          id: number
          updated_at: string
          updated_by: string | null
          weight_animals: number
          weight_home: number
          weight_mutual_aid: number
          weight_village: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          updated_at?: string
          updated_by?: string | null
          weight_animals?: number
          weight_home?: number
          weight_mutual_aid?: number
          weight_village?: number
        }
        Update: {
          id?: number
          updated_at?: string
          updated_by?: string | null
          weight_animals?: number
          weight_home?: number
          weight_mutual_aid?: number
          weight_village?: number
        }
        Relationships: []
      }
      home_featured_sit: {
        Row: {
          featured_at: string
          featured_by: string | null
          sit_id: string
        }
        ComputedFields: never
        Insert: {
          featured_at?: string
          featured_by?: string | null
          sit_id: string
        }
        Update: {
          featured_at?: string
          featured_by?: string | null
          sit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "home_featured_sit_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: true
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "home_featured_sit_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: true
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "home_featured_sit_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: true
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
        ]
      }
      house_guides: {
        Row: {
          access_codes: string | null
          appliance_notes: string | null
          created_at: string
          detailed_instructions: string | null
          electrician_phone: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          exact_address: string | null
          forbidden_zones: string | null
          heating_instructions: string | null
          id: string
          key_instructions: string | null
          mail_instructions: string | null
          neighbor_name: string | null
          neighbor_phone: string | null
          owner_message: string | null
          parking_instructions: string | null
          plants_watering: string | null
          plumber_phone: string | null
          property_id: string
          published: boolean | null
          trash_days: string | null
          updated_at: string
          user_id: string
          vet_address: string | null
          vet_name: string | null
          vet_phone: string | null
          wifi_instructions: string | null
          wifi_name: string | null
          wifi_password: string | null
        }
        ComputedFields: never
        Insert: {
          access_codes?: string | null
          appliance_notes?: string | null
          created_at?: string
          detailed_instructions?: string | null
          electrician_phone?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          exact_address?: string | null
          forbidden_zones?: string | null
          heating_instructions?: string | null
          id?: string
          key_instructions?: string | null
          mail_instructions?: string | null
          neighbor_name?: string | null
          neighbor_phone?: string | null
          owner_message?: string | null
          parking_instructions?: string | null
          plants_watering?: string | null
          plumber_phone?: string | null
          property_id: string
          published?: boolean | null
          trash_days?: string | null
          updated_at?: string
          user_id: string
          vet_address?: string | null
          vet_name?: string | null
          vet_phone?: string | null
          wifi_instructions?: string | null
          wifi_name?: string | null
          wifi_password?: string | null
        }
        Update: {
          access_codes?: string | null
          appliance_notes?: string | null
          created_at?: string
          detailed_instructions?: string | null
          electrician_phone?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          exact_address?: string | null
          forbidden_zones?: string | null
          heating_instructions?: string | null
          id?: string
          key_instructions?: string | null
          mail_instructions?: string | null
          neighbor_name?: string | null
          neighbor_phone?: string | null
          owner_message?: string | null
          parking_instructions?: string | null
          plants_watering?: string | null
          plumber_phone?: string | null
          property_id?: string
          published?: boolean | null
          trash_days?: string | null
          updated_at?: string
          user_id?: string
          vet_address?: string | null
          vet_name?: string | null
          vet_phone?: string | null
          wifi_instructions?: string | null
          wifi_name?: string | null
          wifi_password?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "house_guides_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: true
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "house_guides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "house_guides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "house_guides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "house_guides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "house_guides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      house_guides_guide1_backup: {
        Row: {
          detailed_instructions: string | null
          emergency_contact_name: string | null
          id: string
          published: boolean | null
          saved_at: string
          user_id: string
          vet_address: string | null
          wifi_instructions: string | null
        }
        ComputedFields: never
        Insert: {
          detailed_instructions?: string | null
          emergency_contact_name?: string | null
          id: string
          published?: boolean | null
          saved_at?: string
          user_id: string
          vet_address?: string | null
          wifi_instructions?: string | null
        }
        Update: {
          detailed_instructions?: string | null
          emergency_contact_name?: string | null
          id?: string
          published?: boolean | null
          saved_at?: string
          user_id?: string
          vet_address?: string | null
          wifi_instructions?: string | null
        }
        Relationships: []
      }
      identity_verification_logs: {
        Row: {
          created_at: string
          document_type: string | null
          id: string
          rejection_reason: string | null
          result: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_type?: string | null
          id?: string
          rejection_reason?: string | null
          result?: string
          user_id: string
        }
        Update: {
          created_at?: string
          document_type?: string | null
          id?: string
          rejection_reason?: string | null
          result?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "identity_verification_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "identity_verification_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "identity_verification_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "identity_verification_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "identity_verification_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      indexnow_submissions: {
        Row: {
          id: string
          ok: boolean
          response_snippet: string | null
          sample_urls: string[]
          source: string | null
          status_code: number | null
          submitted_at: string
          triggered_by: string | null
          url_count: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          ok?: boolean
          response_snippet?: string | null
          sample_urls?: string[]
          source?: string | null
          status_code?: number | null
          submitted_at?: string
          triggered_by?: string | null
          url_count: number
        }
        Update: {
          id?: string
          ok?: boolean
          response_snippet?: string | null
          sample_urls?: string[]
          source?: string | null
          status_code?: number | null
          submitted_at?: string
          triggered_by?: string | null
          url_count?: number
        }
        Relationships: []
      }
      journey_step_log: {
        Row: {
          created_at: string
          error_detail: Json | null
          id: string
          journey_id: string
          message_id: string | null
          reason: string | null
          sent: boolean
          step_order: number
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_detail?: Json | null
          id?: string
          journey_id: string
          message_id?: string | null
          reason?: string | null
          sent: boolean
          step_order: number
          template_name: string
        }
        Update: {
          created_at?: string
          error_detail?: Json | null
          id?: string
          journey_id?: string
          message_id?: string | null
          reason?: string | null
          sent?: boolean
          step_order?: number
          template_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "journey_step_log_journey_id_fkey"
            columns: ["journey_id"]
            isOneToOne: false
            referencedRelation: "user_journeys"
            referencedColumns: ["id"]
          },
        ]
      }
      keys_actions: {
        Row: {
          active: boolean
          cap_count: number | null
          cap_period: string | null
          code: string
          confirme_par: string
          famille: string
          is_fact: boolean
          libelle: string
          points: number
          points_max: number | null
          points_min: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          cap_count?: number | null
          cap_period?: string | null
          code: string
          confirme_par: string
          famille: string
          is_fact?: boolean
          libelle: string
          points: number
          points_max?: number | null
          points_min?: number | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          cap_count?: number | null
          cap_period?: string | null
          code?: string
          confirme_par?: string
          famille?: string
          is_fact?: boolean
          libelle?: string
          points?: number
          points_max?: number | null
          points_min?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      keys_cards: {
        Row: {
          active: boolean
          code: string
          condition_text: string
          famille: string
          points: number
          position: number
          titre: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          condition_text: string
          famille: string
          points: number
          position: number
          titre: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          code?: string
          condition_text?: string
          famille?: string
          points?: number
          position?: number
          titre?: string
          updated_at?: string
        }
        Relationships: []
      }
      keys_coin_stats: {
        Row: {
          balades: number
          city: string
          computed_at: string
          coups_de_main: number
          gardes: number
          gestes: number
          guide_slug: string
          nouveaux: number
          questions: number
          reached_at: string | null
          region: string
          season_done: number
          season_start: string
          season_target: number
          sorties: number
          window_from: string
          window_to: string
        }
        ComputedFields: never
        Insert: {
          balades?: number
          city: string
          computed_at?: string
          coups_de_main?: number
          gardes?: number
          gestes?: number
          guide_slug: string
          nouveaux?: number
          questions?: number
          reached_at?: string | null
          region: string
          season_done?: number
          season_start: string
          season_target: number
          sorties?: number
          window_from: string
          window_to: string
        }
        Update: {
          balades?: number
          city?: string
          computed_at?: string
          coups_de_main?: number
          gardes?: number
          gestes?: number
          guide_slug?: string
          nouveaux?: number
          questions?: number
          reached_at?: string | null
          region?: string
          season_done?: number
          season_start?: string
          season_target?: number
          sorties?: number
          window_from?: string
          window_to?: string
        }
        Relationships: []
      }
      keys_excluded_users: {
        Row: {
          created_at: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          reason: string
          user_id: string
        }
        Update: {
          created_at?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      keys_ledger: {
        Row: {
          action_code: string
          created_at: string
          created_by: string | null
          group_id: string | null
          id: string
          occurred_at: string
          origin: string
          points: number
          reason: string | null
          reverses_id: string | null
          source_id: string
          source_table: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_code: string
          created_at?: string
          created_by?: string | null
          group_id?: string | null
          id?: string
          occurred_at: string
          origin: string
          points: number
          reason?: string | null
          reverses_id?: string | null
          source_id: string
          source_table: string
          user_id: string
        }
        Update: {
          action_code?: string
          created_at?: string
          created_by?: string | null
          group_id?: string | null
          id?: string
          occurred_at?: string
          origin?: string
          points?: number
          reason?: string | null
          reverses_id?: string | null
          source_id?: string
          source_table?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "keys_ledger_action_code_fkey"
            columns: ["action_code"]
            isOneToOne: false
            referencedRelation: "keys_actions"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "keys_ledger_reverses_id_fkey"
            columns: ["reverses_id"]
            isOneToOne: false
            referencedRelation: "keys_ledger"
            referencedColumns: ["id"]
          },
        ]
      }
      keys_measure_snapshots: {
        Row: {
          denominator: number
          id: string
          indicator: string
          label: string
          numerator: number
          taken_at: string
          value: number | null
        }
        ComputedFields: never
        Insert: {
          denominator: number
          id?: string
          indicator: string
          label: string
          numerator: number
          taken_at?: string
          value?: never
        }
        Update: {
          denominator?: number
          id?: string
          indicator?: string
          label?: string
          numerator?: number
          taken_at?: string
          value?: never
        }
        Relationships: []
      }
      keys_member_cards: {
        Row: {
          card_code: string
          earned_at: string
          origin: string
          seen_at: string | null
          shown_on_profile: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_code: string
          earned_at?: string
          origin?: string
          seen_at?: string | null
          shown_on_profile?: boolean
          user_id: string
        }
        Update: {
          card_code?: string
          earned_at?: string
          origin?: string
          seen_at?: string | null
          shown_on_profile?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "keys_member_cards_card_code_fkey"
            columns: ["card_code"]
            isOneToOne: false
            referencedRelation: "keys_cards"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "keys_member_cards_card_code_fkey"
            columns: ["card_code"]
            isOneToOne: false
            referencedRelation: "member_cards_public"
            referencedColumns: ["card_code"]
          },
          {
            foreignKeyName: "keys_member_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "keys_member_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      keys_member_quests: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          done_at: string | null
          id: string
          quest_code: string
          rank: number
          status: string
          user_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          done_at?: string | null
          id?: string
          quest_code: string
          rank: number
          status?: string
          user_id: string
          week_start: string
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          done_at?: string | null
          id?: string
          quest_code?: string
          rank?: number
          status?: string
          user_id?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "keys_member_quests_quest_code_fkey"
            columns: ["quest_code"]
            isOneToOne: false
            referencedRelation: "keys_quests"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "keys_member_quests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "keys_member_quests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_quests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_quests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_quests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      keys_member_season_stamps: {
        Row: {
          city: string
          created_at: string
          guide_slug: string
          region: string
          season_start: string
          seen_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city: string
          created_at?: string
          guide_slug: string
          region: string
          season_start: string
          seen_at?: string | null
          user_id: string
        }
        Update: {
          city?: string
          created_at?: string
          guide_slug?: string
          region?: string
          season_start?: string
          seen_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "keys_member_season_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "keys_member_season_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_season_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_season_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_season_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      keys_member_settings: {
        Row: {
          notified_level: number | null
          show_grade: boolean
          show_menagerie: boolean
          show_stamps: boolean
          updated_at: string
          user_id: string
          welcome_seen_at: string | null
        }
        ComputedFields: never
        Insert: {
          notified_level?: number | null
          show_grade?: boolean
          show_menagerie?: boolean
          show_stamps?: boolean
          updated_at?: string
          user_id: string
          welcome_seen_at?: string | null
        }
        Update: {
          notified_level?: number | null
          show_grade?: boolean
          show_menagerie?: boolean
          show_stamps?: boolean
          updated_at?: string
          user_id?: string
          welcome_seen_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "keys_member_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "keys_member_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      keys_member_stamps: {
        Row: {
          commune: string
          commune_key: string
          created_at: string
          departement_code: string | null
          first_at: string
          latitude: number | null
          longitude: number | null
          region: string
          seen_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          commune: string
          commune_key: string
          created_at?: string
          departement_code?: string | null
          first_at: string
          latitude?: number | null
          longitude?: number | null
          region: string
          seen_at?: string | null
          user_id: string
        }
        Update: {
          commune?: string
          commune_key?: string
          created_at?: string
          departement_code?: string | null
          first_at?: string
          latitude?: number | null
          longitude?: number | null
          region?: string
          seen_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "keys_member_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "keys_member_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      keys_quests: {
        Row: {
          active: boolean
          code: string
          completion_actions: string[]
          completion_kind: string
          cta_href: string
          cta_label: string
          famille: string
          points: number
          priority: number
          role: string
          season_end: string | null
          season_start: string | null
          title: string
          updated_at: string
          why: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          completion_actions?: string[]
          completion_kind: string
          cta_href: string
          cta_label: string
          famille: string
          points: number
          priority: number
          role: string
          season_end?: string | null
          season_start?: string | null
          title: string
          updated_at?: string
          why: string
        }
        Update: {
          active?: boolean
          code?: string
          completion_actions?: string[]
          completion_kind?: string
          cta_href?: string
          cta_label?: string
          famille?: string
          points?: number
          priority?: number
          role?: string
          season_end?: string | null
          season_start?: string | null
          title?: string
          updated_at?: string
          why?: string
        }
        Relationships: []
      }
      keys_vitrine: {
        Row: {
          active_weeks: number
          animals: NonNullable<Json>
          communes: number
          created_at: string
          days: number
          facts: number
          families: number
          first: Json | null
          gardes: number
          longest: Json | null
          points: number
          since: string
          tribe: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active_weeks: number
          animals: NonNullable<Json>
          communes: number
          created_at?: string
          days: number
          facts: number
          families: number
          first?: Json | null
          gardes: number
          longest?: Json | null
          points: number
          since: string
          tribe?: Json | null
          user_id: string
        }
        Update: {
          active_weeks?: number
          animals?: NonNullable<Json>
          communes?: number
          created_at?: string
          days?: number
          facts?: number
          families?: number
          first?: Json | null
          gardes?: number
          longest?: Json | null
          points?: number
          since?: string
          tribe?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "keys_vitrine_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "keys_vitrine_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_vitrine_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_vitrine_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_vitrine_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      legal_acceptances: {
        Row: {
          accepted_at: string
          document: string
          id: string
          source: string
          user_id: string
          version: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          document: string
          id?: string
          source: string
          user_id: string
          version: string
        }
        Update: {
          accepted_at?: string
          document?: string
          id?: string
          source?: string
          user_id?: string
          version?: string
        }
        Relationships: []
      }
      legal_document_versions: {
        Row: {
          document: string
          effective_on: string
          published_on: string
          requires_reaccept: boolean
          version: string
        }
        ComputedFields: never
        Insert: {
          document: string
          effective_on: string
          published_on: string
          requires_reaccept?: boolean
          version: string
        }
        Update: {
          document?: string
          effective_on?: string
          published_on?: string
          requires_reaccept?: boolean
          version?: string
        }
        Relationships: []
      }
      location_profiles: {
        Row: {
          activities: string
          amenities: string
          city: string
          generated_at: string
          id: string
          ideal_for: string
          nature_access: string
          neighborhood_type: string
          postal_code: string
          transport: string
        }
        ComputedFields: never
        Insert: {
          activities?: string
          amenities?: string
          city: string
          generated_at?: string
          id?: string
          ideal_for?: string
          nature_access?: string
          neighborhood_type?: string
          postal_code: string
          transport?: string
        }
        Update: {
          activities?: string
          amenities?: string
          city?: string
          generated_at?: string
          id?: string
          ideal_for?: string
          nature_access?: string
          neighborhood_type?: string
          postal_code?: string
          transport?: string
        }
        Relationships: []
      }
      mass_email_sends: {
        Row: {
          attempts: number
          bounced_at: string | null
          click_count: number
          complained_at: string | null
          created_at: string
          delivered_at: string | null
          error_message: string | null
          first_clicked_at: string | null
          first_opened_at: string | null
          id: string
          last_attempt_at: string | null
          last_clicked_at: string | null
          last_clicked_url: string | null
          last_error: string | null
          last_opened_at: string | null
          mass_email_id: string
          open_count: number
          recipient_email: string
          resend_id: string | null
          sent_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          bounced_at?: string | null
          click_count?: number
          complained_at?: string | null
          created_at?: string
          delivered_at?: string | null
          error_message?: string | null
          first_clicked_at?: string | null
          first_opened_at?: string | null
          id?: string
          last_attempt_at?: string | null
          last_clicked_at?: string | null
          last_clicked_url?: string | null
          last_error?: string | null
          last_opened_at?: string | null
          mass_email_id: string
          open_count?: number
          recipient_email: string
          resend_id?: string | null
          sent_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          bounced_at?: string | null
          click_count?: number
          complained_at?: string | null
          created_at?: string
          delivered_at?: string | null
          error_message?: string | null
          first_clicked_at?: string | null
          first_opened_at?: string | null
          id?: string
          last_attempt_at?: string | null
          last_clicked_at?: string | null
          last_clicked_url?: string | null
          last_error?: string | null
          last_opened_at?: string | null
          mass_email_id?: string
          open_count?: number
          recipient_email?: string
          resend_id?: string | null
          sent_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mass_email_sends_mass_email_id_fkey"
            columns: ["mass_email_id"]
            isOneToOne: false
            referencedRelation: "mass_email_click_rates"
            referencedColumns: ["mass_email_id"]
          },
          {
            foreignKeyName: "mass_email_sends_mass_email_id_fkey"
            columns: ["mass_email_id"]
            isOneToOne: false
            referencedRelation: "mass_email_stats"
            referencedColumns: ["mass_email_id"]
          },
          {
            foreignKeyName: "mass_email_sends_mass_email_id_fkey"
            columns: ["mass_email_id"]
            isOneToOne: false
            referencedRelation: "mass_emails"
            referencedColumns: ["id"]
          },
        ]
      }
      mass_emails: {
        Row: {
          body: string
          created_at: string
          cta_label: string | null
          cta_url: string | null
          dedupe_key: string | null
          enqueued_count: number
          failed_count: number
          filters: Json | null
          heartbeat_at: string | null
          id: string
          locked_at: string | null
          recipients_count: number
          segment: string
          sent_by: string | null
          sent_count: number
          skipped_count: number
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          cta_label?: string | null
          cta_url?: string | null
          dedupe_key?: string | null
          enqueued_count?: number
          failed_count?: number
          filters?: Json | null
          heartbeat_at?: string | null
          id?: string
          locked_at?: string | null
          recipients_count?: number
          segment: string
          sent_by?: string | null
          sent_count?: number
          skipped_count?: number
          status?: string
          subject: string
        }
        Update: {
          body?: string
          created_at?: string
          cta_label?: string | null
          cta_url?: string | null
          dedupe_key?: string | null
          enqueued_count?: number
          failed_count?: number
          filters?: Json | null
          heartbeat_at?: string | null
          id?: string
          locked_at?: string | null
          recipients_count?: number
          segment?: string
          sent_by?: string | null
          sent_count?: number
          skipped_count?: number
          status?: string
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "mass_emails_sent_by_fkey"
            columns: ["sent_by"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mass_emails_sent_by_fkey"
            columns: ["sent_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mass_emails_sent_by_fkey"
            columns: ["sent_by"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mass_emails_sent_by_fkey"
            columns: ["sent_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mass_emails_sent_by_fkey"
            columns: ["sent_by"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      member_email_send_claims: {
        Row: {
          claim_key: string
          created_at: string
          owner_token: string
          state: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          claim_key: string
          created_at?: string
          owner_token: string
          state: string
          updated_at?: string
        }
        Update: {
          claim_key?: string
          created_at?: string
          owner_token?: string
          state?: string
          updated_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          is_system: boolean
          metadata: Json | null
          moderation_hidden_at: string | null
          moderation_hidden_by: string | null
          photo_url: string | null
          read_at: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          conversation_id: string
          created_at?: string
          id?: string
          is_system?: boolean
          metadata?: Json | null
          moderation_hidden_at?: string | null
          moderation_hidden_by?: string | null
          photo_url?: string | null
          read_at?: string | null
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          is_system?: boolean
          metadata?: Json | null
          moderation_hidden_at?: string | null
          moderation_hidden_by?: string | null
          photo_url?: string | null
          read_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      mission_action_tokens: {
        Row: {
          action: string
          created_at: string
          expires_at: string
          helper_id: string
          id: string
          mission_id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          action?: string
          created_at?: string
          expires_at?: string
          helper_id: string
          id?: string
          mission_id: string
          token: string
          used_at?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          expires_at?: string
          helper_id?: string
          id?: string
          mission_id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mission_action_tokens_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_entraide_proofs"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "mission_action_tokens_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_action_tokens_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "small_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_event_idempotency: {
        Row: {
          created_at: string
          event_key: string
          event_type: string
          mission_id: string | null
          target_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_key: string
          event_type: string
          mission_id?: string | null
          target_id?: string | null
        }
        Update: {
          created_at?: string
          event_key?: string
          event_type?: string
          mission_id?: string | null
          target_id?: string | null
        }
        Relationships: []
      }
      mission_feedbacks: {
        Row: {
          badge_key: string | null
          comment: string | null
          comment_moderation: string | null
          created_at: string
          giver_id: string
          id: string
          mission_id: string
          positive: boolean
          public_ok: boolean
          receiver_id: string
        }
        ComputedFields: never
        Insert: {
          badge_key?: string | null
          comment?: string | null
          comment_moderation?: string | null
          created_at?: string
          giver_id: string
          id?: string
          mission_id: string
          positive: boolean
          public_ok?: boolean
          receiver_id: string
        }
        Update: {
          badge_key?: string | null
          comment?: string | null
          comment_moderation?: string | null
          created_at?: string
          giver_id?: string
          id?: string
          mission_id?: string
          positive?: boolean
          public_ok?: boolean
          receiver_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_feedbacks_giver_id_fkey"
            columns: ["giver_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mission_feedbacks_giver_id_fkey"
            columns: ["giver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_feedbacks_giver_id_fkey"
            columns: ["giver_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_feedbacks_giver_id_fkey"
            columns: ["giver_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_feedbacks_giver_id_fkey"
            columns: ["giver_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "mission_feedbacks_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_entraide_proofs"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "mission_feedbacks_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_feedbacks_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      mission_notification_queue: {
        Row: {
          distance_km: number | null
          helper_id: string
          id: string
          mission_id: string
          queued_at: string
          sent_at: string | null
          skip_reason: string | null
          status: string
          wave: number | null
        }
        ComputedFields: never
        Insert: {
          distance_km?: number | null
          helper_id: string
          id?: string
          mission_id: string
          queued_at?: string
          sent_at?: string | null
          skip_reason?: string | null
          status?: string
          wave?: number | null
        }
        Update: {
          distance_km?: number | null
          helper_id?: string
          id?: string
          mission_id?: string
          queued_at?: string
          sent_at?: string | null
          skip_reason?: string | null
          status?: string
          wave?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "mission_notification_queue_helper_id_fkey"
            columns: ["helper_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mission_notification_queue_helper_id_fkey"
            columns: ["helper_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_notification_queue_helper_id_fkey"
            columns: ["helper_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_notification_queue_helper_id_fkey"
            columns: ["helper_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_notification_queue_helper_id_fkey"
            columns: ["helper_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "mission_notification_queue_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_entraide_proofs"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "mission_notification_queue_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_notification_queue_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "small_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_questions: {
        Row: {
          answer: string | null
          answer_moderation: string | null
          answered_at: string | null
          asker_id: string
          body: string
          created_at: string
          hidden_at: string | null
          id: string
          mission_id: string
          moderation: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          answer_moderation?: string | null
          answered_at?: string | null
          asker_id: string
          body: string
          created_at?: string
          hidden_at?: string | null
          id?: string
          mission_id: string
          moderation: string
        }
        Update: {
          answer?: string | null
          answer_moderation?: string | null
          answered_at?: string | null
          asker_id?: string
          body?: string
          created_at?: string
          hidden_at?: string | null
          id?: string
          mission_id?: string
          moderation?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_questions_asker_id_fkey"
            columns: ["asker_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mission_questions_asker_id_fkey"
            columns: ["asker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_questions_asker_id_fkey"
            columns: ["asker_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_questions_asker_id_fkey"
            columns: ["asker_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_questions_asker_id_fkey"
            columns: ["asker_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "mission_questions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_entraide_proofs"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "mission_questions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_questions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "small_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      moderation_logs: {
        Row: {
          content_type: string
          created_at: string
          excerpt: string | null
          id: string
          reasons: NonNullable<Json>
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          content_type: string
          created_at?: string
          excerpt?: string | null
          id?: string
          reasons?: NonNullable<Json>
          status: string
          user_id?: string | null
        }
        Update: {
          content_type?: string
          created_at?: string
          excerpt?: string | null
          id?: string
          reasons?: NonNullable<Json>
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          created_at: string
          email_messages: boolean
          email_new_application: boolean
          email_reminders: boolean
          email_review_prompts: boolean
          email_sitter_suggestions: boolean
          id: string
          message_email_delay: string
          profile_visibility: string
          profile_visibility_seen_at: string | null
          show_last_seen: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email_messages?: boolean
          email_new_application?: boolean
          email_reminders?: boolean
          email_review_prompts?: boolean
          email_sitter_suggestions?: boolean
          id?: string
          message_email_delay?: string
          profile_visibility?: string
          profile_visibility_seen_at?: string | null
          show_last_seen?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email_messages?: boolean
          email_new_application?: boolean
          email_reminders?: boolean
          email_review_prompts?: boolean
          email_sitter_suggestions?: boolean
          id?: string
          message_email_delay?: string
          profile_visibility?: string
          profile_visibility_seen_at?: string | null
          show_last_seen?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          actor_avatar_url: string | null
          actor_name: string | null
          body: string
          created_at: string
          id: string
          link: string | null
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_avatar_url?: string | null
          actor_name?: string | null
          body?: string
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title?: string
          type?: string
          user_id: string
        }
        Update: {
          actor_avatar_url?: string | null
          actor_name?: string | null
          body?: string
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      nurturing_sequences: {
        Row: {
          active: boolean
          anchor_field: string
          audience: string
          created_at: string
          description: string | null
          enrollment_rule: NonNullable<Json>
          id: string
          key: string
          priority: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          anchor_field?: string
          audience: string
          created_at?: string
          description?: string | null
          enrollment_rule?: NonNullable<Json>
          id?: string
          key: string
          priority?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          anchor_field?: string
          audience?: string
          created_at?: string
          description?: string | null
          enrollment_rule?: NonNullable<Json>
          id?: string
          key?: string
          priority?: number
          updated_at?: string
        }
        Relationships: []
      }
      nurturing_steps: {
        Row: {
          created_at: string
          delay_hours: number
          exit_condition: Json | null
          id: string
          send_condition: Json | null
          sequence_id: string
          skip_condition: Json | null
          step_order: number
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delay_hours: number
          exit_condition?: Json | null
          id?: string
          send_condition?: Json | null
          sequence_id: string
          skip_condition?: Json | null
          step_order: number
          template_name: string
        }
        Update: {
          created_at?: string
          delay_hours?: number
          exit_condition?: Json | null
          id?: string
          send_condition?: Json | null
          sequence_id?: string
          skip_condition?: Json | null
          step_order?: number
          template_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "nurturing_steps_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "nurturing_sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      outing_alert_log: {
        Row: {
          created_at: string
          outing_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          outing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          outing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outing_alert_log_outing_id_fkey"
            columns: ["outing_id"]
            isOneToOne: false
            referencedRelation: "outings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outing_alert_log_outing_id_fkey"
            columns: ["outing_id"]
            isOneToOne: false
            referencedRelation: "public_outings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outing_alert_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "outing_alert_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outing_alert_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outing_alert_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outing_alert_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      outing_alert_preferences: {
        Row: {
          enabled: boolean
          radius: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          radius?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          enabled?: boolean
          radius?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outing_alert_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "outing_alert_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outing_alert_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outing_alert_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outing_alert_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      outing_attendees: {
        Row: {
          created_at: string
          outing_id: string
          source: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          outing_id: string
          source?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          outing_id?: string
          source?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outing_attendees_outing_id_fkey"
            columns: ["outing_id"]
            isOneToOne: false
            referencedRelation: "outings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outing_attendees_outing_id_fkey"
            columns: ["outing_id"]
            isOneToOne: false
            referencedRelation: "public_outings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outing_attendees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "outing_attendees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outing_attendees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outing_attendees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outing_attendees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      outings: {
        Row: {
          activity: string | null
          activity_note: string | null
          agenda_consent: boolean
          cancel_note: string | null
          cancelled_at: string | null
          capacity: number
          category: string
          city: string
          created_at: string
          description: string
          hidden_at: string | null
          id: string
          latitude: number | null
          longitude: number | null
          organizer_id: string
          participation_eur: number | null
          place_kind: string
          place_label: string
          postal_code: string
          reminder_sent_at: string | null
          reserved: number
          setting: string | null
          slug: string
          starts_at: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity?: string | null
          activity_note?: string | null
          agenda_consent?: boolean
          cancel_note?: string | null
          cancelled_at?: string | null
          capacity: number
          category?: string
          city?: string
          created_at?: string
          description?: string
          hidden_at?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          organizer_id: string
          participation_eur?: number | null
          place_kind?: string
          place_label?: string
          postal_code?: string
          reminder_sent_at?: string | null
          reserved?: number
          setting?: string | null
          slug: string
          starts_at: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          activity?: string | null
          activity_note?: string | null
          agenda_consent?: boolean
          cancel_note?: string | null
          cancelled_at?: string | null
          capacity?: number
          category?: string
          city?: string
          created_at?: string
          description?: string
          hidden_at?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          organizer_id?: string
          participation_eur?: number | null
          place_kind?: string
          place_label?: string
          postal_code?: string
          reminder_sent_at?: string | null
          reserved?: number
          setting?: string | null
          slug?: string
          starts_at?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "outings_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "outings_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outings_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outings_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outings_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      owner_departure_intents: {
        Row: {
          answered_at: string
          id: string
          period: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string
          id?: string
          period: string
          source: string
          user_id: string
        }
        Update: {
          answered_at?: string
          id?: string
          period?: string
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_departure_intents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "owner_departure_intents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_departure_intents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_departure_intents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_departure_intents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      owner_gallery: {
        Row: {
          caption: string
          category: Database["public"]["Enums"]["owner_gallery_category"]
          created_at: string
          height: number | null
          id: string
          photo_url: string
          position: number
          season: string | null
          user_id: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          caption?: string
          category?: Database["public"]["Enums"]["owner_gallery_category"]
          created_at?: string
          height?: number | null
          id?: string
          photo_url: string
          position?: number
          season?: string | null
          user_id: string
          width?: number | null
        }
        Update: {
          caption?: string
          category?: Database["public"]["Enums"]["owner_gallery_category"]
          created_at?: string
          height?: number | null
          id?: string
          photo_url?: string
          position?: number
          season?: string | null
          user_id?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "owner_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "owner_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      owner_gallery_insights: {
        Row: {
          analyzed_at: string
          issues: string[]
          photo_url: string
          score: number | null
          shows_home: boolean
          subject: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          analyzed_at?: string
          issues?: string[]
          photo_url: string
          score?: number | null
          shows_home: boolean
          subject: string
          user_id: string
        }
        Update: {
          analyzed_at?: string
          issues?: string[]
          photo_url?: string
          score?: number | null
          shows_home?: boolean
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      owner_highlights: {
        Row: {
          created_at: string
          hidden: boolean
          id: string
          owner_id: string
          photo_url: string | null
          sit_id: string
          sitter_id: string
          text: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hidden?: boolean
          id?: string
          owner_id: string
          photo_url?: string | null
          sit_id: string
          sitter_id: string
          text?: string
        }
        Update: {
          created_at?: string
          hidden?: boolean
          id?: string
          owner_id?: string
          photo_url?: string | null
          sit_id?: string
          sitter_id?: string
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_highlights_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "owner_highlights_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_highlights_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_highlights_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_highlights_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "owner_highlights_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_highlights_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_highlights_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_highlights_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "owner_highlights_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_highlights_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_highlights_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_highlights_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      owner_noel_tokens: {
        Row: {
          answers: NonNullable<Json>
          campaign: string
          created_at: string
          draft_sit_id: string | null
          expires_at: string
          id: string
          profile_id: string
          revoked_at: string | null
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          campaign?: string
          created_at?: string
          draft_sit_id?: string | null
          expires_at: string
          id?: string
          profile_id: string
          revoked_at?: string | null
          token: string
          used_at?: string | null
        }
        Update: {
          answers?: NonNullable<Json>
          campaign?: string
          created_at?: string
          draft_sit_id?: string | null
          expires_at?: string
          id?: string
          profile_id?: string
          revoked_at?: string | null
          token?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "owner_noel_tokens_draft_sit_id_fkey"
            columns: ["draft_sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_noel_tokens_draft_sit_id_fkey"
            columns: ["draft_sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_noel_tokens_draft_sit_id_fkey"
            columns: ["draft_sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_noel_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "owner_noel_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_noel_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_noel_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_noel_tokens_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      owner_profiles: {
        Row: {
          accept_unsolicited_pitches: boolean
          communication_notes: string | null
          competences: string[] | null
          competences_disponible: boolean | null
          created_at: string
          environments: string[]
          experience_required: boolean | null
          handover_preference: string | null
          home_ambiance: string[]
          household_composition: string[] | null
          id: string
          interests: string[] | null
          languages: string[] | null
          life_pace: string | null
          meeting_preference: string[] | null
          news_format: string[] | null
          news_frequency: string | null
          other_passions: string[]
          overnight_guest: string | null
          preferred_sitter_types: string[] | null
          preferred_time: string | null
          presence_expected: string | null
          rules_notes: string | null
          smoker_accepted: string | null
          space_usage: string[] | null
          specific_expectations: string | null
          updated_at: string
          user_id: string
          visits_allowed: string | null
          welcome_notes: string | null
        }
        ComputedFields: never
        Insert: {
          accept_unsolicited_pitches?: boolean
          communication_notes?: string | null
          competences?: string[] | null
          competences_disponible?: boolean | null
          created_at?: string
          environments?: string[]
          experience_required?: boolean | null
          handover_preference?: string | null
          home_ambiance?: string[]
          household_composition?: string[] | null
          id?: string
          interests?: string[] | null
          languages?: string[] | null
          life_pace?: string | null
          meeting_preference?: string[] | null
          news_format?: string[] | null
          news_frequency?: string | null
          other_passions?: string[]
          overnight_guest?: string | null
          preferred_sitter_types?: string[] | null
          preferred_time?: string | null
          presence_expected?: string | null
          rules_notes?: string | null
          smoker_accepted?: string | null
          space_usage?: string[] | null
          specific_expectations?: string | null
          updated_at?: string
          user_id: string
          visits_allowed?: string | null
          welcome_notes?: string | null
        }
        Update: {
          accept_unsolicited_pitches?: boolean
          communication_notes?: string | null
          competences?: string[] | null
          competences_disponible?: boolean | null
          created_at?: string
          environments?: string[]
          experience_required?: boolean | null
          handover_preference?: string | null
          home_ambiance?: string[]
          household_composition?: string[] | null
          id?: string
          interests?: string[] | null
          languages?: string[] | null
          life_pace?: string | null
          meeting_preference?: string[] | null
          news_format?: string[] | null
          news_frequency?: string | null
          other_passions?: string[]
          overnight_guest?: string | null
          preferred_sitter_types?: string[] | null
          preferred_time?: string | null
          presence_expected?: string | null
          rules_notes?: string | null
          smoker_accepted?: string | null
          space_usage?: string[] | null
          specific_expectations?: string | null
          updated_at?: string
          user_id?: string
          visits_allowed?: string | null
          welcome_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      owner_response_pending: {
        Row: {
          application_id: string
          cleared_at: string | null
          notified_at: string | null
          since: string
          sit_id: string
          sitter_id: string
        }
        ComputedFields: never
        Insert: {
          application_id: string
          cleared_at?: string | null
          notified_at?: string | null
          since?: string
          sit_id: string
          sitter_id: string
        }
        Update: {
          application_id?: string
          cleared_at?: string | null
          notified_at?: string | null
          since?: string
          sit_id?: string
          sitter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_response_pending_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: true
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_response_pending_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_response_pending_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_response_pending_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
        ]
      }
      past_animals: {
        Row: {
          breed: string | null
          created_at: string
          id: string
          name: string
          photo_url: string | null
          sitter_profile_id: string
          species: string
        }
        ComputedFields: never
        Insert: {
          breed?: string | null
          created_at?: string
          id?: string
          name?: string
          photo_url?: string | null
          sitter_profile_id: string
          species?: string
        }
        Update: {
          breed?: string | null
          created_at?: string
          id?: string
          name?: string
          photo_url?: string | null
          sitter_profile_id?: string
          species?: string
        }
        Relationships: [
          {
            foreignKeyName: "past_animals_sitter_profile_id_fkey"
            columns: ["sitter_profile_id"]
            isOneToOne: false
            referencedRelation: "sitter_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pets: {
        Row: {
          activity_level: Database["public"]["Enums"]["activity_level"] | null
          age: number | null
          alone_duration: Database["public"]["Enums"]["alone_duration"] | null
          breed: string | null
          character: string | null
          food: string | null
          id: string
          medication: string | null
          name: string
          owner_breed_note: string | null
          photo_url: string | null
          property_id: string
          special_needs: string | null
          species: Database["public"]["Enums"]["pet_species"]
          walk_duration: Database["public"]["Enums"]["walk_duration"] | null
        }
        ComputedFields: never
        Insert: {
          activity_level?: Database["public"]["Enums"]["activity_level"] | null
          age?: number | null
          alone_duration?: Database["public"]["Enums"]["alone_duration"] | null
          breed?: string | null
          character?: string | null
          food?: string | null
          id?: string
          medication?: string | null
          name?: string
          owner_breed_note?: string | null
          photo_url?: string | null
          property_id: string
          special_needs?: string | null
          species?: Database["public"]["Enums"]["pet_species"]
          walk_duration?: Database["public"]["Enums"]["walk_duration"] | null
        }
        Update: {
          activity_level?: Database["public"]["Enums"]["activity_level"] | null
          age?: number | null
          alone_duration?: Database["public"]["Enums"]["alone_duration"] | null
          breed?: string | null
          character?: string | null
          food?: string | null
          id?: string
          medication?: string | null
          name?: string
          owner_breed_note?: string | null
          photo_url?: string | null
          property_id?: string
          special_needs?: string | null
          species?: Database["public"]["Enums"]["pet_species"]
          walk_duration?: Database["public"]["Enums"]["walk_duration"] | null
        }
        Relationships: [
          {
            foreignKeyName: "pets_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      prerender_family_state: {
        Row: {
          family: string
          last_global_hash: string | null
          last_hash: string | null
          last_marked_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          family: string
          last_global_hash?: string | null
          last_hash?: string | null
          last_marked_at?: string | null
          updated_at?: string
        }
        Update: {
          family?: string
          last_global_hash?: string | null
          last_hash?: string | null
          last_marked_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      prerender_mark_decisions: {
        Row: {
          bundle_fingerprint: string | null
          days_since_last_mark: number | null
          decided_at: string
          detail: string | null
          family: string
          id: string
          marked_rows: number
          new_global_hash: string | null
          new_hash: string | null
          previous_global_hash: string | null
          previous_hash: string | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          bundle_fingerprint?: string | null
          days_since_last_mark?: number | null
          decided_at?: string
          detail?: string | null
          family: string
          id?: string
          marked_rows?: number
          new_global_hash?: string | null
          new_hash?: string | null
          previous_global_hash?: string | null
          previous_hash?: string | null
          reason: string
        }
        Update: {
          bundle_fingerprint?: string | null
          days_since_last_mark?: number | null
          decided_at?: string
          detail?: string | null
          family?: string
          id?: string
          marked_rows?: number
          new_global_hash?: string | null
          new_hash?: string | null
          previous_global_hash?: string | null
          previous_hash?: string | null
          reason?: string
        }
        Relationships: []
      }
      prerender_recache_log: {
        Row: {
          article_id: string | null
          created_at: string
          detail: string | null
          id: string
          ok: boolean
          source: string
          status_code: number | null
          url: string
        }
        ComputedFields: never
        Insert: {
          article_id?: string | null
          created_at?: string
          detail?: string | null
          id?: string
          ok?: boolean
          source?: string
          status_code?: number | null
          url: string
        }
        Update: {
          article_id?: string | null
          created_at?: string
          detail?: string | null
          id?: string
          ok?: boolean
          source?: string
          status_code?: number | null
          url?: string
        }
        Relationships: []
      }
      profile_declared_sources: {
        Row: {
          answer: string
          context: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          context: string
          created_at?: string
          user_id: string
        }
        Update: {
          answer?: string
          context?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_declared_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "profile_declared_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_declared_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_declared_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_declared_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      profile_moderation: {
        Row: {
          admin_notes: string | null
          created_at: string
          is_manual_super: boolean
          profile_id: string
          suspension_reason: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          is_manual_super?: boolean
          profile_id: string
          suspension_reason?: string | null
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          is_manual_super?: boolean
          profile_id?: string
          suspension_reason?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_moderation_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "profile_moderation_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_moderation_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_moderation_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_moderation_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      profile_signup_sources: {
        Row: {
          channel: string
          click_id_type: string | null
          created_at: string
          first_seen_at: string | null
          landing_path: string | null
          recorded_via: string
          referrer_domain: string | null
          user_id: string
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          channel: string
          click_id_type?: string | null
          created_at?: string
          first_seen_at?: string | null
          landing_path?: string | null
          recorded_via: string
          referrer_domain?: string | null
          user_id: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          channel?: string
          click_id_type?: string | null
          created_at?: string
          first_seen_at?: string | null
          landing_path?: string | null
          recorded_via?: string
          referrer_domain?: string | null
          user_id?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profile_signup_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "profile_signup_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_signup_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_signup_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_signup_sources_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_status: string
          alma_first_meeting_seen: boolean
          alma_frequency: Database["public"]["Enums"]["alma_frequency"]
          alma_hidden: boolean
          alma_muted_categories: string[]
          animal_experience: string
          arrival_intent: string | null
          arrival_welcome_seen_at: string | null
          available_for_help: boolean | null
          avatar_url: string | null
          bio: string | null
          boosted_until: string | null
          cancellation_count: number
          cancellations_as_proprio: number
          certifications: string[] | null
          city: string | null
          completed_sits_count: number
          country: string
          cp_relance_count: number | null
          created_at: string
          custom_skills: Json | null
          date_of_birth: string | null
          departement_code: string | null
          email: string | null
          email_preferences: NonNullable<Json>
          first_name: string | null
          first_sit_email_sent_at: string | null
          free_months_credit: number | null
          geocode_attempts: number
          helps_with: string | null
          hero_image_index: number | null
          id: string
          identity_document_url: string | null
          identity_selfie_url: string | null
          identity_verification_status: string | null
          identity_verified: boolean
          is_founder: boolean
          last_cp_relance_at: string | null
          last_dashboard_visit_at: string | null
          last_name: string | null
          last_seen_at: string | null
          latitude: number | null
          longitude: number | null
          onboarding_completed: boolean
          onboarding_dismissed_at: string | null
          onboarding_minimal_completed: boolean
          place_status: string | null
          place_status_at: string | null
          postal_code: string | null
          pro_specialty: string | null
          pro_status: Database["public"]["Enums"]["pro_profile_status_enum"]
          profile_completion: number | null
          referral_code: string | null
          referred_by: string | null
          role: Database["public"]["Enums"]["user_role"]
          seo_dirty_at: string | null
          seo_indexed_at: string | null
          skill_categories: string[] | null
          suspended_at: string | null
          suspended_by: string | null
          suspended_until: string | null
          suspension_reason: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_status?: string
          alma_first_meeting_seen?: boolean
          alma_frequency?: Database["public"]["Enums"]["alma_frequency"]
          alma_hidden?: boolean
          alma_muted_categories?: string[]
          animal_experience?: string
          arrival_intent?: string | null
          arrival_welcome_seen_at?: string | null
          available_for_help?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          boosted_until?: string | null
          cancellation_count?: number
          cancellations_as_proprio?: number
          certifications?: string[] | null
          city?: string | null
          completed_sits_count?: number
          country?: string
          cp_relance_count?: number | null
          created_at?: string
          custom_skills?: Json | null
          date_of_birth?: string | null
          departement_code?: string | null
          email?: string | null
          email_preferences?: NonNullable<Json>
          first_name?: string | null
          first_sit_email_sent_at?: string | null
          free_months_credit?: number | null
          geocode_attempts?: number
          helps_with?: string | null
          hero_image_index?: number | null
          id: string
          identity_document_url?: string | null
          identity_selfie_url?: string | null
          identity_verification_status?: string | null
          identity_verified?: boolean
          is_founder?: boolean
          last_cp_relance_at?: string | null
          last_dashboard_visit_at?: string | null
          last_name?: string | null
          last_seen_at?: string | null
          latitude?: number | null
          longitude?: number | null
          onboarding_completed?: boolean
          onboarding_dismissed_at?: string | null
          onboarding_minimal_completed?: boolean
          place_status?: string | null
          place_status_at?: string | null
          postal_code?: string | null
          pro_specialty?: string | null
          pro_status?: Database["public"]["Enums"]["pro_profile_status_enum"]
          profile_completion?: number | null
          referral_code?: string | null
          referred_by?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          seo_dirty_at?: string | null
          seo_indexed_at?: string | null
          skill_categories?: string[] | null
          suspended_at?: string | null
          suspended_by?: string | null
          suspended_until?: string | null
          suspension_reason?: string | null
          updated_at?: string
        }
        Update: {
          account_status?: string
          alma_first_meeting_seen?: boolean
          alma_frequency?: Database["public"]["Enums"]["alma_frequency"]
          alma_hidden?: boolean
          alma_muted_categories?: string[]
          animal_experience?: string
          arrival_intent?: string | null
          arrival_welcome_seen_at?: string | null
          available_for_help?: boolean | null
          avatar_url?: string | null
          bio?: string | null
          boosted_until?: string | null
          cancellation_count?: number
          cancellations_as_proprio?: number
          certifications?: string[] | null
          city?: string | null
          completed_sits_count?: number
          country?: string
          cp_relance_count?: number | null
          created_at?: string
          custom_skills?: Json | null
          date_of_birth?: string | null
          departement_code?: string | null
          email?: string | null
          email_preferences?: NonNullable<Json>
          first_name?: string | null
          first_sit_email_sent_at?: string | null
          free_months_credit?: number | null
          geocode_attempts?: number
          helps_with?: string | null
          hero_image_index?: number | null
          id?: string
          identity_document_url?: string | null
          identity_selfie_url?: string | null
          identity_verification_status?: string | null
          identity_verified?: boolean
          is_founder?: boolean
          last_cp_relance_at?: string | null
          last_dashboard_visit_at?: string | null
          last_name?: string | null
          last_seen_at?: string | null
          latitude?: number | null
          longitude?: number | null
          onboarding_completed?: boolean
          onboarding_dismissed_at?: string | null
          onboarding_minimal_completed?: boolean
          place_status?: string | null
          place_status_at?: string | null
          postal_code?: string | null
          pro_specialty?: string | null
          pro_status?: Database["public"]["Enums"]["pro_profile_status_enum"]
          profile_completion?: number | null
          referral_code?: string | null
          referred_by?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          seo_dirty_at?: string | null
          seo_indexed_at?: string | null
          skill_categories?: string[] | null
          suspended_at?: string | null
          suspended_by?: string | null
          suspended_until?: string | null
          suspension_reason?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "profiles_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      properties: {
        Row: {
          accessible: boolean | null
          bedrooms_count: number | null
          car_required: boolean | null
          car_required_answered_at: string | null
          cover_photo_url: string | null
          created_at: string
          description: string | null
          environment:
            | Database["public"]["Enums"]["property_environment"]
            | null
          equipments: string[] | null
          id: string
          photos: string[] | null
          region_highlights: string | null
          rooms_count: number | null
          type: Database["public"]["Enums"]["property_type"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accessible?: boolean | null
          bedrooms_count?: number | null
          car_required?: boolean | null
          car_required_answered_at?: string | null
          cover_photo_url?: string | null
          created_at?: string
          description?: string | null
          environment?:
            | Database["public"]["Enums"]["property_environment"]
            | null
          equipments?: string[] | null
          id?: string
          photos?: string[] | null
          region_highlights?: string | null
          rooms_count?: number | null
          type?: Database["public"]["Enums"]["property_type"]
          user_id: string
        }
        Update: {
          accessible?: boolean | null
          bedrooms_count?: number | null
          car_required?: boolean | null
          car_required_answered_at?: string | null
          cover_photo_url?: string | null
          created_at?: string
          description?: string | null
          environment?:
            | Database["public"]["Enums"]["property_environment"]
            | null
          equipments?: string[] | null
          id?: string
          photos?: string[] | null
          region_highlights?: string | null
          rooms_count?: number | null
          type?: Database["public"]["Enums"]["property_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "properties_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "properties_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      push_delivery_jobs: {
        Row: {
          attempts: number
          available_at: string
          claim_expires_at: string | null
          claimed_at: string | null
          context_id: string | null
          created_at: string
          event_kind: string
          expires_at: string
          id: string
          last_error_code: string | null
          source_id: string
          status: string
          subscription_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          available_at?: string
          claim_expires_at?: string | null
          claimed_at?: string | null
          context_id?: string | null
          created_at?: string
          event_kind: string
          expires_at?: string
          id?: string
          last_error_code?: string | null
          source_id: string
          status?: string
          subscription_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attempts?: number
          available_at?: string
          claim_expires_at?: string | null
          claimed_at?: string | null
          context_id?: string | null
          created_at?: string
          event_kind?: string
          expires_at?: string
          id?: string
          last_error_code?: string | null
          source_id?: string
          status?: string
          subscription_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_delivery_jobs_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "push_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      push_nearby_jobs: {
        Row: {
          attempts: number
          available_at: string
          claim_expires_at: string | null
          claimed_at: string | null
          created_at: string
          expires_at: string
          id: string
          last_error_code: string | null
          notification_id: string
          sit_id: string
          status: string
          subscription_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          available_at?: string
          claim_expires_at?: string | null
          claimed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          last_error_code?: string | null
          notification_id: string
          sit_id: string
          status?: string
          subscription_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attempts?: number
          available_at?: string
          claim_expires_at?: string | null
          claimed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          last_error_code?: string | null
          notification_id?: string
          sit_id?: string
          status?: string
          subscription_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_nearby_jobs_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_nearby_jobs_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_nearby_jobs_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_nearby_jobs_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "push_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth_key: string
          created_at: string
          disabled_at: string | null
          disabled_reason: string | null
          enabled: boolean
          endpoint: string
          endpoint_host: string
          id: string
          last_success_at: string | null
          opt_in_applications: boolean
          opt_in_messages: boolean
          opt_in_nearby_sits: boolean
          p256dh_key: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth_key: string
          created_at?: string
          disabled_at?: string | null
          disabled_reason?: string | null
          enabled?: boolean
          endpoint: string
          endpoint_host: string
          id?: string
          last_success_at?: string | null
          opt_in_applications?: boolean
          opt_in_messages?: boolean
          opt_in_nearby_sits?: boolean
          p256dh_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auth_key?: string
          created_at?: string
          disabled_at?: string | null
          disabled_reason?: string | null
          enabled?: boolean
          endpoint?: string
          endpoint_host?: string
          id?: string
          last_success_at?: string | null
          opt_in_applications?: boolean
          opt_in_messages?: boolean
          opt_in_nearby_sits?: boolean
          p256dh_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      push_test_attempts: {
        Row: {
          created_at: string
          finished_at: string | null
          outcome: string
          provider_status: number | null
          request_id: string
          subscription_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          finished_at?: string | null
          outcome?: string
          provider_status?: number | null
          request_id: string
          subscription_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          finished_at?: string | null
          outcome?: string
          provider_status?: number | null
          request_id?: string
          subscription_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_test_attempts_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "push_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      redirects: {
        Row: {
          created_at: string
          hit_count: number
          last_hit_at: string | null
          notes: string | null
          redirect_type: number
          scope: string
          slug_from: string
          slug_to: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hit_count?: number
          last_hit_at?: string | null
          notes?: string | null
          redirect_type?: number
          scope?: string
          slug_from: string
          slug_to: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          hit_count?: number
          last_hit_at?: string | null
          notes?: string | null
          redirect_type?: number
          scope?: string
          slug_from?: string
          slug_to?: string
          updated_at?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string | null
          id: string
          referred_id: string | null
          referrer_id: string | null
          reward_applied_referred: boolean | null
          reward_applied_referrer: boolean | null
          status: string | null
          triggered_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          referred_id?: string | null
          referrer_id?: string | null
          reward_applied_referred?: boolean | null
          reward_applied_referrer?: boolean | null
          status?: string | null
          triggered_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          referred_id?: string | null
          referrer_id?: string | null
          reward_applied_referred?: boolean | null
          reward_applied_referrer?: boolean | null
          status?: string | null
          triggered_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referrals_referred_id_fkey"
            columns: ["referred_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "referrals_referred_id_fkey"
            columns: ["referred_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referred_id_fkey"
            columns: ["referred_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referred_id_fkey"
            columns: ["referred_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referred_id_fkey"
            columns: ["referred_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      reports: {
        Row: {
          action_taken: string | null
          admin_notes: string | null
          created_at: string
          details: string | null
          id: string
          member_message: string | null
          reason: string
          report_type: string
          reporter_id: string
          resolved_at: string | null
          resolved_by: string | null
          status: string
          target_id: string
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action_taken?: string | null
          admin_notes?: string | null
          created_at?: string
          details?: string | null
          id?: string
          member_message?: string | null
          reason?: string
          report_type?: string
          reporter_id: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          target_id: string
          target_type?: string
        }
        Update: {
          action_taken?: string | null
          admin_notes?: string | null
          created_at?: string
          details?: string | null
          id?: string
          member_message?: string | null
          reason?: string
          report_type?: string
          reporter_id?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          target_id?: string
          target_type?: string
        }
        Relationships: []
      }
      reputation_config: {
        Row: {
          key: string
          updated_at: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string | null
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      review_disputes: {
        Row: {
          admin_note: string | null
          category: string
          created_at: string
          disputer_id: string
          id: string
          member_message: string | null
          reason: string
          resolved_at: string | null
          resolved_by: string | null
          review_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          category: string
          created_at?: string
          disputer_id: string
          id?: string
          member_message?: string | null
          reason: string
          resolved_at?: string | null
          resolved_by?: string | null
          review_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          category?: string
          created_at?: string
          disputer_id?: string
          id?: string
          member_message?: string | null
          reason?: string
          resolved_at?: string | null
          resolved_by?: string | null
          review_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_disputes_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "avis_publics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_disputes_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          animal_care_rating: number | null
          cancellation_reason: string | null
          cancellation_response: string | null
          cancelled_by_role: string | null
          comment: string | null
          communication_rating: number | null
          created_at: string
          housing_condition_rating: number | null
          housing_respect_rating: number | null
          id: string
          instructions_clarity_rating: number | null
          listing_accuracy_rating: number | null
          mission_id: string | null
          moderation_hidden_at: string | null
          moderation_hidden_by: string | null
          moderation_status: string
          overall_rating: number
          published: boolean | null
          reliability_rating: number | null
          response_status: string | null
          response_submitted_at: string | null
          review_type: string | null
          reviewee_id: string
          reviewer_id: string
          selected_badges: string[]
          sit_id: string | null
          welcome_rating: number | null
          would_recommend: boolean | null
        }
        ComputedFields: never
        Insert: {
          animal_care_rating?: number | null
          cancellation_reason?: string | null
          cancellation_response?: string | null
          cancelled_by_role?: string | null
          comment?: string | null
          communication_rating?: number | null
          created_at?: string
          housing_condition_rating?: number | null
          housing_respect_rating?: number | null
          id?: string
          instructions_clarity_rating?: number | null
          listing_accuracy_rating?: number | null
          mission_id?: string | null
          moderation_hidden_at?: string | null
          moderation_hidden_by?: string | null
          moderation_status?: string
          overall_rating: number
          published?: boolean | null
          reliability_rating?: number | null
          response_status?: string | null
          response_submitted_at?: string | null
          review_type?: string | null
          reviewee_id: string
          reviewer_id: string
          selected_badges?: string[]
          sit_id?: string | null
          welcome_rating?: number | null
          would_recommend?: boolean | null
        }
        Update: {
          animal_care_rating?: number | null
          cancellation_reason?: string | null
          cancellation_response?: string | null
          cancelled_by_role?: string | null
          comment?: string | null
          communication_rating?: number | null
          created_at?: string
          housing_condition_rating?: number | null
          housing_respect_rating?: number | null
          id?: string
          instructions_clarity_rating?: number | null
          listing_accuracy_rating?: number | null
          mission_id?: string | null
          moderation_hidden_at?: string | null
          moderation_hidden_by?: string | null
          moderation_status?: string
          overall_rating?: number
          published?: boolean | null
          reliability_rating?: number | null
          response_status?: string | null
          response_submitted_at?: string | null
          review_type?: string | null
          reviewee_id?: string
          reviewer_id?: string
          selected_badges?: string[]
          sit_id?: string | null
          welcome_rating?: number | null
          would_recommend?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_entraide_proofs"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "reviews_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "reviews_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
        ]
      }
      seasonal_nurture_cohorts: {
        Row: {
          a_deja_publie: boolean | null
          derniere_visite: string | null
          frozen_at: string
          groupe: string
          period_key: string
          user_id: string
          zone: string | null
        }
        ComputedFields: never
        Insert: {
          a_deja_publie?: boolean | null
          derniere_visite?: string | null
          frozen_at?: string
          groupe: string
          period_key: string
          user_id: string
          zone?: string | null
        }
        Update: {
          a_deja_publie?: boolean | null
          derniere_visite?: string | null
          frozen_at?: string
          groupe?: string
          period_key?: string
          user_id?: string
          zone?: string | null
        }
        Relationships: []
      }
      seasonal_nurture_incidents: {
        Row: {
          constate_le: string
          groupe: string
          id: number
          motif: string
          period_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          constate_le?: string
          groupe: string
          id?: number
          motif: string
          period_key: string
          user_id: string
        }
        Update: {
          constate_le?: string
          groupe?: string
          id?: number
          motif?: string
          period_key?: string
          user_id?: string
        }
        Relationships: []
      }
      seasonal_periods: {
        Row: {
          active: boolean
          created_at: string
          key: string
          label: string
          period_end: string
          season_year: string
          send_at: string
          zone_a_start: string
          zone_b_start: string
          zone_c_start: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          key: string
          label: string
          period_end: string
          season_year: string
          send_at: string
          zone_a_start: string
          zone_b_start: string
          zone_c_start: string
        }
        Update: {
          active?: boolean
          created_at?: string
          key?: string
          label?: string
          period_end?: string
          season_year?: string
          send_at?: string
          zone_a_start?: string
          zone_b_start?: string
          zone_c_start?: string
        }
        Relationships: []
      }
      seo_action_log: {
        Row: {
          actor: string | null
          after: Json | null
          before: Json | null
          created_at: string
          id: string
          kind: string
          note: string | null
          path: string
        }
        ComputedFields: never
        Insert: {
          actor?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          id?: string
          kind: string
          note?: string | null
          path: string
        }
        Update: {
          actor?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          id?: string
          kind?: string
          note?: string | null
          path?: string
        }
        Relationships: []
      }
      seo_cache: {
        Row: {
          cache_key: string
          data: NonNullable<Json>
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          data?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Update: {
          cache_key?: string
          data?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_city_pages: {
        Row: {
          active_sits_count: number
          aggregate_cities: string[] | null
          allow_nearby_indexing: boolean
          canonical_url: string | null
          city: string
          content: string | null
          content_updated_at: string | null
          cover_image_url: string | null
          created_at: string
          department: string
          excerpt: string | null
          geocode_attempts: number
          geocoded_at: string | null
          h1_title: string
          hero_image_alt: string | null
          id: string
          intro_text: string
          latitude: number | null
          longitude: number | null
          meta_description: string
          meta_title: string
          nearby_sitter_count: number
          noindex: boolean | null
          published: boolean
          search_tsv: unknown
          seo_dirty_at: string | null
          sitter_count: number
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_sits_count?: number
          aggregate_cities?: string[] | null
          allow_nearby_indexing?: boolean
          canonical_url?: string | null
          city: string
          content?: string | null
          content_updated_at?: string | null
          cover_image_url?: string | null
          created_at?: string
          department: string
          excerpt?: string | null
          geocode_attempts?: number
          geocoded_at?: string | null
          h1_title?: string
          hero_image_alt?: string | null
          id?: string
          intro_text?: string
          latitude?: number | null
          longitude?: number | null
          meta_description?: string
          meta_title?: string
          nearby_sitter_count?: number
          noindex?: boolean | null
          published?: boolean
          search_tsv?: never
          seo_dirty_at?: string | null
          sitter_count?: number
          slug: string
          updated_at?: string
        }
        Update: {
          active_sits_count?: number
          aggregate_cities?: string[] | null
          allow_nearby_indexing?: boolean
          canonical_url?: string | null
          city?: string
          content?: string | null
          content_updated_at?: string | null
          cover_image_url?: string | null
          created_at?: string
          department?: string
          excerpt?: string | null
          geocode_attempts?: number
          geocoded_at?: string | null
          h1_title?: string
          hero_image_alt?: string | null
          id?: string
          intro_text?: string
          latitude?: number | null
          longitude?: number | null
          meta_description?: string
          meta_title?: string
          nearby_sitter_count?: number
          noindex?: boolean | null
          published?: boolean
          search_tsv?: never
          seo_dirty_at?: string | null
          sitter_count?: number
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_consumer_lease: {
        Row: {
          expires_at: string
          holder: string | null
          singleton: boolean
        }
        ComputedFields: never
        Insert: {
          expires_at?: string
          holder?: string | null
          singleton?: boolean
        }
        Update: {
          expires_at?: string
          holder?: string | null
          singleton?: boolean
        }
        Relationships: []
      }
      seo_department_pages: {
        Row: {
          active_sits_count: number
          created_at: string
          department: string
          h1_title: string
          highlights: string
          id: string
          intro_text: string
          meta_description: string
          meta_title: string
          noindex: boolean
          published: boolean
          region: string
          seo_dirty_at: string | null
          sitter_count: number
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_sits_count?: number
          created_at?: string
          department: string
          h1_title?: string
          highlights?: string
          id?: string
          intro_text?: string
          meta_description?: string
          meta_title?: string
          noindex?: boolean
          published?: boolean
          region?: string
          seo_dirty_at?: string | null
          sitter_count?: number
          slug: string
          updated_at?: string
        }
        Update: {
          active_sits_count?: number
          created_at?: string
          department?: string
          h1_title?: string
          highlights?: string
          id?: string
          intro_text?: string
          meta_description?: string
          meta_title?: string
          noindex?: boolean
          published?: boolean
          region?: string
          seo_dirty_at?: string | null
          sitter_count?: number
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_gsc_snapshots: {
        Row: {
          clicks: number
          created_at: string
          impressions: number
          key: string
          kind: string
          period_days: number
          period_end: string
          position: number | null
          top_page: string | null
        }
        ComputedFields: never
        Insert: {
          clicks?: number
          created_at?: string
          impressions?: number
          key: string
          kind: string
          period_days?: number
          period_end: string
          position?: number | null
          top_page?: string | null
        }
        Update: {
          clicks?: number
          created_at?: string
          impressions?: number
          key?: string
          kind?: string
          period_days?: number
          period_end?: string
          position?: number | null
          top_page?: string | null
        }
        Relationships: []
      }
      seo_render_allowance: {
        Row: {
          created_at: string
          expires_at: string
          reason: string | null
          remaining: number
          singleton: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          reason?: string | null
          remaining: number
          singleton?: boolean
        }
        Update: {
          created_at?: string
          expires_at?: string
          reason?: string | null
          remaining?: number
          singleton?: boolean
        }
        Relationships: []
      }
      seo_render_budget: {
        Row: {
          attempts: number
          month: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          month: string
        }
        Update: {
          attempts?: number
          month?: string
        }
        Relationships: []
      }
      seo_url_outbox: {
        Row: {
          dirty_at: string
          first_dirty_at: string
          next_attempt_at: string
          path: string
        }
        ComputedFields: never
        Insert: {
          dirty_at?: string
          first_dirty_at?: string
          next_attempt_at?: string
          path: string
        }
        Update: {
          dirty_at?: string
          first_dirty_at?: string
          next_attempt_at?: string
          path?: string
        }
        Relationships: []
      }
      sit_date_changes: {
        Row: {
          changed_at: string
          changed_by: string | null
          changed_by_role: string | null
          id: string
          new_end_date: string | null
          new_start_date: string | null
          old_end_date: string | null
          old_start_date: string | null
          sit_id: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          changed_by_role?: string | null
          id?: string
          new_end_date?: string | null
          new_start_date?: string | null
          old_end_date?: string | null
          old_start_date?: string | null
          sit_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          changed_by_role?: string | null
          id?: string
          new_end_date?: string | null
          new_start_date?: string | null
          old_end_date?: string | null
          old_start_date?: string | null
          sit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sit_date_changes_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sit_date_changes_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sit_date_changes_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
        ]
      }
      sit_invitations: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          kind: string
          message: string | null
          owner_id: string
          responded_at: string | null
          sit_id: string
          sitter_id: string
          status: string
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          kind?: string
          message?: string | null
          owner_id: string
          responded_at?: string | null
          sit_id: string
          sitter_id: string
          status?: string
          viewed_at?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          kind?: string
          message?: string | null
          owner_id?: string
          responded_at?: string | null
          sit_id?: string
          sitter_id?: string
          status?: string
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sit_invitations_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sit_invitations_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sit_invitations_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
        ]
      }
      sit_notification_claim_stats: {
        Row: {
          day: string
          granted: number
          held_by: NonNullable<Json>
          refused: number
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          day?: string
          granted?: number
          held_by?: NonNullable<Json>
          refused?: number
          source: string
          updated_at?: string
        }
        Update: {
          day?: string
          granted?: number
          held_by?: NonNullable<Json>
          refused?: number
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      sit_notification_log: {
        Row: {
          created_at: string
          idempotency_key: string
          notification_date: string
          release_reason: string | null
          released_at: string | null
          sit_ids: string[]
          source: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          idempotency_key: string
          notification_date?: string
          release_reason?: string | null
          released_at?: string | null
          sit_ids?: string[]
          source: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          idempotency_key?: string
          notification_date?: string
          release_reason?: string | null
          released_at?: string | null
          sit_ids?: string[]
          source?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      sit_pet_snapshots: {
        Row: {
          breed: string | null
          captured_at: string
          name: string | null
          origin: string
          pet_id: string
          sit_id: string
          species: string
        }
        ComputedFields: never
        Insert: {
          breed?: string | null
          captured_at?: string
          name?: string | null
          origin?: string
          pet_id: string
          sit_id: string
          species: string
        }
        Update: {
          breed?: string | null
          captured_at?: string
          name?: string | null
          origin?: string
          pet_id?: string
          sit_id?: string
          species?: string
        }
        Relationships: [
          {
            foreignKeyName: "sit_pet_snapshots_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sit_pet_snapshots_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sit_pet_snapshots_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
        ]
      }
      sit_status_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: string
          new_status: string
          old_status: string | null
          reason: string | null
          sit_id: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_status: string
          old_status?: string | null
          reason?: string | null
          sit_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          new_status?: string
          old_status?: string | null
          reason?: string | null
          sit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sit_status_history_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sit_status_history_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sit_status_history_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
        ]
      }
      sits: {
        Row: {
          absence_reason: string | null
          accepting_applications: boolean
          accepts_sitter_children: string | null
          accepts_sitter_pets: string | null
          animaux_override: string | null
          availability_nudge_sent_at: string | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          city: string | null
          country: string | null
          cover_photo_url: string | null
          created_at: string
          daily_routine: string | null
          departement_code: string | null
          draft_hold_reason: string | null
          draft_hold_reason_at: string | null
          end_date: string | null
          environments: string[]
          flexibility_notes: string | null
          flexible_dates: boolean | null
          hidden_at: string | null
          hidden_by: string | null
          id: string
          is_urgent: boolean
          last_unpublished_reason: string | null
          logement_override: string | null
          max_applications: number | null
          min_gardien_sits: number
          moderation_hidden_at: string | null
          moderation_hidden_by: string | null
          open_to: string[] | null
          owner_message: string | null
          property_id: string
          published_at: string | null
          reminder_j48_sent: boolean | null
          reminder_j7_sent: boolean | null
          review_j1_sent: boolean | null
          review_j10_sent: boolean
          review_j20_sent: boolean
          review_j5_sent: boolean | null
          sitter_expectations: string | null
          slug: string | null
          specific_expectations: string | null
          start_date: string | null
          status: Database["public"]["Enums"]["sit_status"]
          status_before_hidden: string | null
          title: string
          unpublished_at: string | null
          updated_at: string
          user_id: string
          home_cover_score: number | null
        }
        ComputedFields: "home_cover_score"
        Insert: {
          absence_reason?: string | null
          accepting_applications?: boolean
          accepts_sitter_children?: string | null
          accepts_sitter_pets?: string | null
          animaux_override?: string | null
          availability_nudge_sent_at?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          city?: string | null
          country?: string | null
          cover_photo_url?: string | null
          created_at?: string
          daily_routine?: string | null
          departement_code?: string | null
          draft_hold_reason?: string | null
          draft_hold_reason_at?: string | null
          end_date?: string | null
          environments?: string[]
          flexibility_notes?: string | null
          flexible_dates?: boolean | null
          hidden_at?: string | null
          hidden_by?: string | null
          id?: string
          is_urgent?: boolean
          last_unpublished_reason?: string | null
          logement_override?: string | null
          max_applications?: number | null
          min_gardien_sits?: number
          moderation_hidden_at?: string | null
          moderation_hidden_by?: string | null
          open_to?: string[] | null
          owner_message?: string | null
          property_id: string
          published_at?: string | null
          reminder_j48_sent?: boolean | null
          reminder_j7_sent?: boolean | null
          review_j1_sent?: boolean | null
          review_j10_sent?: boolean
          review_j20_sent?: boolean
          review_j5_sent?: boolean | null
          sitter_expectations?: string | null
          slug?: string | null
          specific_expectations?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["sit_status"]
          status_before_hidden?: string | null
          title?: string
          unpublished_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          absence_reason?: string | null
          accepting_applications?: boolean
          accepts_sitter_children?: string | null
          accepts_sitter_pets?: string | null
          animaux_override?: string | null
          availability_nudge_sent_at?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          city?: string | null
          country?: string | null
          cover_photo_url?: string | null
          created_at?: string
          daily_routine?: string | null
          departement_code?: string | null
          draft_hold_reason?: string | null
          draft_hold_reason_at?: string | null
          end_date?: string | null
          environments?: string[]
          flexibility_notes?: string | null
          flexible_dates?: boolean | null
          hidden_at?: string | null
          hidden_by?: string | null
          id?: string
          is_urgent?: boolean
          last_unpublished_reason?: string | null
          logement_override?: string | null
          max_applications?: number | null
          min_gardien_sits?: number
          moderation_hidden_at?: string | null
          moderation_hidden_by?: string | null
          open_to?: string[] | null
          owner_message?: string | null
          property_id?: string
          published_at?: string | null
          reminder_j48_sent?: boolean | null
          reminder_j7_sent?: boolean | null
          review_j1_sent?: boolean | null
          review_j10_sent?: boolean
          review_j20_sent?: boolean
          review_j5_sent?: boolean | null
          sitter_expectations?: string | null
          slug?: string | null
          specific_expectations?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["sit_status"]
          status_before_hidden?: string | null
          title?: string
          unpublished_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sits_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      sitter_digest_queue: {
        Row: {
          affinity_score: number | null
          distance_km: number | null
          id: string
          queued_at: string
          sent_at: string | null
          sit_id: string
          sitter_id: string
          skip_reason: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          affinity_score?: number | null
          distance_km?: number | null
          id?: string
          queued_at?: string
          sent_at?: string | null
          sit_id: string
          sitter_id: string
          skip_reason?: string | null
          status?: string
        }
        Update: {
          affinity_score?: number | null
          distance_km?: number | null
          id?: string
          queued_at?: string
          sent_at?: string | null
          sit_id?: string
          sitter_id?: string
          skip_reason?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "sitter_digest_queue_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_digest_queue_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_digest_queue_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_digest_queue_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "sitter_digest_queue_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_digest_queue_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_digest_queue_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_digest_queue_sitter_id_fkey"
            columns: ["sitter_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      sitter_gallery: {
        Row: {
          animal_breed: string | null
          animal_type: string | null
          caption: string
          city: string | null
          created_at: string
          id: string
          photo_date: string | null
          photo_url: string
          sit_id: string | null
          source: Database["public"]["Enums"]["gallery_source"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          animal_breed?: string | null
          animal_type?: string | null
          caption?: string
          city?: string | null
          created_at?: string
          id?: string
          photo_date?: string | null
          photo_url: string
          sit_id?: string | null
          source?: Database["public"]["Enums"]["gallery_source"]
          user_id: string
        }
        Update: {
          animal_breed?: string | null
          animal_type?: string | null
          caption?: string
          city?: string | null
          created_at?: string
          id?: string
          photo_date?: string | null
          photo_url?: string
          sit_id?: string | null
          source?: Database["public"]["Enums"]["gallery_source"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sitter_gallery_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_gallery_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_gallery_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "sitter_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      sitter_profiles: {
        Row: {
          accompanied_by: string | null
          animal_types: string[] | null
          availability_dates: Json | null
          availability_during: string | null
          bonus_skills: string[] | null
          competences: string[] | null
          created_at: string
          demanding_breeds_ok: boolean | null
          dog_sizes_accepted: string[]
          experience_years: string | null
          farm_animals_ok: boolean | null
          geographic_radius: number | null
          guard_experience: string
          handover_preference: string | null
          has_license: boolean | null
          has_vehicle: boolean | null
          household_composition: string[] | null
          id: string
          indoor_cats_only: boolean | null
          interests: string[] | null
          is_available: boolean
          languages: string[] | null
          life_pace: string | null
          lifestyle: string[] | null
          max_duration: number | null
          meeting_preference: string[] | null
          min_duration: number | null
          min_notice: string | null
          min_stay_duration: string | null
          motivation: string | null
          other_passions: string[]
          own_animals: string[]
          prefer_visitors: boolean | null
          preferences_notes: string | null
          preferred_environments: string[] | null
          preferred_frequency: string | null
          preferred_periods: string[] | null
          references_text: string | null
          reply_median_minutes: number | null
          reply_stats_updated_at: string | null
          sensitivities: string[]
          sitter_type: string | null
          smoker: boolean | null
          special_animal_skills: string[]
          strict_rules_ok: boolean | null
          travel_zones: string[] | null
          travels_with_children: boolean | null
          travels_with_own_animals: boolean | null
          updated_at: string
          user_id: string
          vehicle_type: string | null
          work_during_sit: string | null
        }
        ComputedFields: never
        Insert: {
          accompanied_by?: string | null
          animal_types?: string[] | null
          availability_dates?: Json | null
          availability_during?: string | null
          bonus_skills?: string[] | null
          competences?: string[] | null
          created_at?: string
          demanding_breeds_ok?: boolean | null
          dog_sizes_accepted?: string[]
          experience_years?: string | null
          farm_animals_ok?: boolean | null
          geographic_radius?: number | null
          guard_experience?: string
          handover_preference?: string | null
          has_license?: boolean | null
          has_vehicle?: boolean | null
          household_composition?: string[] | null
          id?: string
          indoor_cats_only?: boolean | null
          interests?: string[] | null
          is_available?: boolean
          languages?: string[] | null
          life_pace?: string | null
          lifestyle?: string[] | null
          max_duration?: number | null
          meeting_preference?: string[] | null
          min_duration?: number | null
          min_notice?: string | null
          min_stay_duration?: string | null
          motivation?: string | null
          other_passions?: string[]
          own_animals?: string[]
          prefer_visitors?: boolean | null
          preferences_notes?: string | null
          preferred_environments?: string[] | null
          preferred_frequency?: string | null
          preferred_periods?: string[] | null
          references_text?: string | null
          reply_median_minutes?: number | null
          reply_stats_updated_at?: string | null
          sensitivities?: string[]
          sitter_type?: string | null
          smoker?: boolean | null
          special_animal_skills?: string[]
          strict_rules_ok?: boolean | null
          travel_zones?: string[] | null
          travels_with_children?: boolean | null
          travels_with_own_animals?: boolean | null
          updated_at?: string
          user_id: string
          vehicle_type?: string | null
          work_during_sit?: string | null
        }
        Update: {
          accompanied_by?: string | null
          animal_types?: string[] | null
          availability_dates?: Json | null
          availability_during?: string | null
          bonus_skills?: string[] | null
          competences?: string[] | null
          created_at?: string
          demanding_breeds_ok?: boolean | null
          dog_sizes_accepted?: string[]
          experience_years?: string | null
          farm_animals_ok?: boolean | null
          geographic_radius?: number | null
          guard_experience?: string
          handover_preference?: string | null
          has_license?: boolean | null
          has_vehicle?: boolean | null
          household_composition?: string[] | null
          id?: string
          indoor_cats_only?: boolean | null
          interests?: string[] | null
          is_available?: boolean
          languages?: string[] | null
          life_pace?: string | null
          lifestyle?: string[] | null
          max_duration?: number | null
          meeting_preference?: string[] | null
          min_duration?: number | null
          min_notice?: string | null
          min_stay_duration?: string | null
          motivation?: string | null
          other_passions?: string[]
          own_animals?: string[]
          prefer_visitors?: boolean | null
          preferences_notes?: string | null
          preferred_environments?: string[] | null
          preferred_frequency?: string | null
          preferred_periods?: string[] | null
          references_text?: string | null
          reply_median_minutes?: number | null
          reply_stats_updated_at?: string | null
          sensitivities?: string[]
          sitter_type?: string | null
          smoker?: boolean | null
          special_animal_skills?: string[]
          strict_rules_ok?: boolean | null
          travel_zones?: string[] | null
          travels_with_children?: boolean | null
          travels_with_own_animals?: boolean | null
          updated_at?: string
          user_id?: string
          vehicle_type?: string | null
          work_during_sit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      skills_library: {
        Row: {
          ai_checked_at: string | null
          ai_duplicate_of_label: string | null
          ai_reason: string | null
          ai_suggested_label: string | null
          ai_verdict: string | null
          category: string | null
          created_at: string
          first_submitted_by: string | null
          id: string
          label: string
          merged_into: string | null
          normalized_label: string
          status: string
          usage_count: number
        }
        ComputedFields: never
        Insert: {
          ai_checked_at?: string | null
          ai_duplicate_of_label?: string | null
          ai_reason?: string | null
          ai_suggested_label?: string | null
          ai_verdict?: string | null
          category?: string | null
          created_at?: string
          first_submitted_by?: string | null
          id?: string
          label: string
          merged_into?: string | null
          normalized_label: string
          status?: string
          usage_count?: number
        }
        Update: {
          ai_checked_at?: string | null
          ai_duplicate_of_label?: string | null
          ai_reason?: string | null
          ai_suggested_label?: string | null
          ai_verdict?: string | null
          category?: string | null
          created_at?: string
          first_submitted_by?: string | null
          id?: string
          label?: string
          merged_into?: string | null
          normalized_label?: string
          status?: string
          usage_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "skills_library_first_submitted_by_fkey"
            columns: ["first_submitted_by"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "skills_library_first_submitted_by_fkey"
            columns: ["first_submitted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skills_library_first_submitted_by_fkey"
            columns: ["first_submitted_by"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skills_library_first_submitted_by_fkey"
            columns: ["first_submitted_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skills_library_first_submitted_by_fkey"
            columns: ["first_submitted_by"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "skills_library_merged_into_fkey"
            columns: ["merged_into"]
            isOneToOne: false
            referencedRelation: "skills_library"
            referencedColumns: ["id"]
          },
        ]
      }
      small_mission_response_thanks: {
        Row: {
          created_at: string
          response_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          response_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          response_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "small_mission_response_thanks_response_id_fkey"
            columns: ["response_id"]
            isOneToOne: false
            referencedRelation: "small_mission_responses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_mission_response_thanks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "small_mission_response_thanks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_mission_response_thanks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_mission_response_thanks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_mission_response_thanks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      small_mission_responses: {
        Row: {
          accepted_at: string | null
          choose_prompt_sent_at: string | null
          conversation_id: string | null
          created_at: string
          decline_reason: string | null
          exchange_date: string | null
          exchange_offer: string | null
          helpful_count: number
          id: string
          message: string
          mission_id: string
          need_description: string | null
          reactivated_at: string | null
          responder_id: string
          status: Database["public"]["Enums"]["small_mission_response_status"]
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          choose_prompt_sent_at?: string | null
          conversation_id?: string | null
          created_at?: string
          decline_reason?: string | null
          exchange_date?: string | null
          exchange_offer?: string | null
          helpful_count?: number
          id?: string
          message?: string
          mission_id: string
          need_description?: string | null
          reactivated_at?: string | null
          responder_id: string
          status?: Database["public"]["Enums"]["small_mission_response_status"]
        }
        Update: {
          accepted_at?: string | null
          choose_prompt_sent_at?: string | null
          conversation_id?: string | null
          created_at?: string
          decline_reason?: string | null
          exchange_date?: string | null
          exchange_offer?: string | null
          helpful_count?: number
          id?: string
          message?: string
          mission_id?: string
          need_description?: string | null
          reactivated_at?: string | null
          responder_id?: string
          status?: Database["public"]["Enums"]["small_mission_response_status"]
        }
        Relationships: [
          {
            foreignKeyName: "small_mission_responses_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_mission_responses_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_entraide_proofs"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "small_mission_responses_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_mission_responses_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_mission_responses_responder_id_fkey"
            columns: ["responder_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "small_mission_responses_responder_id_fkey"
            columns: ["responder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_mission_responses_responder_id_fkey"
            columns: ["responder_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_mission_responses_responder_id_fkey"
            columns: ["responder_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_mission_responses_responder_id_fkey"
            columns: ["responder_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      small_missions: {
        Row: {
          accepting_applications: boolean
          category: Database["public"]["Enums"]["small_mission_category"]
          ce_que_vous_apprendrez: string | null
          city: string
          close_reason: string | null
          closed_at: string | null
          created_at: string
          date_needed: string | null
          declarations: Json | null
          description: string
          duration_estimate: string
          end_date: string | null
          exchange_offer: string
          hebergement: string | null
          hidden_at: string | null
          hidden_by: string | null
          id: string
          last_wave_at: string | null
          latitude: number | null
          longitude: number | null
          max_participants: number | null
          meetup_prompt_sent_at: string | null
          mission_type: Database["public"]["Enums"]["mission_type_enum"]
          moderation_hidden_at: string | null
          moderation_hidden_by: string | null
          mois_accueil: string[]
          nature_projet: string | null
          notify_after: string | null
          offre: string[]
          pet_size: string | null
          pet_species: string | null
          photos: string[]
          postal_code: string
          repas: boolean
          savoir_faire_attendus: string[]
          savoir_faire_transmis: string[]
          sit_mode: Database["public"]["Enums"]["mission_sit_mode"] | null
          slug: string
          status: Database["public"]["Enums"]["small_mission_status"]
          status_before_hidden: string | null
          title: string
          updated_at: string
          user_id: string
          view_count: number
          wave_count: number
          wave_exhausted_at: string | null
          wave_radius_floor: number
        }
        ComputedFields: never
        Insert: {
          accepting_applications?: boolean
          category?: Database["public"]["Enums"]["small_mission_category"]
          ce_que_vous_apprendrez?: string | null
          city?: string
          close_reason?: string | null
          closed_at?: string | null
          created_at?: string
          date_needed?: string | null
          declarations?: Json | null
          description?: string
          duration_estimate?: string
          end_date?: string | null
          exchange_offer?: string
          hebergement?: string | null
          hidden_at?: string | null
          hidden_by?: string | null
          id?: string
          last_wave_at?: string | null
          latitude?: number | null
          longitude?: number | null
          max_participants?: number | null
          meetup_prompt_sent_at?: string | null
          mission_type?: Database["public"]["Enums"]["mission_type_enum"]
          moderation_hidden_at?: string | null
          moderation_hidden_by?: string | null
          mois_accueil?: string[]
          nature_projet?: string | null
          notify_after?: string | null
          offre?: string[]
          pet_size?: string | null
          pet_species?: string | null
          photos?: string[]
          postal_code?: string
          repas?: boolean
          savoir_faire_attendus?: string[]
          savoir_faire_transmis?: string[]
          sit_mode?: Database["public"]["Enums"]["mission_sit_mode"] | null
          slug: string
          status?: Database["public"]["Enums"]["small_mission_status"]
          status_before_hidden?: string | null
          title?: string
          updated_at?: string
          user_id: string
          view_count?: number
          wave_count?: number
          wave_exhausted_at?: string | null
          wave_radius_floor?: number
        }
        Update: {
          accepting_applications?: boolean
          category?: Database["public"]["Enums"]["small_mission_category"]
          ce_que_vous_apprendrez?: string | null
          city?: string
          close_reason?: string | null
          closed_at?: string | null
          created_at?: string
          date_needed?: string | null
          declarations?: Json | null
          description?: string
          duration_estimate?: string
          end_date?: string | null
          exchange_offer?: string
          hebergement?: string | null
          hidden_at?: string | null
          hidden_by?: string | null
          id?: string
          last_wave_at?: string | null
          latitude?: number | null
          longitude?: number | null
          max_participants?: number | null
          meetup_prompt_sent_at?: string | null
          mission_type?: Database["public"]["Enums"]["mission_type_enum"]
          moderation_hidden_at?: string | null
          moderation_hidden_by?: string | null
          mois_accueil?: string[]
          nature_projet?: string | null
          notify_after?: string | null
          offre?: string[]
          pet_size?: string | null
          pet_species?: string | null
          photos?: string[]
          postal_code?: string
          repas?: boolean
          savoir_faire_attendus?: string[]
          savoir_faire_transmis?: string[]
          sit_mode?: Database["public"]["Enums"]["mission_sit_mode"] | null
          slug?: string
          status?: Database["public"]["Enums"]["small_mission_status"]
          status_before_hidden?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          view_count?: number
          wave_count?: number
          wave_exhausted_at?: string | null
          wave_radius_floor?: number
        }
        Relationships: [
          {
            foreignKeyName: "small_missions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "small_missions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_missions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_missions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_missions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          admin_override: boolean | null
          admin_override_note: string | null
          created_at: string
          current_period_start: string | null
          expires_at: string | null
          expiry_30d_sent: boolean
          expiry_7d_sent: boolean
          id: string
          plan: Database["public"]["Enums"]["subscription_plan"]
          started_at: string
          status: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_type: string | null
          trial_end: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_override?: boolean | null
          admin_override_note?: string | null
          created_at?: string
          current_period_start?: string | null
          expires_at?: string | null
          expiry_30d_sent?: boolean
          expiry_7d_sent?: boolean
          id?: string
          plan: Database["public"]["Enums"]["subscription_plan"]
          started_at?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_type?: string | null
          trial_end?: string | null
          user_id: string
        }
        Update: {
          admin_override?: boolean | null
          admin_override_note?: string | null
          created_at?: string
          current_period_start?: string | null
          expires_at?: string | null
          expiry_30d_sent?: boolean
          expiry_7d_sent?: boolean
          id?: string
          plan?: Database["public"]["Enums"]["subscription_plan"]
          started_at?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_type?: string | null
          trial_end?: string | null
          user_id?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_journeys: {
        Row: {
          completed_at: string | null
          created_at: string
          current_step: number
          exit_reason: string | null
          id: string
          last_step_at: string | null
          sequence_key: string
          started_at: string
          status: string
          transient_failure_count: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          current_step?: number
          exit_reason?: string | null
          id?: string
          last_step_at?: string | null
          sequence_key: string
          started_at?: string
          status?: string
          transient_failure_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          current_step?: number
          exit_reason?: string | null
          id?: string
          last_step_at?: string | null
          sequence_key?: string
          started_at?: string
          status?: string
          transient_failure_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      volunteer_availability: {
        Row: {
          available: boolean
          created_at: string
          current_association: string | null
          departments: string[]
          frequency: string | null
          skills: string[]
          structure_types: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          created_at?: string
          current_association?: string | null
          departments?: string[]
          frequency?: string | null
          skills?: string[]
          structure_types?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          available?: boolean
          created_at?: string
          current_association?: string | null
          departments?: string[]
          frequency?: string | null
          skills?: string[]
          structure_types?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "volunteer_availability_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "volunteer_availability_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "volunteer_availability_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "volunteer_availability_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "volunteer_availability_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      walk_thanks: {
        Row: {
          created_at: string
          sit_id: string | null
          user_id: string
          walk_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          sit_id?: string | null
          user_id: string
          walk_id: string
        }
        Update: {
          created_at?: string
          sit_id?: string | null
          user_id?: string
          walk_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "walk_thanks_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walk_thanks_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walk_thanks_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walk_thanks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "walk_thanks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walk_thanks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walk_thanks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walk_thanks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "walk_thanks_walk_id_fkey"
            columns: ["walk_id"]
            isOneToOne: false
            referencedRelation: "walks"
            referencedColumns: ["id"]
          },
        ]
      }
      walks: {
        Row: {
          author_id: string
          auto_flags: string[]
          body: string
          city: string
          created_at: string
          departement_code: string | null
          distance_band: string | null
          duration_min: number
          guide_slug: string | null
          id: string
          kind: string
          leash: string
          name: string | null
          photos: string[]
          property_id: string | null
          published_at: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          shade: boolean
          shape: string | null
          share_in_guide: boolean
          slug: string | null
          source_sit_id: string | null
          start_label: string
          start_lat: number
          start_lng: number
          start_place_id: string | null
          status: string
          thanks_count: number
          updated_at: string
          water: boolean
        }
        ComputedFields: never
        Insert: {
          author_id: string
          auto_flags?: string[]
          body: string
          city: string
          created_at?: string
          departement_code?: string | null
          distance_band?: string | null
          duration_min: number
          guide_slug?: string | null
          id?: string
          kind: string
          leash?: string
          name?: string | null
          photos?: string[]
          property_id?: string | null
          published_at?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          shade?: boolean
          shape?: string | null
          share_in_guide?: boolean
          slug?: string | null
          source_sit_id?: string | null
          start_label: string
          start_lat: number
          start_lng: number
          start_place_id?: string | null
          status?: string
          thanks_count?: number
          updated_at?: string
          water?: boolean
        }
        Update: {
          author_id?: string
          auto_flags?: string[]
          body?: string
          city?: string
          created_at?: string
          departement_code?: string | null
          distance_band?: string | null
          duration_min?: number
          guide_slug?: string | null
          id?: string
          kind?: string
          leash?: string
          name?: string | null
          photos?: string[]
          property_id?: string | null
          published_at?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          shade?: boolean
          shape?: string | null
          share_in_guide?: boolean
          slug?: string | null
          source_sit_id?: string | null
          start_label?: string
          start_lat?: number
          start_lng?: number
          start_place_id?: string | null
          status?: string
          thanks_count?: number
          updated_at?: string
          water?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "walks_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "walks_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walks_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walks_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walks_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "walks_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walks_source_sit_id_fkey"
            columns: ["source_sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walks_source_sit_id_fkey"
            columns: ["source_sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walks_source_sit_id_fkey"
            columns: ["source_sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
        ]
      }
      worker_locks: {
        Row: {
          lock_key: string
          locked_by: string | null
          locked_until: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          lock_key: string
          locked_by?: string | null
          locked_until: string
          updated_at?: string
        }
        Update: {
          lock_key?: string
          locked_by?: string | null
          locked_until?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      admin_sit_notification_claims_daily: {
        Row: {
          creneaux_obtenus: number | null
          day: string | null
          held_by: Json | null
          reservations_accordees: number | null
          reservations_refusees: number | null
          source: string | null
          taux_refus_pct: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      alma_public_tips: {
        Row: {
          content: string | null
          context_filter: Json | null
          fact_type: string | null
          id: string | null
          needs_pro_referral: boolean | null
          seasonal_end_month: number | null
          seasonal_start_month: number | null
          source_url: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          context_filter?: Json | null
          fact_type?: string | null
          id?: string | null
          needs_pro_referral?: boolean | null
          seasonal_end_month?: number | null
          seasonal_start_month?: number | null
          source_url?: string | null
        }
        Update: {
          content?: string | null
          context_filter?: Json | null
          fact_type?: string | null
          id?: string | null
          needs_pro_referral?: boolean | null
          seasonal_end_month?: number | null
          seasonal_start_month?: number | null
          source_url?: string | null
        }
        Relationships: []
      }
      avis_publics: {
        Row: {
          animal_care_rating: number | null
          comment: string | null
          communication_rating: number | null
          created_at: string | null
          housing_condition_rating: number | null
          housing_respect_rating: number | null
          id: string | null
          instructions_clarity_rating: number | null
          listing_accuracy_rating: number | null
          moderation_status: string | null
          overall_rating: number | null
          published: boolean | null
          reliability_rating: number | null
          review_type: string | null
          reviewee_id: string | null
          reviewer_id: string | null
          sit_id: string | null
          welcome_rating: number | null
          would_recommend: boolean | null
        }
        ComputedFields: never
        Insert: {
          animal_care_rating?: number | null
          comment?: string | null
          communication_rating?: number | null
          created_at?: string | null
          housing_condition_rating?: number | null
          housing_respect_rating?: number | null
          id?: string | null
          instructions_clarity_rating?: number | null
          listing_accuracy_rating?: number | null
          moderation_status?: string | null
          overall_rating?: number | null
          published?: boolean | null
          reliability_rating?: number | null
          review_type?: string | null
          reviewee_id?: string | null
          reviewer_id?: string | null
          sit_id?: string | null
          welcome_rating?: number | null
          would_recommend?: boolean | null
        }
        Update: {
          animal_care_rating?: number | null
          comment?: string | null
          communication_rating?: number | null
          created_at?: string | null
          housing_condition_rating?: number | null
          housing_respect_rating?: number | null
          id?: string | null
          instructions_clarity_rating?: number | null
          listing_accuracy_rating?: number | null
          moderation_status?: string | null
          overall_rating?: number | null
          published?: boolean | null
          reliability_rating?: number | null
          review_type?: string | null
          reviewee_id?: string | null
          reviewer_id?: string | null
          sit_id?: string | null
          welcome_rating?: number | null
          would_recommend?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
          {
            foreignKeyName: "reviews_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
        ]
      }
      email_click_rates: {
        Row: {
          click_rate_pct: number | null
          click_to_open_pct: number | null
          clicked: number | null
          opened: number | null
          send_day: string | null
          sent: number | null
          template_name: string | null
          total_clicks: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      email_delivery_stats: {
        Row: {
          bounce_rate: number | null
          bounced: number | null
          click_rate: number | null
          clicked: number | null
          complained: number | null
          day: string | null
          delivered: number | null
          open_rate: number | null
          opened: number | null
          sent: number | null
          template_name: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      email_idempotency_daily_counts: {
        Row: {
          day: string | null
          hit_type: string | null
          hits: number | null
          template_name: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      email_pipeline_health: {
        Row: {
          attempts_1h: number | null
          deferred_abandoned_24h: number | null
          deferred_attempts_ge_3: number | null
          deferred_expired_24h: number | null
          deferred_oldest_age_seconds: number | null
          deferred_pending_over_24h: number | null
          deferred_pending_over_2h: number | null
          deferred_pending_total: number | null
          deferred_stale_rows: Json | null
          deferred_transactional_overdue_2h: number | null
          dlq_last_hour: number | null
          failure_rate_1h: number | null
          last_run_age_seconds: number | null
          last_run_at: string | null
          oldest_pending_age_seconds: number | null
          retry_after_until: string | null
          stuck_rate_limit: boolean | null
        }
        ComputedFields: never
        Relationships: []
      }
      helper_recognition_stats: {
        Row: {
          selected_count: number | null
          useful_count: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "small_mission_responses_responder_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "small_mission_responses_responder_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_mission_responses_responder_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_mission_responses_responder_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_mission_responses_responder_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      keys_grade_stats: {
        Row: {
          active_weeks: number | null
          facts: number | null
          families: number | null
          level: number | null
          owner_level: number | null
          owner_sits: number | null
          points: number | null
          published: boolean | null
          returning_sitter: boolean | null
          sitter_level: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      mass_email_click_rates: {
        Row: {
          click_rate_pct: number | null
          click_to_open_pct: number | null
          clicked: number | null
          created_at: string | null
          dedupe_key: string | null
          mapped_to_provider: number | null
          mass_email_id: string | null
          opened: number | null
          recipients: number | null
          subject: string | null
          total_clicks: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      mass_email_stats: {
        Row: {
          bounced_count: number | null
          click_rate: number | null
          click_through_rate: number | null
          complained_count: number | null
          created_at: string | null
          delivered_count: number | null
          mass_email_id: string | null
          open_rate: number | null
          recipients_count: number | null
          segment: string | null
          subject: string | null
          total_clicks: number | null
          total_opens: number | null
          tracked_count: number | null
          unique_clicks: number | null
          unique_opens: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      member_cards_public: {
        Row: {
          card_code: string | null
          famille: string | null
          position: number | null
          titre: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "keys_member_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "keys_member_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      member_grades_public: {
        Row: {
          commune: string | null
          level: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      member_keys: {
        Row: {
          confirmed_facts: number | null
          last_event_at: string | null
          points: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      member_menagerie_public: {
        Row: {
          animals: number | null
          breeds: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      member_owner_profiles: {
        Row: {
          competences: string[] | null
          competences_disponible: boolean | null
          environments: string[] | null
          experience_required: boolean | null
          handover_preference: string | null
          home_ambiance: string[] | null
          interests: string[] | null
          languages: string[] | null
          life_pace: string | null
          meeting_preference: string[] | null
          news_format: string[] | null
          news_frequency: string | null
          overnight_guest: string | null
          preferred_sitter_types: string[] | null
          presence_expected: string | null
          rules_notes: string | null
          smoker_accepted: string | null
          space_usage: string[] | null
          specific_expectations: string | null
          user_id: string | null
          visits_allowed: string | null
          welcome_notes: string | null
        }
        ComputedFields: never
        Insert: {
          competences?: string[] | null
          competences_disponible?: boolean | null
          environments?: string[] | null
          experience_required?: boolean | null
          handover_preference?: string | null
          home_ambiance?: string[] | null
          interests?: string[] | null
          languages?: string[] | null
          life_pace?: string | null
          meeting_preference?: string[] | null
          news_format?: string[] | null
          news_frequency?: string | null
          overnight_guest?: string | null
          preferred_sitter_types?: string[] | null
          presence_expected?: string | null
          rules_notes?: string | null
          smoker_accepted?: string | null
          space_usage?: string[] | null
          specific_expectations?: string | null
          user_id?: string | null
          visits_allowed?: string | null
          welcome_notes?: string | null
        }
        Update: {
          competences?: string[] | null
          competences_disponible?: boolean | null
          environments?: string[] | null
          experience_required?: boolean | null
          handover_preference?: string | null
          home_ambiance?: string[] | null
          interests?: string[] | null
          languages?: string[] | null
          life_pace?: string | null
          meeting_preference?: string[] | null
          news_format?: string[] | null
          news_frequency?: string | null
          overnight_guest?: string | null
          preferred_sitter_types?: string[] | null
          presence_expected?: string | null
          rules_notes?: string | null
          smoker_accepted?: string | null
          space_usage?: string[] | null
          specific_expectations?: string | null
          user_id?: string | null
          visits_allowed?: string | null
          welcome_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      member_stamps_public: {
        Row: {
          commune: string | null
          latitude: number | null
          longitude: number | null
          region: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "keys_member_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "keys_member_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keys_member_stamps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      profile_mission_badges: {
        Row: {
          badge_key: string | null
          earned_count: number | null
          last_earned_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      profile_reputation: {
        Row: {
          active_badges: number | null
          completed_sits: number | null
          note_moyenne: number | null
          statut_gardien: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_animal_associations: {
        Row: {
          address: string | null
          adoption_url: string | null
          association_type: string | null
          city: string | null
          departement_code: string | null
          departement_name: string | null
          departement_slug: string | null
          description: string | null
          donation_url: string | null
          facebook_url: string | null
          founded_year: number | null
          id: string | null
          instagram_url: string | null
          key_figures: Json | null
          legal_form: string | null
          logo_url: string | null
          name: string | null
          needs: string[] | null
          needs_details: Json | null
          photo_credit: string | null
          photos: Json | null
          photos_authorized: boolean | null
          postal_code: string | null
          press: Json | null
          siren: string | null
          slug: string | null
          species: string[] | null
          tagline: string | null
          updated_at: string | null
          verified_at: string | null
          volunteer_url: string | null
          website_url: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "animal_associations_departement_code_fkey"
            columns: ["departement_code"]
            isOneToOne: false
            referencedRelation: "departements"
            referencedColumns: ["code"]
          },
        ]
      }
      public_badge_attributions: {
        Row: {
          badge_id: string | null
          created_at: string | null
          id: string | null
          is_manual: boolean | null
          mission_id: string | null
          sit_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          badge_id?: string | null
          created_at?: string | null
          id?: string | null
          is_manual?: boolean | null
          mission_id?: string | null
          sit_id?: string | null
          user_id?: string | null
        }
        Update: {
          badge_id?: string | null
          created_at?: string | null
          id?: string | null
          is_manual?: boolean | null
          mission_id?: string | null
          sit_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "badge_attributions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_entraide_proofs"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "badge_attributions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_closed_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "public_open_sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_sit_id_fkey"
            columns: ["sit_id"]
            isOneToOne: false
            referencedRelation: "sits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "badge_attributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "badge_attributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      public_closed_sits: {
        Row: {
          city: string | null
          country: string | null
          cover_photo_url: string | null
          departement_code: string | null
          id: string | null
          slug: string | null
          status: string | null
          title: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: never
          cover_photo_url?: string | null
          departement_code?: string | null
          id?: string | null
          slug?: string | null
          status?: never
          title?: string | null
          user_id?: string | null
        }
        Update: {
          city?: string | null
          country?: never
          cover_photo_url?: string | null
          departement_code?: string | null
          id?: string | null
          slug?: string | null
          status?: never
          title?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      public_coin_stats: {
        Row: {
          balades: number | null
          city: string | null
          coups_de_main: number | null
          gardes: number | null
          gestes: number | null
          guide_slug: string | null
          nouveaux: number | null
          questions: number | null
          region: string | null
          season_done: number | null
          season_reached: boolean | null
          season_start: string | null
          season_target: number | null
          sorties: number | null
          window_from: string | null
          window_to: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_emergency_sitter_profiles: {
        Row: {
          is_active: boolean | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          is_active?: boolean | null
          user_id?: string | null
        }
        Update: {
          is_active?: boolean | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "emergency_sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "emergency_sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      public_entraide_need_activity: {
        Row: {
          activity_key: string | null
          created_on: string | null
          latitude: number | null
          longitude: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_entraide_proofs: {
        Row: {
          city: string | null
          happened_at: string | null
          helper_first_name: string | null
          latitude_approx: number | null
          longitude_approx: number | null
          mission_id: string | null
          owner_first_name: string | null
          word: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_help_counts: {
        Row: {
          given_count: number | null
          received_count: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_helpers: {
        Row: {
          avatar_url: string | null
          city: string | null
          competences: string[] | null
          first_name: string | null
          helps_with: string | null
          id: string | null
          last_active_on: string | null
          latitude_approx: number | null
          longitude_approx: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_mission_feedbacks: {
        Row: {
          badge_key: string | null
          comment: string | null
          created_at: string | null
          id: string | null
          positive: boolean | null
          receiver_id: string | null
        }
        ComputedFields: never
        Insert: {
          badge_key?: string | null
          comment?: never
          created_at?: string | null
          id?: string | null
          positive?: boolean | null
          receiver_id?: string | null
        }
        Update: {
          badge_key?: string | null
          comment?: never
          created_at?: string | null
          id?: string | null
          positive?: boolean | null
          receiver_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_feedbacks_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      public_mission_response_counts: {
        Row: {
          mission_id: string | null
          response_count: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "small_mission_responses_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_entraide_proofs"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "small_mission_responses_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "public_small_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_mission_responses_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "small_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      public_open_sits: {
        Row: {
          accepting_applications: boolean | null
          accepts_sitter_children: string | null
          accepts_sitter_pets: string | null
          city: string | null
          country: string | null
          cover_photo_url: string | null
          cover_score: number | null
          created_at: string | null
          daily_routine: string | null
          departement_code: string | null
          environments: string[] | null
          featured_at: string | null
          has_ended: boolean | null
          id: string | null
          is_urgent: boolean | null
          max_applications: number | null
          period_end: string | null
          period_start: string | null
          property: Json | null
          property_id: string | null
          published_at: string | null
          slug: string | null
          status: string | null
          title: string | null
          unpublished_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "sits_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      public_outings: {
        Row: {
          activity: string | null
          activity_note: string | null
          cancel_note: string | null
          cancelled_at: string | null
          capacity: number | null
          category: string | null
          city: string | null
          created_at: string | null
          description: string | null
          id: string | null
          organizer_first_name: string | null
          organizer_id: string | null
          organizer_identity_verified: boolean | null
          organizer_member_since: string | null
          participation_eur: number | null
          place_kind: string | null
          place_label: string | null
          postal_code: string | null
          reserved: number | null
          setting: string | null
          slug: string | null
          starts_at: string | null
          status: string | null
          taken: number | null
          title: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "outings_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "outings_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outings_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outings_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outings_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      public_owner_profiles: {
        Row: {
          competences: string[] | null
          competences_disponible: boolean | null
          created_at: string | null
          environments: string[] | null
          home_ambiance: string[] | null
          interests: string[] | null
          languages: string[] | null
          life_pace: string | null
          other_passions: string[] | null
          preferred_sitter_types: string[] | null
          presence_expected: string | null
          user_id: string | null
          welcome_notes: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      public_pets: {
        Row: {
          activity_level: Database["public"]["Enums"]["activity_level"] | null
          age: number | null
          alone_duration: Database["public"]["Enums"]["alone_duration"] | null
          breed: string | null
          character: string | null
          id: string | null
          name: string | null
          photo_url: string | null
          property_id: string | null
          special_needs: string | null
          species: Database["public"]["Enums"]["pet_species"] | null
          walk_duration: Database["public"]["Enums"]["walk_duration"] | null
        }
        ComputedFields: never
        Insert: {
          activity_level?: Database["public"]["Enums"]["activity_level"] | null
          age?: number | null
          alone_duration?: Database["public"]["Enums"]["alone_duration"] | null
          breed?: string | null
          character?: string | null
          id?: string | null
          name?: string | null
          photo_url?: string | null
          property_id?: string | null
          special_needs?: string | null
          species?: Database["public"]["Enums"]["pet_species"] | null
          walk_duration?: Database["public"]["Enums"]["walk_duration"] | null
        }
        Update: {
          activity_level?: Database["public"]["Enums"]["activity_level"] | null
          age?: number | null
          alone_duration?: Database["public"]["Enums"]["alone_duration"] | null
          breed?: string | null
          character?: string | null
          id?: string | null
          name?: string | null
          photo_url?: string | null
          property_id?: string | null
          special_needs?: string | null
          species?: Database["public"]["Enums"]["pet_species"] | null
          walk_duration?: Database["public"]["Enums"]["walk_duration"] | null
        }
        Relationships: [
          {
            foreignKeyName: "pets_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      public_profiles: {
        Row: {
          available_for_help: boolean | null
          avatar_url: string | null
          bio: string | null
          cancellation_count: number | null
          certifications: string[] | null
          city: string | null
          completed_sits_count: number | null
          country: string | null
          created_at: string | null
          custom_skills: Json | null
          departement_code: string | null
          first_name: string | null
          hero_image_index: number | null
          id: string | null
          identity_verified: boolean | null
          is_founder: boolean | null
          last_seen_at: string | null
          latitude_approx: number | null
          longitude_approx: number | null
          postal_code: string | null
          profile_completion: number | null
          role: Database["public"]["Enums"]["user_role"] | null
          skill_categories: string[] | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_responsiveness: {
        Row: {
          tier: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_sitter_gallery_counts: {
        Row: {
          photo_count: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "sitter_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "sitter_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_gallery_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      public_sitter_profiles: {
        Row: {
          accompanied_by: string | null
          animal_types: string[] | null
          availability_during: string | null
          competences: string[] | null
          experience_years: string | null
          farm_animals_ok: boolean | null
          geographic_radius: number | null
          guard_experience: string | null
          has_license: boolean | null
          has_vehicle: boolean | null
          interests: string[] | null
          is_available: boolean | null
          languages: string[] | null
          life_pace: string | null
          lifestyle: string[] | null
          meeting_preference: string[] | null
          min_notice: string | null
          min_stay_duration: string | null
          motivation: string | null
          other_passions: string[] | null
          own_animals: string[] | null
          preferred_environments: string[] | null
          preferred_frequency: string | null
          reply_median_minutes: number | null
          sitter_type: string | null
          special_animal_skills: string[] | null
          travel_zones: string[] | null
          travels_with_children: boolean | null
          travels_with_own_animals: boolean | null
          user_id: string | null
          work_during_sit: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      public_sitter_response_stats: {
        Row: {
          answered_conversations: number | null
          median_first_response_minutes: number | null
          profile_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_small_missions: {
        Row: {
          accepting_applications: boolean | null
          category: Database["public"]["Enums"]["small_mission_category"] | null
          ce_que_vous_apprendrez: string | null
          city: string | null
          created_at: string | null
          date_needed: string | null
          description: string | null
          duration_estimate: string | null
          end_date: string | null
          exchange_offer: string | null
          hebergement: string | null
          id: string | null
          latitude: number | null
          longitude: number | null
          max_participants: number | null
          mission_type: Database["public"]["Enums"]["mission_type_enum"] | null
          mois_accueil: string[] | null
          nature_projet: string | null
          offre: string[] | null
          pet_size: string | null
          pet_species: string | null
          photos: string[] | null
          postal_code: string | null
          repas: boolean | null
          savoir_faire_attendus: string[] | null
          savoir_faire_transmis: string[] | null
          sit_mode: Database["public"]["Enums"]["mission_sit_mode"] | null
          slug: string | null
          status: Database["public"]["Enums"]["small_mission_status"] | null
          title: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          accepting_applications?: boolean | null
          category?:
            | Database["public"]["Enums"]["small_mission_category"]
            | null
          ce_que_vous_apprendrez?: string | null
          city?: string | null
          created_at?: string | null
          date_needed?: string | null
          description?: string | null
          duration_estimate?: string | null
          end_date?: string | null
          exchange_offer?: string | null
          hebergement?: string | null
          id?: string | null
          latitude?: never
          longitude?: never
          max_participants?: number | null
          mission_type?: Database["public"]["Enums"]["mission_type_enum"] | null
          mois_accueil?: string[] | null
          nature_projet?: string | null
          offre?: string[] | null
          pet_size?: string | null
          pet_species?: string | null
          photos?: string[] | null
          postal_code?: string | null
          repas?: boolean | null
          savoir_faire_attendus?: string[] | null
          savoir_faire_transmis?: string[] | null
          sit_mode?: Database["public"]["Enums"]["mission_sit_mode"] | null
          slug?: string | null
          status?: Database["public"]["Enums"]["small_mission_status"] | null
          title?: string | null
          user_id?: string | null
        }
        Update: {
          accepting_applications?: boolean | null
          category?:
            | Database["public"]["Enums"]["small_mission_category"]
            | null
          ce_que_vous_apprendrez?: string | null
          city?: string | null
          created_at?: string | null
          date_needed?: string | null
          description?: string | null
          duration_estimate?: string | null
          end_date?: string | null
          exchange_offer?: string | null
          hebergement?: string | null
          id?: string | null
          latitude?: never
          longitude?: never
          max_participants?: number | null
          mission_type?: Database["public"]["Enums"]["mission_type_enum"] | null
          mois_accueil?: string[] | null
          nature_projet?: string | null
          offre?: string[] | null
          pet_size?: string | null
          pet_species?: string | null
          photos?: string[] | null
          postal_code?: string | null
          repas?: boolean | null
          savoir_faire_attendus?: string[] | null
          savoir_faire_transmis?: string[] | null
          sit_mode?: Database["public"]["Enums"]["mission_sit_mode"] | null
          slug?: string | null
          status?: Database["public"]["Enums"]["small_mission_status"] | null
          title?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "small_missions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "small_missions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_missions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_missions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "small_missions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      public_stats: {
        Row: {
          animaux_accompagnes: number | null
          maisons_gardees: number | null
          missions_entraide: number | null
          total_inscrits: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_volunteer_counts: {
        Row: {
          departement_code: string | null
          nb_disponibles: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_walk_sitemap: {
        Row: {
          guide_slug: string | null
          reviewed_at: string | null
          slug: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      seo_couverture_manquante: {
        Row: {
          code_departement: string | null
          code_postal: string | null
          commune: string | null
          created_at: string | null
          departement: string | null
          motif: string | null
          profil_id: string | null
          role: Database["public"]["Enums"]["user_role"] | null
        }
        ComputedFields: never
        Relationships: []
      }
      sitter_profiles_affinity: {
        Row: {
          animal_types: string[] | null
          availability_during: string | null
          experience_years: string | null
          farm_animals_ok: boolean | null
          has_license: boolean | null
          has_vehicle: boolean | null
          interests: string[] | null
          languages: string[] | null
          life_pace: string | null
          lifestyle: string[] | null
          sensitivities: string[] | null
          sitter_type: string | null
          special_animal_skills: string[] | null
          travels_with_children: boolean | null
          travels_with_own_animals: boolean | null
          user_id: string | null
          work_during_sit: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profile_reputation"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_helpers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sitter_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "seo_couverture_manquante"
            referencedColumns: ["profil_id"]
          },
        ]
      }
      v_content_defects: {
        Row: {
          excerpt: string | null
          label: string | null
          row_id: string | null
          rule_code: string | null
          source_table: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_detector_selftest: {
        Row: {
          detecte: boolean | null
          doit_matcher: boolean | null
          id: number | null
          origine: string | null
          regle_attendue: string | null
          texte: string | null
          verdict: string | null
        }
        ComputedFields: never
        Insert: {
          detecte?: never
          doit_matcher?: boolean | null
          id?: number | null
          origine?: string | null
          regle_attendue?: string | null
          texte?: string | null
          verdict?: never
        }
        Update: {
          detecte?: never
          doit_matcher?: boolean | null
          id?: number | null
          origine?: string | null
          regle_attendue?: string | null
          texte?: string | null
          verdict?: never
        }
        Relationships: []
      }
      v_email_pipeline_health: {
        Row: {
          attempts_1h: number | null
          deferred_abandoned_24h: number | null
          deferred_attempts_ge_3: number | null
          deferred_expired_24h: number | null
          deferred_oldest_age_seconds: number | null
          deferred_pending_over_24h: number | null
          deferred_pending_over_2h: number | null
          deferred_pending_total: number | null
          deferred_stale_rows: Json | null
          deferred_transactional_overdue_2h: number | null
          dlq_last_hour: number | null
          failure_rate_1h: number | null
          last_run_age_seconds: number | null
          last_run_at: string | null
          oldest_pending_age_seconds: number | null
          retry_after_until: string | null
          stuck_rate_limit: boolean | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      _calculate_owner_score: { Args: { p_user_id: string }; Returns: number }
      _calculate_sitter_score: { Args: { p_user_id: string }; Returns: number }
      _calculate_sitter_score_pre_20260830: {
        Args: { p_user_id: string }
        Returns: number
      }
      _normalize_species_pg: { Args: { v: string }; Returns: string }
      accept_application: { Args: { p_application_id: string }; Returns: Json }
      accept_garde_accord: {
        Args: {
          p_document_content: Json
          p_document_hash: string
          p_garde_id: string
          p_ip_address?: string
        }
        Returns: undefined
      }
      accept_mission_response: {
        Args: { p_decline_others?: boolean; p_response_id: string }
        Returns: Json
      }
      acquire_member_email_send_claim: {
        Args: { p_claim_key: string; p_owner_token: string }
        Returns: string
      }
      acquire_proximity_send_claim: {
        Args: { p_claim_key: string; p_owner_token: string }
        Returns: string
      }
      admin_a10_affinity_onboarding_stats: {
        Args: { p_since: string }
        Returns: Json
      }
      admin_a10_alma_bubble_stats: { Args: { p_since: string }; Returns: Json }
      admin_a10_alma_followed_by_action: {
        Args: { p_since: string }
        Returns: Json
      }
      admin_a10_cultural_fact_stats: {
        Args: { p_since: string }
        Returns: {
          clicks: number
          fact_id: string
          views: number
        }[]
      }
      admin_a10_event_counts: {
        Args: { p_since: string; p_types: string[] }
        Returns: {
          event_type: string
          n: number
        }[]
      }
      admin_a10_mood_view_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          mood_id: string
          n: number
        }[]
      }
      admin_a10_pending_competences: {
        Args: Record<PropertyKey, never>
        Returns: {
          label: string
          usage_count: number
        }[]
      }
      admin_a10_signup_substeps: {
        Args: { p_since: string }
        Returns: {
          event_type: string
          n: number
        }[]
      }
      admin_a10_whisper_stats: {
        Args: { p_since: string }
        Returns: {
          actions: number
          blacklisted_users: number
          dismissed: number
          emitted: number
          whisper_type: string
        }[]
      }
      admin_a3_alma_funnel_counts: {
        Args: { p_since: string }
        Returns: {
          members: number
          n: number
          step: string
        }[]
      }
      admin_alert_enqueue: {
        Args: {
          p_action: string
          p_kind: string
          p_link: string
          p_ref: string
          p_subject: string
          p_title: string
        }
        Returns: number
      }
      admin_alma_action_rate: {
        Args: { p_days?: number }
        Returns: {
          acted: number
          action_reason: string
          answers: number
          register: string
        }[]
      }
      admin_alma_matching_diagnosis: {
        Args: {
          p_context?: Json
          p_role: string
          p_surface: string
          p_user_id?: string
        }
        Returns: Json
      }
      admin_analytics_daily_events: {
        Args: { _role?: string; _since: string; _until: string }
        Returns: {
          jour: string
          onboarding_completed: number
          page_views: number
          signup_completed: number
          signup_started: number
        }[]
      }
      admin_analytics_event_counts: {
        Args: { _role?: string; _since: string; _until: string }
        Returns: {
          cnt: number
          event_type: string
        }[]
      }
      admin_analytics_role_breakdown: {
        Args: { _since: string; _until: string }
        Returns: {
          cnt: number
          event_type: string
          role: string
        }[]
      }
      admin_analytics_top_sources: {
        Args: {
          _limit?: number
          _role?: string
          _since: string
          _until: string
        }
        Returns: {
          path: string
          views: number
        }[]
      }
      admin_channel_leads: {
        Args: { p_from: string; p_to: string }
        Returns: Json
      }
      admin_conversation_hidden_messages: {
        Args: { p_conversation_id: string }
        Returns: {
          message_id: string
          moderation_hidden_at: string
        }[]
      }
      admin_conversation_search: {
        Args: { p_query: string }
        Returns: {
          avatar_url: string
          conv_count: number
          full_name: string
          user_id: string
        }[]
      }
      admin_cron_health: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_dashboard_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_dashboard_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_declared_sources: {
        Args: { p_from: string; p_to: string }
        Returns: {
          answer: string
          members: number
          with_published_sit: number
        }[]
      }
      admin_draft_email_preferences: {
        Args: { p_owner_ids: string[] }
        Returns: {
          product_emails: boolean
          user_id: string
        }[]
      }
      admin_email_pipeline_health: {
        Args: Record<PropertyKey, never>
        Returns: {
          attempts_1h: number | null
          deferred_abandoned_24h: number | null
          deferred_attempts_ge_3: number | null
          deferred_expired_24h: number | null
          deferred_oldest_age_seconds: number | null
          deferred_pending_over_24h: number | null
          deferred_pending_over_2h: number | null
          deferred_pending_total: number | null
          deferred_stale_rows: Json | null
          deferred_transactional_overdue_2h: number | null
          dlq_last_hour: number | null
          failure_rate_1h: number | null
          last_run_age_seconds: number | null
          last_run_at: string | null
          oldest_pending_age_seconds: number | null
          retry_after_until: string | null
          stuck_rate_limit: boolean | null
        }[]
        SetofOptions: {
          from: "*"
          to: "v_email_pipeline_health"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      admin_get_accepted_sitters: {
        Args: { p_sit_ids: string[] }
        Returns: {
          avatar_url: string
          first_name: string
          last_name: string
          sit_id: string
          sitter_id: string
        }[]
      }
      admin_get_application_counts: {
        Args: { p_sit_ids: string[] }
        Returns: {
          accepted: number
          pending: number
          sit_id: string
          total: number
        }[]
      }
      admin_get_applications_diagnostic: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          id: string
          owner_first_name: string
          owner_last_name: string
          sit_id: string
          sit_status: string
          sit_title: string
          sit_user_id: string
          sitter_first_name: string
          sitter_id: string
          sitter_last_name: string
          status: string
        }[]
      }
      admin_get_conversation_messages: {
        Args: { p_conversation_id: string }
        Returns: {
          content: string
          created_at: string
          is_system: boolean
          message_id: string
          photo_url: string
          read_at: string
          sender_avatar: string
          sender_id: string
          sender_name: string
        }[]
      }
      admin_get_listing_applications: {
        Args: { p_sit_id: string }
        Returns: {
          application_id: string
          avatar_url: string
          created_at: string
          first_name: string
          last_name: string
          message: string
          sitter_id: string
          status: string
          viewed_at: string
        }[]
      }
      admin_get_listing_conversations: {
        Args: { p_sit_id: string }
        Returns: {
          conversation_id: string
          created_at: string
          last_message_at: string
          message_count: number
          owner_avatar: string
          owner_id: string
          owner_name: string
          sitter_avatar: string
          sitter_id: string
          sitter_name: string
        }[]
      }
      admin_get_listing_traffic_sources: {
        Args: { p_limit?: number; p_sit_id: string }
        Returns: {
          hits: number
          last_hit_at: string
          referrer_host: string
        }[]
      }
      admin_get_listings_application_counts: {
        Args: { p_sit_ids: string[] }
        Returns: {
          app_count: number
          pending_app_count: number
          sit_id: string
        }[]
      }
      admin_get_listings_stats: {
        Args: { p_sit_ids: string[] }
        Returns: {
          application_count: number
          conversation_count: number
          last_view_at: string
          member_view_count: number
          message_count: number
          public_view_count: number
          sit_id: string
          unique_member_view_count: number
          unique_view_count: number
          view_count: number
        }[]
      }
      admin_get_listings_waiting: {
        Args: { p_sit_ids: string[] }
        Returns: {
          oldest_waiting_at: string
          sit_id: string
          waiting_count: number
        }[]
      }
      admin_get_member_card: { Args: { p_user_id: string }; Returns: Json }
      admin_get_pending_deletions_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      admin_get_recent_account_deletions: {
        Args: { p_limit?: number }
        Returns: {
          city: string
          first_name: string
          id: string
          requested_at: string
          scheduled_for: string
          status: string
          user_id: string
        }[]
      }
      admin_get_recent_applications_activity: {
        Args: { p_limit?: number }
        Returns: {
          created_at: string
          id: string
          sit_id: string
          sit_title: string
          sitter_first_name: string
        }[]
      }
      admin_get_recent_sit_status_changes: {
        Args: { p_limit?: number }
        Returns: {
          changed_at: string
          id: string
          new_status: string
          old_status: string
          owner_city: string
          owner_first_name: string
          sit_id: string
          sit_title: string
        }[]
      }
      admin_get_signup_confirmation_stats: {
        Args: { p_days?: number }
        Returns: {
          avg_delay_seconds: number
          confirmation_rate: number
          median_delay_seconds: number
          p90_delay_seconds: number
          total_confirmed: number
          total_failed: number
          total_pending: number
          total_sent: number
        }[]
      }
      admin_get_signup_confirmations: {
        Args: { p_days?: number }
        Returns: {
          confirmed_at: string
          delay_seconds: number
          error_message: string
          message_id: string
          recipient_email: string
          sent_at: string
          status: string
          user_created_at: string
          user_id: string
        }[]
      }
      admin_get_sit_applications: {
        Args: { p_sit_id: string }
        Returns: {
          created_at: string
          id: string
          sitter_avatar_url: string
          sitter_first_name: string
          sitter_id: string
          status: string
        }[]
      }
      admin_get_sit_stats: {
        Args: { p_sit_id: string }
        Returns: {
          conversation_count: number
          message_count: number
          view_count: number
        }[]
      }
      admin_get_sits_stats: {
        Args: { p_sit_ids: string[] }
        Returns: {
          conversation_count: number
          message_count: number
          sit_id: string
          view_count: number
        }[]
      }
      admin_get_sits_status_counts: {
        Args: { p_since?: string }
        Returns: {
          cnt: number
          status: string
        }[]
      }
      admin_get_user_email: { Args: { p_user_id: string }; Returns: string }
      admin_human_queues: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_landing_outcomes: {
        Args: { p_channel: string; p_from: string; p_to: string }
        Returns: Json
      }
      admin_liquidity_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_list_conversations: {
        Args: {
          p_context?: string
          p_limit?: number
          p_offset?: number
          p_only_unanswered?: boolean
          p_since?: string
          p_sort?: string
          p_unread_days?: number
          p_user_id?: string
        }
        Returns: {
          context_type: string
          conversation_id: string
          created_at: string
          distinct_senders: number
          human_count: number
          last_message_at: string
          last_message_excerpt: string
          last_sender_id: string
          message_count: number
          mission_title: string
          oldest_unread_at: string
          owner_avatar: string
          owner_id: string
          owner_name: string
          sit_id: string
          sit_title: string
          sitter_avatar: string
          sitter_id: string
          sitter_name: string
          small_mission_id: string
          total_count: number
          unread_count: number
        }[]
      }
      admin_listing_delete_counts: { Args: { p_sit_id: string }; Returns: Json }
      admin_log_message_failure: {
        Args: {
          p_content: string
          p_error_message: string
          p_target_user_id: string
        }
        Returns: string
      }
      admin_menu_badges: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_message_stats: { Args: { _since?: string }; Returns: Json }
      admin_outing_set_hidden: {
        Args: { p_hidden: boolean; p_outing: string }
        Returns: Json
      }
      admin_outings_overview: { Args: { p_limit?: number }; Returns: Json }
      admin_projet_kpis: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_reject_competence_label: {
        Args: { p_label: string }
        Returns: number
      }
      admin_release_projet: {
        Args: { _mission_id: string }
        Returns: undefined
      }
      admin_send_message_to_user: {
        Args: { p_content: string; p_target_user_id: string }
        Returns: string
      }
      admin_set_home_featured: {
        Args: { p_on: boolean; p_sit: string }
        Returns: boolean
      }
      admin_signal_is_expected_noise: {
        Args: { p_metadata: Json; p_type: string }
        Returns: boolean
      }
      admin_signup_sources: {
        Args: { p_from: string; p_to: string }
        Returns: {
          boths: number
          channel: string
          email_accounts: number
          google_accounts: number
          members_with_published_sit: number
          owners: number
          published_sits: number
          signups: number
          sitters: number
        }[]
      }
      admin_sit_exit_reasons: {
        Args: { p_days?: number }
        Returns: {
          candidatures_perdues: number
          derniere: string
          libelle: string
          motif: string
          n: number
          proprios: number
          transition: string
        }[]
      }
      admin_sit_view_paths: { Args: { p_sit_id: string }; Returns: string[] }
      admin_site_health: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_top_message_users: {
        Args: { _limit?: number; _since?: string }
        Returns: Json
      }
      admin_update_skill_status: {
        Args: { p_new_label?: string; p_new_status: string; p_skill_id: string }
        Returns: number
      }
      admin_upsert_vault_secret: {
        Args: { p_name: string; p_value: string }
        Returns: string
      }
      admin_work_list: { Args: Record<PropertyKey, never>; Returns: Json }
      alma_answer_acted: {
        Args: { p_conversation_id: string }
        Returns: boolean
      }
      alma_reserve_turn: {
        Args: {
          p_kind: string
          p_limit: number
          p_row: Json
          p_user_id: string
        }
        Returns: Json
      }
      alma_weekly_summary: { Args: { p_since?: string }; Returns: Json }
      anonymize_user_account: {
        Args: { _new_email: string; _user_id: string }
        Returns: Json
      }
      application_completion_allowed: {
        Args: { p_completion: number }
        Returns: boolean
      }
      apply_referral_reward: {
        Args: { p_referred_id: string }
        Returns: undefined
      }
      apply_signup_role: {
        Args: { p_role: Database["public"]["Enums"]["user_role"] }
        Returns: boolean
      }
      archive_sit: { Args: { p_sit_id: string }; Returns: undefined }
      association_photos_consented: {
        Args: { _slug: string }
        Returns: boolean
      }
      auto_archive_past_sits: {
        Args: Record<PropertyKey, never>
        Returns: {
          archived_finished: number
          archived_published: number
          ended: number
          started: number
        }[]
      }
      auto_create_city_guides: { Args: { p_daily_cap?: number }; Returns: Json }
      auto_flag_urgent_sits: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      auto_resolve_admin_signals: {
        Args: Record<PropertyKey, never>
        Returns: {
          resolved_count: number
          signal_type: string
        }[]
      }
      award_badge: {
        Args: {
          p_badge_id: string
          p_giver_id: string
          p_is_manual?: boolean
          p_sit_id?: string
          p_user_id: string
        }
        Returns: string
      }
      calculate_affinity_score_pg: {
        Args: { owner_id: string; sitter_id: string }
        Returns: number
      }
      calculate_profile_completion: {
        Args: { p_user_id: string }
        Returns: number
      }
      can_view_restricted_profile: {
        Args: { _subject: string }
        Returns: boolean
      }
      change_user_role: {
        Args: {
          p_new_role: Database["public"]["Enums"]["user_role"]
          p_user_id: string
        }
        Returns: undefined
      }
      check_city_guide_places_geo: {
        Args: Record<PropertyKey, never>
        Returns: {
          dept_guide: string
          dept_lieu: string
          guide_city: string
          guide_slug: string
          place_address: string
          place_id: string
          place_name: string
          signale_proximite: boolean
        }[]
      }
      check_content_quality: {
        Args: { p_forcer_erreur?: boolean; p_seuil_alertes?: number }
        Returns: Json
      }
      check_invitation_quota: { Args: { _owner_id: string }; Returns: boolean }
      claim_mission_event: {
        Args: { _event_type: string; _mission_id: string; _target_id: string }
        Returns: boolean
      }
      claim_sit_notification: {
        Args: {
          _date?: string
          _sit_ids?: string[]
          _source: string
          _user_id: string
        }
        Returns: boolean
      }
      close_orphan_applications: {
        Args: { p_grace_hours?: number }
        Returns: {
          application_id: string
          owner_first_name: string
          sit_id: string
          sit_status: string
          sit_title: string
          sitter_email: string
          sitter_first_name: string
          sitter_id: string
        }[]
      }
      complete_onboarding: {
        Args: {
          p_animal_experience?: string
          p_avatar_url: string
          p_bio?: string
          p_city: string
          p_date_of_birth?: string
          p_first_name: string
          p_postal_code: string
        }
        Returns: boolean
      }
      confirm_mission_meetup: {
        Args: {
          p_outcome?: string
          p_public_ok?: boolean
          p_token: string
          p_word?: string
          p_word_moderation?: string
        }
        Returns: Json
      }
      consume_application_action_token: {
        Args: { p_reason?: string; p_token: string }
        Returns: Json
      }
      consume_email_deep_link: {
        Args: { p_caller?: string; p_token: string }
        Returns: Json
      }
      consume_mission_action_token: { Args: { p_token: string }; Returns: Json }
      consume_mission_choose_token: { Args: { p_token: string }; Returns: Json }
      count_completed_sits: { Args: { p_user_id: string }; Returns: number }
      count_eligible_sitters: {
        Args: { p_lat: number; p_lng: number; p_radius_km?: number }
        Returns: number
      }
      count_mission_notification_audience: {
        Args: {
          p_category?: string
          p_lat: number
          p_lng: number
          p_radius_km?: number
        }
        Returns: number
      }
      create_alert_from_search: {
        Args: { p_city: string; p_postal_code: string; p_radius_km: number }
        Returns: string
      }
      create_alert_preference: {
        Args: {
          p_alert_types?: string[]
          p_city?: string
          p_departement?: string
          p_frequence?: string
          p_heure_envoi?: string
          p_label: string
          p_postal_code?: string
          p_radius_km?: number
          p_region_code?: string
          p_zone_type: string
        }
        Returns: string
      }
      create_avis_annulation: {
        Args: {
          p_cancelled_by_role: string
          p_reason: string
          p_reviewee_id: string
          p_reviewer_id: string
          p_sit_id: string
        }
        Returns: string
      }
      create_email_deep_link: {
        Args: {
          p_conversation_id?: string
          p_email: string
          p_message_id?: string
          p_target_path: string
          p_template_name?: string
        }
        Returns: string
      }
      create_review_dispute: {
        Args: { p_category: string; p_reason: string; p_review_id: string }
        Returns: string
      }
      create_sit_proposal: {
        Args: { p_message?: string; p_sit_id: string; p_sitter_id: string }
        Returns: string
      }
      dashboard_movement_counts: {
        Args: { p_from: string; p_lat: number; p_lng: number; p_uid: string }
        Returns: Json
      }
      deactivate_my_space: {
        Args: { p_keep: Database["public"]["Enums"]["user_role"] }
        Returns: Database["public"]["Enums"]["user_role"]
      }
      decline_garde_accord: { Args: { p_garde_id: string }; Returns: undefined }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      dept_code_from_postal: { Args: { p_postal: string }; Returns: string }
      derive_signup_channel: { Args: { p: Json }; Returns: string }
      detect_affinity_stale: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          first_name: string
          hours_since_started: number
          profile_id: string
        }[]
      }
      detect_almost_ready_drafts: {
        Args: Record<PropertyKey, never>
        Returns: {
          absence_reason: string
          city: string
          cover_photo_url: string
          end_date: string
          id: string
          owner_email: string
          owner_first_name: string
          sitter_expectations: string
          start_date: string
          title: string
          updated_at: string
          user_id: string
        }[]
      }
      detect_city_coverage_gaps: {
        Args: { p_min_sitters?: number; p_radius_km?: number }
        Returns: {
          active_sits_count: number
          city: string
          city_page_id: string
          gsc_clicks: number
          gsc_impressions: number
          radius_km: number
          sitters_count: number
          slug: string
          verified_sitters_count: number
        }[]
      }
      detect_city_seo_tension: {
        Args: {
          p_min_impressions?: number
          p_min_sample?: number
          p_percentile?: number
          p_radius_km?: number
        }
        Returns: {
          city: string
          city_page_id: string
          gsc_clicks: number
          gsc_impressions: number
          radius_km: number
          sample_size: number
          sitters_count: number
          slug: string
          tension_ratio: number
          tension_threshold: number
          verified_sitters_count: number
        }[]
      }
      detect_content_defects: {
        Args: { p_content: string }
        Returns: {
          excerpt: string
          rule_code: string
        }[]
      }
      detect_dormant_sitters: {
        Args: Record<PropertyKey, never>
        Returns: {
          days_since_signup: number
          profile_completion: number
          sitter_email: string
          sitter_first_name: string
          sitter_id: string
        }[]
      }
      detect_dormant_top_sitters: {
        Args: Record<PropertyKey, never>
        Returns: {
          avg_rating: number
          days_since_last_application: number
          first_name: string
          reviews_count: number
          sitter_id: string
        }[]
      }
      detect_identity_orphan_documents: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          first_name: string
          oldest_upload: string
          profile_id: string
        }[]
      }
      detect_low_email_delivery: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      detect_missions_without_audience: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      detect_pending_applications: {
        Args: Record<PropertyKey, never>
        Returns: {
          application_id: string
          hours_since_created: number
          owner_email: string
          owner_first_name: string
          owner_id: string
          sit_id: string
          sit_start_date: string
          sit_status: string
          sit_title: string
          sitter_first_name: string
          sitter_id: string
        }[]
      }
      detect_repeated_cancellations: {
        Args: Record<PropertyKey, never>
        Returns: {
          cancellations_count: number
          first_name: string
          period_days: number
          profile_id: string
          role: string
        }[]
      }
      detect_repeated_republished_sits: {
        Args: Record<PropertyKey, never>
        Returns: {
          first_name: string
          owner_id: string
          republish_count: number
          sit_title_pattern: string
        }[]
      }
      detect_stale_digest_queue: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      detect_stale_drafts: {
        Args: Record<PropertyKey, never>
        Returns: {
          city: string
          days_since_created: number
          owner_email: string
          owner_first_name: string
          owner_id: string
          sit_id: string
          sit_title: string
          start_date: string
        }[]
      }
      detect_stale_sits: {
        Args: Record<PropertyKey, never>
        Returns: {
          days_since_published: number
          latitude: number
          longitude: number
          owner_id: string
          sit_city: string
          sit_id: string
          sit_title: string
        }[]
      }
      detect_stale_verifications: {
        Args: Record<PropertyKey, never>
        Returns: {
          days_since_request: number
          email: string
          first_name: string
          profile_id: string
        }[]
      }
      detect_stalled_discussions: {
        Args: Record<PropertyKey, never>
        Returns: {
          application_id: string
          hours_since_last_message: number
          msg_count: number
          owner_email: string
          owner_first_name: string
          owner_id: string
          sit_id: string
          sit_start_date: string
          sit_status: string
          sit_title: string
          sitter_first_name: string
          sitter_id: string
        }[]
      }
      detect_suspicious_accounts: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          detail: string
          email: string
          first_name: string
          profile_id: string
          signal: string
        }[]
      }
      detect_unanswered_applications: {
        Args: { p_days: number }
        Returns: {
          application_id: string
          days_since_created: number
          owner_email: string
          owner_first_name: string
          owner_id: string
          owner_suppressed: boolean
          second_nudge_logged: boolean
          second_nudge_settled_at: string
          sit_city: string
          sit_id: string
          sit_start_date: string
          sit_title: string
          sitter_email: string
          sitter_first_name: string
          sitter_id: string
        }[]
      }
      detect_unconfirmed_sits: {
        Args: { p_silence_days?: number }
        Returns: {
          days_until_start: number
          discussing_count: number
          end_date: string
          last_message_at: string
          owner_email: string
          owner_first_name: string
          owner_id: string
          sit_id: string
          sit_slug: string
          sit_title: string
          sitter_first_names: string[]
          start_date: string
          urgency: string
        }[]
      }
      detect_unsourced_stats: { Args: { p_content: string }; Returns: string[] }
      effective_search_radius: { Args: { declared: number }; Returns: number }
      email_cap_bypass_counts: {
        Args: { p_days?: number }
        Returns: {
          bypass_count: number
          template_name: string
        }[]
      }
      email_delivery_rate_by_template: {
        Args: { p_days?: number }
        Returns: {
          abandon_rate: number
          abandoned: number
          attempts: number
          cancelled: number
          deferred: number
          delivered: number
          delivery_rate: number
          failed: number
          sent: number
          template_name: string
        }[]
      }
      email_mirror_drift_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      email_tracking_start: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      emit_mission_choose_token: {
        Args: { p_response_id: string }
        Returns: string
      }
      emit_mission_meetup_tokens: {
        Args: { p_mission_id: string }
        Returns: Json
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      enqueue_mission_wave: {
        Args: { p_mission_id: string; p_size?: number }
        Returns: Json
      }
      enqueue_seo_url: { Args: { p_path: string }; Returns: undefined }
      filter_blocked_partners: {
        Args: { p_other_ids: string[] }
        Returns: string[]
      }
      find_available_sitters_for_nudge: {
        Args: { p_department: string; p_end_date: string; p_start_date: string }
        Returns: {
          email: string
          first_name: string
          user_id: string
        }[]
      }
      find_duplicate_gmail_account: {
        Args: { _user_id: string }
        Returns: {
          canonical_email: string
          canonical_user_id: string
        }[]
      }
      finish_member_email_send_claim: {
        Args: { p_claim_key: string; p_outcome: string; p_owner_token: string }
        Returns: boolean
      }
      freeze_seasonal_cohorts: {
        Args: { p_active_days?: number; p_period_key: string }
        Returns: {
          groupe: string
          n: number
        }[]
      }
      gallery_photo_count: { Args: { p_user_id: string }; Returns: number }
      generate_sit_slug: {
        Args: { p_city: string; p_id: string; p_title: string }
        Returns: string
      }
      geocode_quota_take: {
        Args: { p_bucket: string; p_limit: number }
        Returns: boolean
      }
      get_activity_since_last_visit: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_affinity_completeness_stats: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_alert_zone_options: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_alma_blacklisted_types: {
        Args: Record<PropertyKey, never>
        Returns: {
          whisper_type: string
        }[]
      }
      get_alma_cultural_fact: {
        Args: {
          p_bypass_cooldown?: boolean
          p_context?: Json
          p_exclude_ids?: string[]
          p_frequency?: string
          p_on_demand?: boolean
          p_surface: string
          p_user_id: string
        }
        Returns: Json
      }
      get_alma_mood: {
        Args: {
          p_mood?: string
          p_season?: string
          p_time_of_day?: string
          p_user_id: string
          p_weather?: string
        }
        Returns: Json
      }
      get_alma_usage_nudge: {
        Args: {
          p_bypass_cooldown?: boolean
          p_exclude_ids?: string[]
          p_role?: string
          p_state?: string
          p_surface: string
          p_user_id: string
        }
        Returns: Json
      }
      get_city_walks: {
        Args: { p_guide_slug: string; p_limit?: number }
        Returns: Json
      }
      get_content_stats: {
        Args: { p_city_slug?: string; p_department_slug?: string }
        Returns: Json
      }
      get_dashboard_movement: { Args: { p_since?: string }; Returns: Json }
      get_dormant_recovery_context: {
        Args: { _user_id: string }
        Returns: Json
      }
      get_email_pipeline_health: {
        Args: { p_transactional_templates?: string[] }
        Returns: {
          attempts_1h: number
          deferred_abandoned_24h: number
          deferred_attempts_ge_3: number
          deferred_expired_24h: number
          deferred_oldest_age_seconds: number
          deferred_pending_over_24h: number
          deferred_pending_over_2h: number
          deferred_pending_total: number
          deferred_stale_rows: Json
          deferred_transactional_overdue_2h: number
          dlq_last_hour: number
          failure_rate_1h: number
          last_run_age_seconds: number
          last_run_at: string
          oldest_pending_age_seconds: number
          retry_after_until: string
          stuck_rate_limit: boolean
        }[]
      }
      get_email_preferences_by_email: {
        Args: { p_email: string }
        Returns: {
          alert_emails: boolean
          digest_emails: boolean
          product_emails: boolean
          user_id: string
        }[]
      }
      get_garde_accord_status: { Args: { p_garde_id: string }; Returns: Json }
      get_garde_environments: {
        Args: { p_garde_id: string }
        Returns: string[]
      }
      get_hero_weights: {
        Args: Record<PropertyKey, never>
        Returns: {
          updated_at: string
          weight_animals: number
          weight_home: number
          weight_mutual_aid: number
          weight_village: number
        }[]
      }
      get_inventaire_counts: { Args: Record<PropertyKey, never>; Returns: Json }
      get_member_display: {
        Args: { _ids: string[] }
        Returns: {
          avatar_url: string
          first_name: string
          id: string
          is_deleted: boolean
        }[]
      }
      get_mission_author_public: {
        Args: { _mission_id: string }
        Returns: {
          avatar_url: string
          city: string
          first_name: string
          identity_verified: boolean
          member_since: string
          postal_code: string
          user_id: string
        }[]
      }
      get_mission_questions: {
        Args: { p_mission_id: string }
        Returns: {
          answer: string
          answer_is_public: boolean
          answered_at: string
          asker_first_name: string
          body: string
          created_at: string
          id: string
          is_mine: boolean
          is_public: boolean
        }[]
      }
      get_mutual_aid_funnel_metrics: {
        Args: { p_period_days?: number }
        Returns: Json
      }
      get_my_applications: {
        Args: Record<PropertyKey, never>
        Returns: {
          application_id: string
          content_visible: boolean
          cover_photo: string
          created_at: string
          owner_id: string
          sit_cancelled_by_me: boolean
          sit_city: string
          sit_end_date: string
          sit_id: string
          sit_reviewable: boolean
          sit_start_date: string
          sit_status: Database["public"]["Enums"]["sit_status"]
          sit_title: string
          status: Database["public"]["Enums"]["application_status"]
          viewed_at: string
        }[]
      }
      get_nearby_helpers: {
        Args: { p_max_radius_km?: number; p_max_results?: number }
        Returns: {
          avatar_url: string
          bio: string
          city: string
          completed_sits_count: number
          custom_skills: Json
          distance_km: number
          first_name: string
          has_geo: boolean
          id: string
          identity_verified: boolean
          skill_categories: string[]
        }[]
      }
      get_or_create_conversation: {
        Args: {
          p_context_type: Database["public"]["Enums"]["conversation_context"]
          p_other_user_id: string
          p_sit_id?: string
          p_small_mission_id?: string
        }
        Returns: string
      }
      get_own_email: { Args: Record<PropertyKey, never>; Returns: string }
      get_owner_nurturing_context: {
        Args: { _owner_id: string }
        Returns: Json
      }
      get_owner_response_median_minutes: {
        Args: { p_owner_id: string }
        Returns: number
      }
      get_owner_sits_enriched: { Args: { p_owner: string }; Returns: Json[] }
      get_owner_sits_view_trend: {
        Args: { p_user_id: string }
        Returns: {
          sit_id: string
          views_last_week: number
          views_this_week: number
        }[]
      }
      get_owner_top_3_sitters: {
        Args: { _owner_id: string }
        Returns: {
          affinity_score: number
          avatar_url: string
          city: string
          distance_km: number
          first_name: string
          sitter_id: string
        }[]
      }
      get_property_walk: { Args: { p_property: string }; Returns: Json }
      get_public_content_stats: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_public_sit: {
        Args: { p_param: string }
        Returns: {
          accepting_applications: boolean
          accepts_sitter_children: string
          accepts_sitter_pets: string
          city: string
          country: string
          cover_photo_url: string
          daily_routine: string
          dates_hidden: boolean
          dates_members_only: boolean
          duration_days: number
          end_date: string
          environments: string[]
          flexibility_notes: string
          flexible_dates: boolean
          id: string
          max_applications: number
          open_to: string[]
          owner_message: string
          period_label: string
          property_id: string
          published_at: string
          slug: string
          specific_expectations: string
          start_date: string
          status: string
          title: string
          user_id: string
        }[]
      }
      get_public_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          animaux_accompagnes: number
          maisons_gardees: number
          missions_entraide: number
          total_inscrits: number
        }[]
      }
      get_public_walk: {
        Args: { p_guide_slug: string; p_slug: string }
        Returns: Json
      }
      get_signup_funnel_metrics: {
        Args: { p_period_days?: number }
        Returns: Json
      }
      get_sit_application_counts: {
        Args: { p_sit_id: string }
        Returns: {
          app_count: number
          pending_app_count: number
        }[]
      }
      get_sit_context_for_alma: { Args: { _sit_id: string }; Returns: Json }
      get_sit_proposal: { Args: { p_invitation_id: string }; Returns: Json }
      get_sit_view_count_week: { Args: { p_sit_id: string }; Returns: number }
      get_sit_views_count: {
        Args: { p_sit_ids: string[] }
        Returns: {
          sit_id: string
          views_30d: number
          views_total: number
        }[]
      }
      get_sitter_context_for_alma: {
        Args: { _owner_id: string; _sitter_id: string }
        Returns: Json
      }
      get_sitter_country_map: {
        Args: Record<PropertyKey, never>
        Returns: {
          country: string
          user_id: string
        }[]
      }
      get_sitter_stay_stats: {
        Args: { p_sitter_id: string }
        Returns: {
          completed_sits: number
          long_stays: number
        }[]
      }
      get_species_breakdown: { Args: Record<PropertyKey, never>; Returns: Json }
      get_unread_messages_count: { Args: { _user_id: string }; Returns: number }
      get_user_email_for_notification: {
        Args: { target_user_id: string }
        Returns: string
      }
      get_user_emails_admin: {
        Args: { p_user_ids: string[] }
        Returns: {
          email: string
          id: string
        }[]
      }
      guide_distance_km: {
        Args: { lat1: number; lat2: number; lon1: number; lon2: number }
        Returns: number
      }
      guide_geocode_enqueue: { Args: { p_params: Json }; Returns: number }
      guide_homonym_slug: {
        Args: { p_country: string; p_postal: string; p_slug: string }
        Returns: string
      }
      guide_osm_enqueue: {
        Args: { p_mirror?: number; p_query: string }
        Returns: number
      }
      guide_osm_result: {
        Args: { p_id: number }
        Returns: {
          content: string
          error_msg: string
          status_code: number
          timed_out: boolean
        }[]
      }
      has_accepted_application: {
        Args: { p_sit_id: string; p_user_id: string }
        Returns: boolean
      }
      has_active_subscription: { Args: { p_user_id: string }; Returns: boolean }
      has_published_sit: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      haversine_km: {
        Args: { lat1: number; lat2: number; lng1: number; lng2: number }
        Returns: number
      }
      home_cover_score: {
        Args: {
          s: Omit<
            Database["public"]["Tables"]["sits"]["Row"],
            Database["public"]["Tables"]["sits"]["ComputedFields"]
          >
        }
        Returns: number
      }
      home_covers_to_score: {
        Args: { p_limit?: number }
        Returns: {
          photo_url: string
          user_id: string
        }[]
      }
      home_members_nearby: {
        Args: { p_lat: number; p_lng: number }
        Returns: number
      }
      home_proximity_counts: {
        Args: { p_lat: number; p_lng: number }
        Returns: {
          gardiens_count: number
          helpers_count: number
        }[]
      }
      home_social_proof: {
        Args: Record<PropertyKey, never>
        Returns: {
          city: string
          first_name: string
          happened_at: string
          proof_text: string
          proof_type: string
        }[]
      }
      immutable_unaccent: { Args: { "": string }; Returns: string }
      increment_cp_relance: { Args: { user_ids: string[] }; Returns: undefined }
      increment_photo_analysis_quota: {
        Args: { _user_id: string }
        Returns: number
      }
      increment_redirect_hit:
        | { Args: { p_slug_from: string }; Returns: undefined }
        | { Args: { p_scope: string; p_slug_from: string }; Returns: undefined }
      increment_small_mission_view: {
        Args: { _mission_id: string }
        Returns: undefined
      }
      insert_mission_question: {
        Args: {
          p_asker_id: string
          p_body: string
          p_mission_id: string
          p_moderation: string
          p_per_day: number
          p_per_mission: number
        }
        Returns: string
      }
      invite_helper_to_mission: {
        Args: { p_helper_id: string; p_mission_id: string }
        Returns: string
      }
      is_account_blocked_for_actions: {
        Args: { _user_id: string }
        Returns: boolean
      }
      is_account_empty: { Args: { _user_id: string }; Returns: boolean }
      is_engaged_sitter_of: { Args: { _owner_id: string }; Returns: boolean }
      is_llm_refusal_text: { Args: { _txt: string }; Returns: boolean }
      is_mission_responder: { Args: { p_mission_id: string }; Returns: boolean }
      is_profile_ready_for_action: {
        Args: { p_user_id?: string }
        Returns: boolean
      }
      issue_application_action_token: {
        Args: { p_action: string; p_application_id: string }
        Returns: string
      }
      keys_application_answered: {
        Args: {
          p_answered_at: string
          p_app: string
          p_created_at: string
          p_origin?: string
          p_sit: string
          p_sitter: string
        }
        Returns: number
      }
      keys_assign_quests: {
        Args: { p_user: string; p_week?: string }
        Returns: number
      }
      keys_assign_week: { Args: Record<PropertyKey, never>; Returns: Json }
      keys_award: {
        Args: {
          p_action: string
          p_group_id?: string
          p_occurred_at?: string
          p_origin?: string
          p_points?: number
          p_source_id: string
          p_source_table: string
          p_user: string
        }
        Returns: number
      }
      keys_backfill: {
        Args: { p_origin?: string; p_since?: string }
        Returns: Json
      }
      keys_card_conditions: {
        Args: { p_user: string }
        Returns: {
          code: string
        }[]
      }
      keys_card_conditions_base: {
        Args: { p_user: string }
        Returns: {
          code: string
        }[]
      }
      keys_check_quests: {
        Args: { p_user: string; p_week?: string }
        Returns: number
      }
      keys_coin_events: {
        Args: { p_from: string }
        Returns: {
          at: string
          kind: string
          lat: number
          lng: number
          user_id: string
        }[]
      }
      keys_coin_refresh: { Args: Record<PropertyKey, never>; Returns: number }
      keys_commune_key: { Args: { p_city: string }; Returns: string }
      keys_complete_quest: {
        Args: { p_member_quest: string }
        Returns: boolean
      }
      keys_daily: { Args: Record<PropertyKey, never>; Returns: Json }
      keys_dept_from_postal: { Args: { p_postal: string }; Returns: string }
      keys_game_open: { Args: Record<PropertyKey, never>; Returns: boolean }
      keys_grade_level: {
        Args: {
          p_facts: number
          p_families: number
          p_owner_sits: number
          p_points: number
          p_published: boolean
          p_returning: boolean
          p_weeks: number
        }
        Returns: {
          level: number
          owner_level: number
          sitter_level: number
        }[]
      }
      keys_grade_title: { Args: { p_level: number }; Returns: string }
      keys_is_excluded: { Args: { p_user: string }; Returns: boolean }
      keys_log_error: {
        Args: {
          p_context?: Json
          p_message: string
          p_severity?: string
          p_state: string
          p_where: string
        }
        Returns: undefined
      }
      keys_mark_rewards_seen: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      keys_mark_welcome_seen: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      keys_measure_snapshot: { Args: { p_label: string }; Returns: Json }
      keys_mission_completed: {
        Args: {
          p_at: string
          p_author: string
          p_mission: string
          p_origin?: string
        }
        Returns: number
      }
      keys_my_coin: { Args: Record<PropertyKey, never>; Returns: Json }
      keys_my_grade: { Args: Record<PropertyKey, never>; Returns: Json }
      keys_my_menagerie: { Args: Record<PropertyKey, never>; Returns: Json }
      keys_my_menagerie_base: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      keys_my_quests: { Args: Record<PropertyKey, never>; Returns: Json }
      keys_my_rewards: { Args: Record<PropertyKey, never>; Returns: Json }
      keys_my_welcome: { Args: Record<PropertyKey, never>; Returns: Json }
      keys_notify: {
        Args: {
          p_body: string
          p_link?: string
          p_title: string
          p_type: string
          p_user: string
        }
        Returns: undefined
      }
      keys_quest_best_streak: { Args: { p_user: string }; Returns: number }
      keys_quest_candidates: {
        Args: { p_user: string; p_week: string }
        Returns: {
          code: string
          context: Json
          priority: number
        }[]
      }
      keys_quest_candidates_base: {
        Args: { p_user: string; p_week: string }
        Returns: {
          code: string
          context: Json
          priority: number
        }[]
      }
      keys_quest_profile_done: {
        Args: { p_code: string; p_user: string; p_week: string }
        Returns: boolean
      }
      keys_quest_profile_done_base: {
        Args: { p_code: string; p_user: string; p_week: string }
        Returns: boolean
      }
      keys_quests_daily: { Args: Record<PropertyKey, never>; Returns: Json }
      keys_refresh_rewards: {
        Args: { p_origin?: string; p_user: string }
        Returns: Json
      }
      keys_region: { Args: { p_dept: string }; Returns: string }
      keys_review_published: {
        Args: {
          p_at: string
          p_origin?: string
          p_review: string
          p_reviewee: string
          p_reviewer: string
          p_sit: string
        }
        Returns: number
      }
      keys_revoke: {
        Args: { p_ledger_id: string; p_reason: string }
        Returns: string
      }
      keys_rewards_daily: { Args: Record<PropertyKey, never>; Returns: number }
      keys_rewards_open_for: { Args: { p_viewer: string }; Returns: boolean }
      keys_season_label: { Args: { p_start: string }; Returns: string }
      keys_season_start: { Args: { p_day: string }; Returns: string }
      keys_set_profile_cards: { Args: { p_codes: string[] }; Returns: number }
      keys_sit_completed: {
        Args: {
          p_at: string
          p_origin?: string
          p_owner: string
          p_sit: string
        }
        Returns: number
      }
      keys_sit_published: {
        Args: {
          p_at: string
          p_origin?: string
          p_owner: string
          p_sit: string
        }
        Returns: number
      }
      keys_snapshot_sit_pets: {
        Args: { p_origin?: string; p_sit: string }
        Returns: number
      }
      keys_week_start: { Args: { p_at?: string }; Returns: string }
      lift_my_unsubscribe: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      link_referral: { Args: { p_code: string }; Returns: Json }
      list_identity_documents_to_purge: {
        Args: { _retention_days?: number }
        Returns: {
          decided_at: string
          decision: string
          object_name: string
          user_id: string
        }[]
      }
      list_sits_needing_availability_nudge: {
        Args: Record<PropertyKey, never>
        Returns: {
          city: string
          department: string
          end_date: string
          owner_id: string
          sit_id: string
          start_date: string
          title: string
        }[]
      }
      list_validated_competences: {
        Args: { p_categorie?: string; p_limit?: number; p_search?: string }
        Returns: {
          categorie: string
          label: string
        }[]
      }
      local_useful_action_sources: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      log_client_error: {
        Args: {
          _col_no?: number
          _context?: Json
          _fingerprint: string
          _line_no?: number
          _message: string
          _severity?: string
          _source?: string
          _stack?: string
          _url?: string
          _user_agent?: string
          _user_email?: string
        }
        Returns: string
      }
      looks_like_pricing: { Args: { txt: string }; Returns: boolean }
      mark_application_viewed: {
        Args: { p_application_id: string }
        Returns: boolean
      }
      mark_house_guide_read: {
        Args: { p_property_id: string }
        Returns: boolean
      }
      mark_mission_choose_prompt_sent: {
        Args: { p_response_id: string }
        Returns: boolean
      }
      mark_mission_done: { Args: { p_mission_id: string }; Returns: Json }
      mark_mission_wave_exhausted: {
        Args: { p_mission_id: string }
        Returns: number
      }
      mark_sit_applications_viewed: {
        Args: { p_sit_id: string }
        Returns: number
      }
      mark_user_seen: { Args: Record<PropertyKey, never>; Returns: undefined }
      mission_audience: {
        Args: {
          p_category: string
          p_exclude?: string
          p_lat: number
          p_lng: number
        }
        Returns: {
          distance_km: number
          helper_id: string
        }[]
      }
      mission_category_to_skill: { Args: { p_cat: string }; Returns: string }
      mission_choose_prompt_candidates: {
        Args: Record<PropertyKey, never>
        Returns: {
          exchanged_at: string
          mission_id: string
          mission_title: string
          owner_id: string
          responder_id: string
          response_id: string
        }[]
      }
      mission_link_for: {
        Args: { p_category: string; p_id: string; p_slug: string }
        Returns: string
      }
      mission_notified_count: {
        Args: { p_mission_id: string }
        Returns: number
      }
      mission_pending_responders: {
        Args: { p_mission_id: string }
        Returns: Json
      }
      mission_wave_audience: {
        Args: { p_limit?: number; p_mission_id: string; p_offset?: number }
        Returns: {
          distance_km: number
          helper_id: string
        }[]
      }
      mission_wave_audience_floor: {
        Args: {
          p_floor: number
          p_limit?: number
          p_mission_id: string
          p_offset?: number
        }
        Returns: {
          distance_km: number
          helper_id: string
        }[]
      }
      mission_wave_audience_preview: {
        Args: { p_lat: number; p_lng: number }
        Returns: number
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      mutual_aid_money_mention: { Args: { p_texte: string }; Returns: boolean }
      mutual_aid_radius_is_explicit: {
        Args: { p_user: string }
        Returns: boolean
      }
      mutual_aid_radius_km: {
        Args: { p_default?: number; p_max?: number; p_user: string }
        Returns: number
      }
      mutual_aid_weekly_digest_plan: {
        Args: {
          p_max_missions?: number
          p_max_radius_km?: number
          p_new_since_days?: number
        }
        Returns: {
          city: string
          email: string
          first_name: string
          missions: Json
          nb_nouvelles: number
          radius_km: number
          user_id: string
        }[]
      }
      my_alert_email_state: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      my_alma_bond_signals: { Args: Record<PropertyKey, never>; Returns: Json }
      my_mission_meetup_tokens: {
        Args: { p_mission_id: string }
        Returns: Json
      }
      my_mutual_aid_radius_km: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      my_outing_alert_preference: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      my_pending_legal_documents: {
        Args: Record<PropertyKey, never>
        Returns: {
          document: string
          effective_on: string
          version: string
        }[]
      }
      normalize_analytics_source: { Args: { raw: string }; Returns: string }
      normalize_city_name: { Args: { txt: string }; Returns: string }
      notify_mot_fondateurs_nouveaux_inscrits: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      notify_owner_of_new_application: {
        Args: { _application_id: string }
        Returns: string
      }
      notify_sitters_for_sit: { Args: { p_sit_id: string }; Returns: number }
      open_mission_response_conversation: {
        Args: { p_response_id: string }
        Returns: string
      }
      outing_alert_enqueue: { Args: { p_outing: string }; Returns: number }
      outing_alert_recipients: {
        Args: { p_now?: string; p_outing: string }
        Returns: {
          distance_km: number
          user_id: string
        }[]
      }
      outing_alerts_set_by_token: {
        Args: { p_enabled: boolean; p_token: string }
        Returns: Json
      }
      outing_attendee_list: {
        Args: { p_outing: string }
        Returns: {
          first_name: string
          identity_verified: boolean
          joined_at: string
          member_since: string
          user_id: string
        }[]
      }
      outing_cancel: {
        Args: { p_note?: string; p_outing: string }
        Returns: Json
      }
      outing_distance_km: {
        Args: { lat1: number; lat2: number; lng1: number; lng2: number }
        Returns: number
      }
      outing_email_enqueue: {
        Args: {
          p_actor_name?: string
          p_kind: string
          p_outing: string
          p_recipient: string
          p_stamp?: string
        }
        Returns: number
      }
      outing_enqueue_reminders: { Args: { p_now?: string }; Returns: number }
      outing_join: {
        Args: { p_outing: string; p_source?: string }
        Returns: Json
      }
      outing_leave: { Args: { p_outing: string }; Returns: Json }
      outing_my_status: { Args: { p_outing: string }; Returns: string }
      outing_remove_attendee: {
        Args: { p_outing: string; p_user: string }
        Returns: Json
      }
      outing_when_label: { Args: { p_starts_at: string }; Returns: string }
      owner_gallery_next_cover: {
        Args: { p_created: string; p_position: number; p_user: string }
        Returns: string
      }
      owner_photo_still_referenced: {
        Args: { p_url: string }
        Returns: boolean
      }
      patch_my_email_preferences: {
        Args: {
          p_alert_emails?: boolean
          p_digest_emails?: boolean
          p_nearby_daily_digest?: boolean
          p_nearby_daily_radius_km?: number
          p_new_mission_digest?: boolean
          p_new_sit_digest?: boolean
          p_product_emails?: boolean
        }
        Returns: undefined
      }
      peek_application_action_token: {
        Args: { p_token: string }
        Returns: Json
      }
      peek_mission_action_token: { Args: { p_token: string }; Returns: Json }
      peek_mission_choose_token: { Args: { p_token: string }; Returns: Json }
      peek_mission_meetup_token: { Args: { p_token: string }; Returns: Json }
      prerender_render_budget_status: {
        Args: { p_monthly_budget?: number }
        Returns: {
          last_wave_at: string
          last_wave_rows: number
          month_start: string
          monthly_budget: number
          percent_used: number
          renders_used: number
        }[]
      }
      profile_completion_missing: {
        Args: { p_role?: string; p_user_id: string }
        Returns: {
          bareme: string
          champ: string
          libelle: string
          points: number
        }[]
      }
      profile_departement_code: {
        Args: { p_country: string; p_postal: string }
        Returns: string
      }
      profile_visible_to_viewer: {
        Args: { _subject: string; _visibility: string }
        Returns: boolean
      }
      public_profile_reviews: {
        Args: { p_user_id: string }
        Returns: {
          animal_care_rating: number
          cancellation_reason: string
          cancellation_response: string
          cancelled_by_role: string
          comment: string
          communication_rating: number
          created_at: string
          housing_condition_rating: number
          housing_respect_rating: number
          id: string
          instructions_clarity_rating: number
          listing_accuracy_rating: number
          mission_id: string
          moderation_hidden_at: string
          moderation_hidden_by: string
          moderation_status: string
          overall_rating: number
          published: boolean
          reliability_rating: number
          response_status: string
          response_submitted_at: string
          review_role: string
          review_type: string
          reviewee_id: string
          reviewer_id: string
          selected_badges: string[]
          sit_end_date: string
          sit_id: string
          sit_start_date: string
          welcome_rating: number
          would_recommend: boolean
        }[]
      }
      publish_stale_reviews: { Args: { p_days?: number }; Returns: number }
      purge_cron_run_details: {
        Args: { p_batch?: number; p_retention?: string }
        Returns: number
      }
      purge_email_queue: { Args: { queue_name: string }; Returns: number }
      push_claim_jobs: {
        Args: { p_limit?: number }
        Returns: {
          attempts: number
          auth_key: string
          endpoint: string
          endpoint_host: string
          event_kind: string
          job_id: string
          p256dh_key: string
          subscription_id: string
        }[]
      }
      push_claim_nearby_jobs: {
        Args: { p_limit?: number }
        Returns: {
          attempts: number
          auth_key: string
          endpoint: string
          endpoint_host: string
          job_id: string
          p256dh_key: string
          sit_id: string
          subscription_id: string
        }[]
      }
      push_claim_self_test: {
        Args: {
          p_request_id: string
          p_subscription_id: string
          p_user_id: string
        }
        Returns: string
      }
      push_claim_test: {
        Args: {
          p_request_id: string
          p_subscription_id: string
          p_user_id: string
        }
        Returns: boolean
      }
      push_close_job: {
        Args: { p_error_code?: string; p_job_id: string; p_outcome: string }
        Returns: boolean
      }
      push_close_nearby_job: {
        Args: { p_error_code?: string; p_job_id: string; p_outcome: string }
        Returns: boolean
      }
      push_delete_my_subscription: {
        Args: { p_subscription_id: string }
        Returns: boolean
      }
      push_disable_subscription: {
        Args: { p_reason: string; p_subscription_id: string }
        Returns: boolean
      }
      push_job_conversation: { Args: { p_job_id: string }; Returns: string }
      push_job_eligible: { Args: { p_job_id: string }; Returns: boolean }
      push_member_active: { Args: { p_user_id: string }; Returns: boolean }
      push_my_subscriptions: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          enabled: boolean
          endpoint_host: string
          id: string
          opt_in_applications: boolean
          opt_in_messages: boolean
        }[]
      }
      push_my_subscriptions_v2: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          enabled: boolean
          id: string
          opt_in_applications: boolean
          opt_in_messages: boolean
          opt_in_nearby_sits: boolean
        }[]
      }
      push_nearby_job_eligible: { Args: { p_job_id: string }; Returns: boolean }
      push_nearby_target_ok: {
        Args: { p_sit_id: string; p_user_id: string }
        Returns: boolean
      }
      push_norm_city: { Args: { p: string }; Returns: string }
      push_renew_subscription: {
        Args: {
          p_auth_key: string
          p_endpoint: string
          p_endpoint_host: string
          p_p256dh_key: string
          p_subscription_id: string
          p_user_id: string
        }
        Returns: string
      }
      push_set_my_nearby_preference: {
        Args: { p_opt_in: boolean; p_subscription_id: string }
        Returns: boolean
      }
      push_set_my_preferences: {
        Args: {
          p_opt_in_applications: boolean
          p_opt_in_messages: boolean
          p_subscription_id: string
        }
        Returns: boolean
      }
      push_set_my_preferences_v2: {
        Args: {
          p_opt_in_applications: boolean
          p_opt_in_messages: boolean
          p_opt_in_nearby_sits: boolean
          p_subscription_id: string
        }
        Returns: boolean
      }
      push_unread_badge: {
        Args: { p_subscription_id: string }
        Returns: number
      }
      push_upsert_subscription: {
        Args: {
          p_auth_key: string
          p_endpoint: string
          p_endpoint_host: string
          p_opt_in_applications: boolean
          p_opt_in_messages: boolean
          p_p256dh_key: string
          p_user_id: string
        }
        Returns: string
      }
      queue_owner_public_sits: { Args: { p_user: string }; Returns: undefined }
      reactivate_my_mission_response: {
        Args: { p_message: string; p_mission_id: string }
        Returns: string
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      reapply_to_sit: {
        Args: { p_message: string; p_sit_id: string }
        Returns: string
      }
      recalc_completed_sits_count: {
        Args: { _user_id: string }
        Returns: undefined
      }
      recalc_seo_city_nearby_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          pages_changed: number
          pages_sans_coord: number
        }[]
      }
      recalc_seo_city_page_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          pages_changed: number
          pages_indexed: number
        }[]
      }
      recalc_seo_department_page_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          pages_changed: number
          pages_indexed: number
        }[]
      }
      recalculate_cancellations: {
        Args: { p_role: string; p_user_id: string }
        Returns: undefined
      }
      recalculate_completed_sits: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      reconcile_email_click_events: {
        Args: { p_message_id?: string }
        Returns: {
          mass_send_rows: number
          send_log_rows: number
        }[]
      }
      record_claim_outcome: {
        Args: {
          _granted?: number
          _held_by?: Json
          _refused?: number
          _source: string
        }
        Returns: undefined
      }
      record_declared_source: {
        Args: { p_answer: string; p_context: string }
        Returns: boolean
      }
      record_legal_acceptance_for: {
        Args: { p_source: string; p_user: string }
        Returns: undefined
      }
      record_my_legal_acceptance: {
        Args: { p_source: string }
        Returns: boolean
      }
      record_signup_source: { Args: { p: Json }; Returns: boolean }
      refresh_all_sitter_reply_stats: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      refresh_sitter_reply_stats: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      reinvite_candidat: {
        Args: {
          p_application_id: string
          p_sit_id: string
          p_sitter_id: string
        }
        Returns: undefined
      }
      release_sit_notification:
        | { Args: { _date?: string; _user_id: string }; Returns: undefined }
        | {
            Args: { _date?: string; _reason?: string; _user_id: string }
            Returns: undefined
          }
      release_worker_lock: { Args: { p_lock_key: string }; Returns: boolean }
      reopen_application: { Args: { p_application_id: string }; Returns: Json }
      repondre_avis_annulation: {
        Args: {
          p_respondent_id: string
          p_response: string
          p_review_id: string
        }
        Returns: undefined
      }
      report_community_item: {
        Args: { p_id: string; p_reason?: string; p_type: string }
        Returns: Json
      }
      report_contact_details_attempt: {
        Args: { _context: string; _excerpt: string; _kinds: string[] }
        Returns: undefined
      }
      report_mission_content_signal: {
        Args: { _metadata?: Json; _mission_id: string; _signal_type: string }
        Returns: undefined
      }
      resolve_review_dispute: {
        Args: {
          p_admin_note?: string
          p_decision: string
          p_dispute_id: string
        }
        Returns: undefined
      }
      resolve_review_dispute_v2: {
        Args: {
          p_admin_note?: string
          p_decision: string
          p_dispute_id: string
          p_member_message?: string
        }
        Returns: undefined
      }
      respond_sit_invitation: {
        Args: { p_invitation_id: string; p_message?: string }
        Returns: Json
      }
      respond_sit_proposal: {
        Args: { p_accept: boolean; p_invitation_id: string; p_message?: string }
        Returns: Json
      }
      retry_missing_geocoding: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      review_sit_periods: {
        Args: { p_review_ids: string[] }
        Returns: {
          review_id: string
          sit_end_date: string
          sit_id: string
          sit_start_date: string
        }[]
      }
      run_logged_cron: {
        Args: {
          p_command: string
          p_heartbeat_minutes?: number
          p_name: string
        }
        Returns: undefined
      }
      school_zone_from_postal_code: { Args: { p_cp: string }; Returns: string }
      search_alma_knowledge: {
        Args: { p_limit?: number; p_query: string }
        Returns: {
          rank: number
          snippet: string
          source: string
          title: string
          url: string
        }[]
      }
      search_community_questions: {
        Args: { p_limit?: number; p_query: string }
        Returns: {
          answers_count: number
          author_id: string
          body: string
          category: string
          city: string
          created_at: string
          helpful_count: number
          id: string
          is_pinned: boolean
          status: string
          title: string
        }[]
      }
      search_sitter_country_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          country: string
          sitters: number
        }[]
      }
      search_sitter_pool: {
        Args: { p_country?: string }
        Returns: {
          animal_types: string[]
          avatar_url: string
          bio: string
          city: string
          competences: string[]
          completed_sits_count: number
          country: string
          experience_years: string
          first_name: string
          has_vehicle: boolean
          identity_verified: boolean
          interests: string[]
          is_available: boolean
          last_seen_at: string
          latitude_approx: number
          longitude_approx: number
          postal_code: string
          profile_completion: number
          reply_median_minutes: number
          sitter_type: string
          special_animal_skills: string[]
          travels_with_children: boolean
          travels_with_own_animals: boolean
          user_id: string
        }[]
      }
      search_sitter_pool_mobile: {
        Args: { p_country: string; p_tokens: string[] }
        Returns: {
          animal_types: string[]
          avatar_url: string
          bio: string
          city: string
          competences: string[]
          completed_sits_count: number
          country: string
          experience_years: string
          first_name: string
          geographic_radius: number
          has_vehicle: boolean
          identity_verified: boolean
          interests: string[]
          is_available: boolean
          last_seen_at: string
          latitude_approx: number
          longitude_approx: number
          postal_code: string
          profile_completion: number
          reply_median_minutes: number
          sitter_type: string
          special_animal_skills: string[]
          travel_zones: string[]
          travels_with_children: boolean
          travels_with_own_animals: boolean
          user_id: string
        }[]
      }
      seasonal_nurture_plan: {
        Args: { p_active_days?: number; p_period_key: string }
        Returns: {
          a_deja_publie: boolean
          city: string
          date_certaine: boolean
          derniere_visite: string
          email: string
          first_name: string
          jours_avant: number
          period_end: string
          period_key: string
          period_label: string
          period_start: string
          suggested_end: string
          user_id: string
          zone: string
        }[]
      }
      seasonal_nurture_result: {
        Args: { p_period_key: string }
        Returns: {
          clics: number
          effectif: number
          emails_envoyes: number
          groupe: string
          ont_publie_couvrant: number
          ont_publie_quoi_que_ce_soit: number
          ouvertures: number
          taux_publication: number
        }[]
      }
      seo_acquire_consumer: { Args: { p_holder: string }; Returns: boolean }
      seo_enqueue_urls: { Args: { p_paths: string[] }; Returns: number }
      seo_queue_template_family: {
        Args: { p_dry_run: boolean; p_family: string }
        Returns: number
      }
      seo_release_consumer: { Args: { p_holder: string }; Returns: undefined }
      seo_reserve_render: { Args: { p_holder: string }; Returns: boolean }
      seob_page_template: { Args: { p_path: string }; Returns: string }
      set_email_preferences_by_token: {
        Args: {
          p_alert: boolean
          p_digest: boolean
          p_product: boolean
          p_token: string
        }
        Returns: boolean
      }
      set_my_outing_alert_preference: {
        Args: { p_enabled: boolean; p_radius: string }
        Returns: Json
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      signal_sit_publish_error: {
        Args: { _code: string; _message: string; _sit_id: string }
        Returns: undefined
      }
      signup_source_clean: {
        Args: { p_max: number; p_value: string }
        Returns: string
      }
      signup_source_insert: {
        Args: { p: Json; p_user_id: string; p_via: string }
        Returns: boolean
      }
      sit_is_reviewable: { Args: { p_sit_id: string }; Returns: boolean }
      sit_proposal_blockers: { Args: { p_sit_id: string }; Returns: string[] }
      sit_proposal_limits: { Args: Record<PropertyKey, never>; Returns: Json }
      sit_review_parties_ok: {
        Args: { p_reviewee: string; p_sit_id: string }
        Returns: boolean
      }
      sitter_health_visible: { Args: { _sitter: string }; Returns: boolean }
      sitter_missing_opportunities: {
        Args: { _sitter_id?: string }
        Returns: Json
      }
      sitters_awaiting_gallery_photo: {
        Args: { p_limit?: number }
        Returns: {
          email: string
          first_name: string
          id: string
        }[]
      }
      slugify: { Args: { input: string }; Returns: string }
      slugify_city: { Args: { input: string }; Returns: string }
      strip_emojis: { Args: { t: string }; Returns: string }
      sync_owner_response_pending: {
        Args: { p_application_ids: string[]; p_days?: number }
        Returns: {
          cleared: number
          marked: number
        }[]
      }
      trf2_page_view_source: { Args: { p_meta: Json }; Returns: Json }
      trf2_search_param: {
        Args: { p_key: string; p_max: number; p_search: string }
        Returns: string
      }
      trf3_signup_failure_code: { Args: { p_meta: Json }; Returns: string }
      trigger_indexnow_push: {
        Args: { _path: string; _source: string }
        Returns: undefined
      }
      try_acquire_worker_lock: {
        Args: { p_lock_key: string; p_owner?: string; p_ttl_seconds?: number }
        Returns: boolean
      }
      unaccent: { Args: { "": string }; Returns: string }
      unaccent_immutable_safe: { Args: { txt: string }; Returns: string }
      unpublish_sit: {
        Args: { p_reason?: string; p_sit_id: string }
        Returns: number
      }
      upsert_my_email_preferences:
        | {
            Args: { p_alert: boolean; p_digest: boolean; p_product: boolean }
            Returns: undefined
          }
        | {
            Args: {
              p_alert: boolean
              p_digest: boolean
              p_new_mission_digest?: boolean
              p_product: boolean
            }
            Returns: undefined
          }
        | {
            Args: {
              p_alert: boolean
              p_digest: boolean
              p_nearby_daily_digest?: boolean
              p_nearby_daily_radius_km?: number
              p_new_mission_digest?: boolean
              p_product: boolean
            }
            Returns: undefined
          }
        | {
            Args: {
              p_alert: boolean
              p_digest: boolean
              p_mutual_aid_frequency?: string
              p_nearby_daily_digest?: boolean
              p_nearby_daily_radius_km?: number
              p_new_mission_digest?: boolean
              p_product: boolean
              p_sit_alert_frequency?: string
            }
            Returns: undefined
          }
      users_with_journey_for_sequence: {
        Args: {
          _sequence_key: string
          _started_since?: string
          _user_ids: string[]
        }
        Returns: {
          user_id: string
        }[]
      }
      valid_other_passions: { Args: { p: string[] }; Returns: boolean }
      valid_travel_zones: { Args: { z: string[] }; Returns: boolean }
      walk_admin_queue: { Args: Record<PropertyKey, never>; Returns: Json }
      walk_clean_text: { Args: { p_text: string }; Returns: string }
      walk_guide_for: {
        Args: { p_city: string; p_lat: number; p_lng: number }
        Returns: string
      }
      walk_my_member_walks: { Args: Record<PropertyKey, never>; Returns: Json }
      walk_review: {
        Args: { p_decision: string; p_note?: string; p_walk: string }
        Returns: Json
      }
      walk_save_dog: {
        Args: { p_property: string; p_walk: Json }
        Returns: Json
      }
      walk_save_member: {
        Args: { p_sit?: string; p_walk: Json; p_walk_id?: string }
        Returns: Json
      }
      walk_sit_context: { Args: { p_sit: string }; Returns: Json }
      walk_start_places: {
        Args: { p_city: string }
        Returns: {
          category: string
          detail: string
          id: string
          latitude: number
          longitude: number
          name: string
        }[]
      }
      walk_thank: { Args: { p_walk: string }; Returns: number }
      walk_thank_from_sit: {
        Args: { p_sit: string; p_walk: string }
        Returns: number
      }
      withdraw_my_accepted_response: {
        Args: { p_mission_id: string }
        Returns: Json
      }
    }
    Enums: {
      activity_level: "calm" | "moderate" | "sportive"
      alma_frequency: "silent" | "low" | "balanced" | "talkative"
      alone_duration: "never" | "2h" | "6h" | "all_day"
      analysis_request_status: "new" | "in_progress" | "done" | "archived"
      analysis_request_type: "city" | "breed" | "places" | "pros" | "other"
      app_role: "admin" | "moderator" | "user"
      application_status:
        | "pending"
        | "viewed"
        | "discussing"
        | "accepted"
        | "rejected"
        | "cancelled"
      community_question_category:
        | "animaux"
        | "jardin"
        | "maison"
        | "garde"
        | "autre"
      community_question_status: "open" | "resolved" | "closed"
      conversation_context:
        | "sit_application"
        | "sitter_inquiry"
        | "mission_help"
        | "owner_pitch"
        | "helper_inquiry"
      gallery_source: "guardiens" | "external"
      guide_place_category:
        | "dog_park"
        | "walk_trail"
        | "vet"
        | "dog_friendly_cafe"
        | "dog_friendly_restaurant"
        | "pet_shop"
        | "water_point"
        | "general_park"
      mission_sit_mode: "at_home" | "visits" | "at_helper"
      mission_type_enum: "besoin" | "offre"
      owner_gallery_category:
        | "home_life"
        | "animals_life"
        | "garden"
        | "neighborhood"
        | "seasonal"
      pet_species:
        | "dog"
        | "cat"
        | "horse"
        | "bird"
        | "rodent"
        | "fish"
        | "reptile"
        | "farm_animal"
        | "nac"
      pro_category:
        | "veterinaire"
        | "pet_sitter_pro"
        | "educateur"
        | "toiletteur"
        | "osteopathe"
        | "dresseur_sportif"
        | "transporteur"
        | "photographe"
      pro_doc_type_enum:
        | "diploma_acaced"
        | "diploma_other"
        | "siret_kbis"
        | "insurance_rc_pro"
        | "certification"
        | "other"
      pro_moderation_status: "pending" | "approved" | "rejected"
      pro_pricing_tier: "standard" | "verified"
      pro_profile_status_enum:
        | "none"
        | "pending"
        | "verified"
        | "rejected"
        | "declared"
      pro_verification_status_enum:
        | "pending"
        | "auto_approved"
        | "auto_rejected"
        | "needs_review"
        | "approved"
        | "rejected"
      property_environment:
        | "city_center"
        | "suburban"
        | "countryside"
        | "mountain"
        | "seaside"
        | "forest"
      property_type: "apartment" | "house" | "farm" | "chalet" | "other"
      sit_status:
        | "draft"
        | "published"
        | "confirmed"
        | "in_progress"
        | "completed"
        | "cancelled"
        | "archived"
        | "expired"
      small_mission_category:
        | "animals"
        | "garden"
        | "house"
        | "skills"
        | "errand"
        | "transport"
        | "company"
        | "other"
        | "projet"
      small_mission_response_status:
        | "pending"
        | "accepted"
        | "declined"
        | "withdrawn"
      small_mission_status: "open" | "in_progress" | "completed" | "cancelled"
      subscription_plan:
        | "free_launch"
        | "founder_free"
        | "annual_sitter"
        | "owner_free"
        | "monthly"
        | "one_shot"
        | "prorata"
        | "annuel"
      subscription_status:
        | "active"
        | "expired"
        | "cancelled"
        | "trial"
        | "past_due"
      user_role: "owner" | "sitter" | "both"
      verification_status: "pending" | "verified" | "rejected"
      walk_duration: "none" | "30min" | "1h" | "2h_plus"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      activity_level: ["calm", "moderate", "sportive"],
      alma_frequency: ["silent", "low", "balanced", "talkative"],
      alone_duration: ["never", "2h", "6h", "all_day"],
      analysis_request_status: ["new", "in_progress", "done", "archived"],
      analysis_request_type: ["city", "breed", "places", "pros", "other"],
      app_role: ["admin", "moderator", "user"],
      application_status: [
        "pending",
        "viewed",
        "discussing",
        "accepted",
        "rejected",
        "cancelled",
      ],
      community_question_category: [
        "animaux",
        "jardin",
        "maison",
        "garde",
        "autre",
      ],
      community_question_status: ["open", "resolved", "closed"],
      conversation_context: [
        "sit_application",
        "sitter_inquiry",
        "mission_help",
        "owner_pitch",
        "helper_inquiry",
      ],
      gallery_source: ["guardiens", "external"],
      guide_place_category: [
        "dog_park",
        "walk_trail",
        "vet",
        "dog_friendly_cafe",
        "dog_friendly_restaurant",
        "pet_shop",
        "water_point",
        "general_park",
      ],
      mission_sit_mode: ["at_home", "visits", "at_helper"],
      mission_type_enum: ["besoin", "offre"],
      owner_gallery_category: [
        "home_life",
        "animals_life",
        "garden",
        "neighborhood",
        "seasonal",
      ],
      pet_species: [
        "dog",
        "cat",
        "horse",
        "bird",
        "rodent",
        "fish",
        "reptile",
        "farm_animal",
        "nac",
      ],
      pro_category: [
        "veterinaire",
        "pet_sitter_pro",
        "educateur",
        "toiletteur",
        "osteopathe",
        "dresseur_sportif",
        "transporteur",
        "photographe",
      ],
      pro_doc_type_enum: [
        "diploma_acaced",
        "diploma_other",
        "siret_kbis",
        "insurance_rc_pro",
        "certification",
        "other",
      ],
      pro_moderation_status: ["pending", "approved", "rejected"],
      pro_pricing_tier: ["standard", "verified"],
      pro_profile_status_enum: [
        "none",
        "pending",
        "verified",
        "rejected",
        "declared",
      ],
      pro_verification_status_enum: [
        "pending",
        "auto_approved",
        "auto_rejected",
        "needs_review",
        "approved",
        "rejected",
      ],
      property_environment: [
        "city_center",
        "suburban",
        "countryside",
        "mountain",
        "seaside",
        "forest",
      ],
      property_type: ["apartment", "house", "farm", "chalet", "other"],
      sit_status: [
        "draft",
        "published",
        "confirmed",
        "in_progress",
        "completed",
        "cancelled",
        "archived",
        "expired",
      ],
      small_mission_category: [
        "animals",
        "garden",
        "house",
        "skills",
        "errand",
        "transport",
        "company",
        "other",
        "projet",
      ],
      small_mission_response_status: [
        "pending",
        "accepted",
        "declined",
        "withdrawn",
      ],
      small_mission_status: ["open", "in_progress", "completed", "cancelled"],
      subscription_plan: [
        "free_launch",
        "founder_free",
        "annual_sitter",
        "owner_free",
        "monthly",
        "one_shot",
        "prorata",
        "annuel",
      ],
      subscription_status: [
        "active",
        "expired",
        "cancelled",
        "trial",
        "past_due",
      ],
      user_role: ["owner", "sitter", "both"],
      verification_status: ["pending", "verified", "rejected"],
      walk_duration: ["none", "30min", "1h", "2h_plus"],
    },
  },
} as const
