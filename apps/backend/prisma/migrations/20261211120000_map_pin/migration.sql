-- Map pin: players drop a pin on a map, points fall with the distance to the target.
ALTER TYPE "question_type" ADD VALUE IF NOT EXISTS 'map_pin';
ALTER TABLE "question" ADD COLUMN "map_lat" DOUBLE PRECISION;
ALTER TABLE "question" ADD COLUMN "map_lon" DOUBLE PRECISION;
ALTER TABLE "question" ADD CONSTRAINT "question_map_lat_check" CHECK ("map_lat" BETWEEN -90 AND 90);
ALTER TABLE "question" ADD CONSTRAINT "question_map_lon_check" CHECK ("map_lon" BETWEEN -180 AND 180);
