ALTER TABLE "TherapistProfile"
ALTER COLUMN "imageUrl"
SET DEFAULT '/images/portraits/mannsafar-therapist.webp';

ALTER TABLE "TherapistProfile"
ALTER COLUMN "imageAlt"
SET DEFAULT 'Portrait of the Mannsafar therapist.';

ALTER TABLE "SiteSettings"
ALTER COLUMN "siteName"
SET DEFAULT 'Mannsafar';

UPDATE "TherapistProfile"
SET
  "imageUrl" = '/images/portraits/mannsafar-therapist.webp',
  "imageAlt" = 'Portrait of the Mannsafar therapist.'
WHERE "id" = 'primary'
  AND "imageUrl" = '/images/therapist-portrait.jpg';

UPDATE "SiteSettings"
SET "siteName" = 'Mannsafar'
WHERE "id" = 'primary'
  AND "siteName" = 'Mansafar';
