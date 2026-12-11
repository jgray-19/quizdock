-- Slider: players pick a number in a range, points fall with the distance to the target.
ALTER TYPE "question_type" ADD VALUE IF NOT EXISTS 'slider';
ALTER TABLE "question" ADD COLUMN "slider_min" DOUBLE PRECISION;
ALTER TABLE "question" ADD COLUMN "slider_max" DOUBLE PRECISION;
ALTER TABLE "question" ADD COLUMN "slider_step" DOUBLE PRECISION;
ALTER TABLE "question" ADD CONSTRAINT "question_slider_step_check" CHECK ("slider_step" > 0);
