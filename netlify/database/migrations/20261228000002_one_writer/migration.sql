-- One person writes to another. The writer's own letter is a contribution
-- marked by_organiser; other people's messages are an optional extra.

ALTER TABLE contributions ADD COLUMN by_organiser BOOLEAN NOT NULL DEFAULT FALSE;

CREATE UNIQUE INDEX contributions_one_letter_idx ON contributions(tribute_id) WHERE by_organiser;

-- Opening words were the closest thing to a letter: keep them as one.
INSERT INTO contributions (tribute_id, edit_token, author_name, answers, status, by_organiser)
SELECT t.id, replace(gen_random_uuid()::text, '-', ''), u.display_name,
  jsonb_build_array(jsonb_build_object('prompt', '', 'text', t.opening)), 'included', TRUE
FROM tributes t JOIN users u ON u.id = t.organiser_id
WHERE t.opening <> '';

ALTER TABLE tributes DROP COLUMN opening;
