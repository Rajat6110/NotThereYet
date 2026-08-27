-- ================================================================
-- NOT THERE YET. — RLS
-- Corrected for Prisma String IDs + Supabase auth.uid() UUID
-- ================================================================

-- Clean up policies in case a previous run partially created them.

DROP POLICY IF EXISTS "public read trips" ON "Trip";
DROP POLICY IF EXISTS "owner write trips" ON "Trip";
DROP POLICY IF EXISTS "owner update trips" ON "Trip";
DROP POLICY IF EXISTS "owner delete trips" ON "Trip";

DROP POLICY IF EXISTS "public read locations" ON "Location";

DROP POLICY IF EXISTS "anyone read destinations" ON "Destination";
DROP POLICY IF EXISTS "owner write destinations" ON "Destination";
DROP POLICY IF EXISTS "owner update destinations" ON "Destination";
DROP POLICY IF EXISTS "owner delete destinations" ON "Destination";

DROP POLICY IF EXISTS "anyone read people" ON "Person";
DROP POLICY IF EXISTS "owner write people" ON "Person";
DROP POLICY IF EXISTS "owner update people" ON "Person";
DROP POLICY IF EXISTS "owner delete people" ON "Person";

DROP POLICY IF EXISTS "anyone read trip people" ON "TripPerson";
DROP POLICY IF EXISTS "owner write trip people" ON "TripPerson";
DROP POLICY IF EXISTS "owner delete trip people" ON "TripPerson";

DROP POLICY IF EXISTS "anyone read media" ON "Media";
DROP POLICY IF EXISTS "owner write media" ON "Media";
DROP POLICY IF EXISTS "owner update media" ON "Media";
DROP POLICY IF EXISTS "owner delete media" ON "Media";

DROP POLICY IF EXISTS "anyone read moods" ON "Mood";

DROP POLICY IF EXISTS "anyone read trip moods" ON "TripMood";
DROP POLICY IF EXISTS "owner write trip moods" ON "TripMood";
DROP POLICY IF EXISTS "owner delete trip moods" ON "TripMood";

DROP POLICY IF EXISTS "anyone read memories" ON "Memory";
DROP POLICY IF EXISTS "owner write memories" ON "Memory";
DROP POLICY IF EXISTS "owner update memories" ON "Memory";
DROP POLICY IF EXISTS "owner delete memories" ON "Memory";

DROP POLICY IF EXISTS "anyone read learnings" ON "Learning";
DROP POLICY IF EXISTS "owner write learnings" ON "Learning";
DROP POLICY IF EXISTS "owner update learnings" ON "Learning";
DROP POLICY IF EXISTS "owner delete learnings" ON "Learning";

DROP POLICY IF EXISTS "anyone read postcards" ON "Postcard";
DROP POLICY IF EXISTS "owner write postcards" ON "Postcard";
DROP POLICY IF EXISTS "owner update postcards" ON "Postcard";
DROP POLICY IF EXISTS "owner delete postcards" ON "Postcard";

DROP POLICY IF EXISTS "anyone read why" ON "WhyTravel";
DROP POLICY IF EXISTS "owner insert why" ON "WhyTravel";
DROP POLICY IF EXISTS "owner update why" ON "WhyTravel";

DROP POLICY IF EXISTS "anyone read media events" ON "MediaEvent";
DROP POLICY IF EXISTS "owner write media events" ON "MediaEvent";

DROP POLICY IF EXISTS "public read media bucket" ON storage.objects;
DROP POLICY IF EXISTS "owner upload media bucket" ON storage.objects;
DROP POLICY IF EXISTS "owner update media bucket" ON storage.objects;
DROP POLICY IF EXISTS "owner delete media bucket" ON storage.objects;


-- ---- TRIPS ----
ALTER TABLE "Trip" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read trips"
ON "Trip"
FOR SELECT
USING (
  status = 'PUBLISHED'
  OR auth.uid()::text = user_id
);

CREATE POLICY "owner write trips"
ON "Trip"
FOR INSERT
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner update trips"
ON "Trip"
FOR UPDATE
USING (auth.uid()::text = user_id)
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner delete trips"
ON "Trip"
FOR DELETE
USING (auth.uid()::text = user_id);


-- ---- LOCATIONS ----
ALTER TABLE "Location" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read locations"
ON "Location"
FOR SELECT
USING (true);


-- ---- DESTINATIONS ----
ALTER TABLE "Destination" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone read destinations"
ON "Destination"
FOR SELECT
USING (true);

CREATE POLICY "owner write destinations"
ON "Destination"
FOR INSERT
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner update destinations"
ON "Destination"
FOR UPDATE
USING (auth.uid()::text = user_id)
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner delete destinations"
ON "Destination"
FOR DELETE
USING (auth.uid()::text = user_id);


-- ---- PEOPLE ----
ALTER TABLE "Person" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone read people"
ON "Person"
FOR SELECT
USING (true);

CREATE POLICY "owner write people"
ON "Person"
FOR INSERT
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner update people"
ON "Person"
FOR UPDATE
USING (auth.uid()::text = user_id)
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner delete people"
ON "Person"
FOR DELETE
USING (auth.uid()::text = user_id);


-- ---- TRIP PEOPLE ----
ALTER TABLE "TripPerson" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone read trip people"
ON "TripPerson"
FOR SELECT
USING (true);

CREATE POLICY "owner write trip people"
ON "TripPerson"
FOR INSERT
WITH CHECK (
  auth.uid()::text = (
    SELECT user_id
    FROM "Trip"
    WHERE id = trip_id
  )
);

CREATE POLICY "owner delete trip people"
ON "TripPerson"
FOR DELETE
USING (
  auth.uid()::text = (
    SELECT user_id
    FROM "Trip"
    WHERE id = trip_id
  )
);


-- ---- MEDIA ----
ALTER TABLE "Media" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone read media"
ON "Media"
FOR SELECT
USING (true);

CREATE POLICY "owner write media"
ON "Media"
FOR INSERT
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner update media"
ON "Media"
FOR UPDATE
USING (auth.uid()::text = user_id)
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner delete media"
ON "Media"
FOR DELETE
USING (auth.uid()::text = user_id);


-- ---- MOODS ----
ALTER TABLE "Mood" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone read moods"
ON "Mood"
FOR SELECT
USING (true);


-- ---- TRIP MOODS ----
ALTER TABLE "TripMood" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone read trip moods"
ON "TripMood"
FOR SELECT
USING (true);

CREATE POLICY "owner write trip moods"
ON "TripMood"
FOR INSERT
WITH CHECK (
  auth.uid()::text = (
    SELECT user_id
    FROM "Trip"
    WHERE id = trip_id
  )
);

CREATE POLICY "owner delete trip moods"
ON "TripMood"
FOR DELETE
USING (
  auth.uid()::text = (
    SELECT user_id
    FROM "Trip"
    WHERE id = trip_id
  )
);


-- ---- MEMORIES ----
ALTER TABLE "Memory" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone read memories"
ON "Memory"
FOR SELECT
USING (true);

CREATE POLICY "owner write memories"
ON "Memory"
FOR INSERT
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner update memories"
ON "Memory"
FOR UPDATE
USING (auth.uid()::text = user_id)
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner delete memories"
ON "Memory"
FOR DELETE
USING (auth.uid()::text = user_id);


-- ---- LEARNINGS ----
ALTER TABLE "Learning" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone read learnings"
ON "Learning"
FOR SELECT
USING (true);

CREATE POLICY "owner write learnings"
ON "Learning"
FOR INSERT
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner update learnings"
ON "Learning"
FOR UPDATE
USING (auth.uid()::text = user_id)
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner delete learnings"
ON "Learning"
FOR DELETE
USING (auth.uid()::text = user_id);


-- ---- POSTCARDS ----
ALTER TABLE "Postcard" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone read postcards"
ON "Postcard"
FOR SELECT
USING (true);

CREATE POLICY "owner write postcards"
ON "Postcard"
FOR INSERT
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner update postcards"
ON "Postcard"
FOR UPDATE
USING (auth.uid()::text = user_id)
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner delete postcards"
ON "Postcard"
FOR DELETE
USING (auth.uid()::text = user_id);


-- ---- WHY TRAVEL ----
ALTER TABLE "WhyTravel" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone read why"
ON "WhyTravel"
FOR SELECT
USING (true);

CREATE POLICY "owner insert why"
ON "WhyTravel"
FOR INSERT
WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "owner update why"
ON "WhyTravel"
FOR UPDATE
USING (auth.uid()::text = user_id)
WITH CHECK (auth.uid()::text = user_id);


-- ---- MEDIA EVENTS ----
ALTER TABLE "MediaEvent" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone read media events"
ON "MediaEvent"
FOR SELECT
USING (true);

CREATE POLICY "owner write media events"
ON "MediaEvent"
FOR INSERT
WITH CHECK (auth.uid()::text = user_id);


-- ================================================================
-- STORAGE
-- ================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "public read media bucket"
ON storage.objects
FOR SELECT
USING (bucket_id = 'media');

CREATE POLICY "owner upload media bucket"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'media'
  AND auth.role() = 'authenticated'
);

CREATE POLICY "owner update media bucket"
ON storage.objects
FOR UPDATE
USING (
  bucket_id = 'media'
  AND auth.role() = 'authenticated'
)
WITH CHECK (
  bucket_id = 'media'
  AND auth.role() = 'authenticated'
);

CREATE POLICY "owner delete media bucket"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'media'
  AND auth.role() = 'authenticated'
);