DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['_backup_breed_profiles_race9a_20261130','_backup_breed_profiles_race9b_20261130','_backup_breed_profiles_race9c_20261130','_backup_breed_profiles_race9d_20261130','_backup_breed_profiles_race9e_20261130','_backup_breed_profiles_race9f_20261130','_backup_articles_race3_20261129','_backup_breed_profiles_race3_20261129'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC, anon, authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
  END LOOP;
END $$;