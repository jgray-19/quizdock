-- Back to a release without sliders: its questions go with their range columns.
-- Postgres cannot drop an enum value; the older release never writes 'slider'.
DELETE FROM "question" WHERE "type" = 'slider';
ALTER TABLE "question" DROP COLUMN "slider_step";
ALTER TABLE "question" DROP COLUMN "slider_max";
ALTER TABLE "question" DROP COLUMN "slider_min";
