INSERT INTO haefen (nummer, name, treibstoff_preis_pro_prozent) VALUES
(1, 'Hamburg', 10),
(2, 'New York', 12),
(3, 'Shanghai', 8),
(4, 'Dakar', 15),
(5, 'San Francisco', 13),
(6, 'Kapstadt', 11),
(7, 'Sydney', 14),
(8, 'Buenos Aires', 9)
ON CONFLICT DO NOTHING;

INSERT INTO routen (nummer, herkunfts_hafen, ziel_hafen, distanz, svg_id, reverse) VALUES
-- Hamburg (1) -> All Forward
(102, 1, 2, 6200, 'hamburg-newyork', false),
(103, 1, 3, 11000, 'hamburg-shanghai', false),
(104, 1, 4, 4800, 'hamburg-dakar', false),
(105, 1, 5, 15000, 'hamburg-sanfrancisco', false),
(106, 1, 6, 11500, 'hamburg-kapstadt', false),
(107, 1, 7, 20000, 'hamburg-sydney', false),
(108, 1, 8, 11000, 'hamburg-buenosaires', false),

-- New York (2)
(201, 2, 1, 6200, 'newyork-hamburg', true),
(203, 2, 3, 19000, 'newyork-shanghai', false),
(204, 2, 4, 5300, 'newyork-dakar', false),
(205, 2, 5, 9500, 'newyork-sanfrancisco', false),
(206, 2, 6, 12500, 'newyork-kapstadt', false),
(207, 2, 7, 16000, 'newyork-sydney', false),
(208, 2, 8, 9000, 'newyork-buenosaires', false),

-- Shanghai (3)
(301, 3, 1, 11000, 'shanghai-hamburg', true),
(302, 3, 2, 19000, 'shanghai-newyork', true),
(304, 3, 4, 15000, 'shanghai-dakar', false),
(305, 3, 5, 9800, 'shanghai-sanfrancisco', false),
(306, 3, 6, 13000, 'shanghai-kapstadt', false),
(307, 3, 7, 7800, 'shanghai-sydney', false),
(308, 3, 8, 18000, 'shanghai-buenosaires', false),

-- Dakar (4)
(401, 4, 1, 4800, 'dakar-hamburg', true),
(402, 4, 2, 5300, 'dakar-newyork', true),
(403, 4, 3, 15000, 'dakar-shanghai', true),
(405, 4, 5, 12000, 'dakar-sanfrancisco', false),
(406, 4, 6, 7200, 'dakar-kapstadt', false),
(407, 4, 7, 16000, 'dakar-sydney', false),
(408, 4, 8, 6500, 'dakar-buenosaires', false),

-- San Francisco (5)
(501, 5, 1, 15000, 'sanfrancisco-hamburg', true),
(502, 5, 2, 9500, 'sanfrancisco-newyork', true),
(503, 5, 3, 9800, 'sanfrancisco-shanghai', true),
(504, 5, 4, 12000, 'sanfrancisco-dakar', true),
(506, 5, 6, 16000, 'sanfrancisco-kapstadt', false),
(507, 5, 7, 12000, 'sanfrancisco-sydney', false),
(508, 5, 8, 11000, 'sanfrancisco-buenosaires', false),

-- Kapstadt (6)
(601, 6, 1, 11500, 'kapstadt-hamburg', true),
(602, 6, 2, 12500, 'kapstadt-newyork', true),
(603, 6, 3, 13000, 'kapstadt-shanghai', true),
(604, 6, 4, 7200, 'kapstadt-dakar', true),
(605, 6, 5, 16000, 'kapstadt-sanfrancisco', true),
(607, 6, 7, 11000, 'kapstadt-sydney', false),
(608, 6, 8, 6800, 'kapstadt-buenosaires', false),

-- Sydney (7)
(701, 7, 1, 20000, 'sydney-hamburg', true),
(702, 7, 2, 16000, 'sydney-newyork', true),
(703, 7, 3, 7800, 'sydney-shanghai', true),
(704, 7, 4, 16000, 'sydney-dakar', true),
(705, 7, 5, 12000, 'sydney-sanfrancisco', true),
(706, 7, 6, 11000, 'sydney-kapstadt', true),
(708, 7, 8, 11800, 'sydney-buenosaires', false),

-- Buenos Aires (8) -> All Reverse
(801, 8, 1, 11000, 'buenosaires-hamburg', true),
(802, 8, 2, 9000, 'buenosaires-newyork', true),
(803, 8, 3, 18000, 'buenosaires-shanghai', true),
(804, 8, 4, 6500, 'buenosaires-dakar', true),
(805, 8, 5, 11000, 'buenosaires-sanfrancisco', true),
(806, 8, 6, 6800, 'buenosaires-kapstadt', true),
(807, 8, 7, 11800, 'buenosaires-sydney', true)
ON CONFLICT DO NOTHING;