-- Back to a release without map pins: its questions go with their target columns.
-- Postgres cannot drop an enum value; the older release never writes 'map_pin'.
DELETE FROM "question" WHERE "type" = 'map_pin';
ALTER TABLE "question" DROP COLUMN "map_lon";
ALTER TABLE "question" DROP COLUMN "map_lat";
