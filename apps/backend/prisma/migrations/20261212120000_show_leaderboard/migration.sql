-- Per question: whether the standings follow its reveal.
ALTER TABLE "question" ADD COLUMN "show_leaderboard" BOOLEAN NOT NULL DEFAULT true;
