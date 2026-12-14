# Who's Who: The People -- data for gen.py
# Each entry: (name, dates-as-printed or '', description, chapter, source spread(s), image-or-None)
# image = (registry id, css object-position, mini-caption text, chapter of the picture; 0 = Prologue)
# Groups print in this order; entries inside a group are in date order.
# Every date and description is taken from the named spread file(s): the first one listed is the source
# of the wording; later ones confirm or add a detail.

G = []

G.append(('Poets and storytellers', [
 ('Homer', 'poems about 800–600 BCE', 'Poet of the Iliad and the Odyssey, poems grown from songs composed aloud', 8, 'p2-c08-s2 / p2-c06-s2',
   ('prologue-homer-bust', '50% 30%', 'Imagined: every portrait was invented later', 0)),
 ('Hesiod', 'around 700 BCE', 'Theogony; the first Greek poet to tell us about himself', 9, 'p2-c09-s1', None),
 ('Archilochus of Paros', '600s BCE', 'Joked that he threw away his shield to save his life', 18, 'p3-c18-s1 / p3-c15-s1', None),
 ('Sappho', 'around 600 BCE', 'Of Mytilene, on Lesbos; about 650 of 10,000 lines survive', 18, 'p3-c18-s1',
   ('c18s1-alcaeus-sappho-kalathos', '80% 22%', 'Named on a vase of about 470 BCE', 18)),
 ('Aeschylus', 'born about 525, died 456 or 455 BCE', 'Tragic poet who fought at Marathon; the Oresteia', 28, 'p5-c28-s2', None),
 ('Sophocles', 'died 406 BCE', 'Wrote 123 plays; 7 tragedies survive', 28, 'p5-c28-s2', None),
 ('Euripides', 'died 406 BCE', 'Tragedies where a god often arrives at the end', 28, 'p5-c28-s2', None),
 ('Aristophanes', '', 'Comedies with real Athenians on stage, Socrates included', 28, 'p5-c28-s2', None),
 ('Virgil', '', 'Roman whose Aeneid (29–19 BCE) made Rome the heir of Troy', 42, 'p8-c42-s2', None),
]))

G.append(('Lawgivers, tyrants and statesmen', [
 ('Lycurgus', '', 'Sparta’s lawgiver; whether he was real is unknown', 16, 'p3-c16-s1', None),
 ('Solon', '594 BCE', 'Canceled debts; ended debt-slavery in Athens', 15, 'p3-c15-s2 / p3-c99', None),
 ('Peisistratus', '561/0–528/7 BCE', 'Tyrant who seized power in Athens three times', 15, 'p3-c15-s2', None),
 ('Cleisthenes of Athens', '508/7 BCE', 'Created ten tribes and a Council of 500', 15, 'p3-c15-s2', None),
 ('Themistocles', '', 'Built Athens’ warships with Laurion silver; later ostracized', 23, 'p4-c23-s1 / p4-c99', None),
 ('Aristides', '', '“The best and the justest man at Athens” (Herodotus); ostracized 482 BCE', 26, 'p5-c26-s2 / p4-c23-s2', None),
 ('Pericles', 'born about 495, died 429 BCE', 'Elected general 15 years running, says Plutarch', 25, 'p5-c25-s2 / p6-c33-s1',
   ('c25s2-pericles-vatican', '50% 20%', 'Roman copy of a lost Greek bronze', 25)),
 ('Aspasia of Miletus', '', 'Pericles’ partner, mocked by comic poets', 25, 'p5-c25-s2', None),
 ('Alcibiades', '', 'Recalled for trial, he went over to Sparta', 33, 'p6-c33-s3', None),
 ('Demosthenes', '', 'His First Philippic (351 BCE) warned Athens about Philip', 36, 'p6-c99 / p6-c36-s1', None),
]))

G.append(('Generals and kings', [
 ('Gorgo', '499 BCE', 'Spartan king’s daughter who, at eight or nine, warned him off a bribe', 16, 'p3-c16-s3', None),
 ('Miltiades', '490 BCE', 'Athenian general who asked Callimachus for the deciding vote at Marathon', 21, 'p4-c21-s2', None),
 ('Leonidas', '480 BCE', 'Spartan king who picked his 300 and fell at Thermopylae', 22, 'p4-c22-s2', None),
 ('Epaminondas', 'killed 362 BCE', 'Theban general who freed Messenia and founded Messene', 35, 'p6-c35-s2', None),
 ('Pyrrhus', 'in Italy 280–275 BCE', 'King in Epirus who took elephants to Italy to fight Rome', 42, 'p8-c42-s1', None),
]))

G.append(('Thinkers and scientists', [
 ('Thales of Miletus', '', 'Said to have foretold the year of an eclipse', 19, 'p3-c19-s1 / p3-c99', None),
 ('Pythagoras', 'c. 570–490 BCE', 'Taught that souls are reborn; wrote nothing', 19, 'p3-c19-s2', None),
 ('Hippocrates of Kos', '', 'Famous doctor; we know little about him', 32, 'p5-c32-s1', None),
 ('Democritus of Abdera', 'born about 460 BCE', 'Everything is made of tiny “uncuttable” pieces', 32, 'p5-c32-s2', None),
 ('Socrates', 'about 469–399 BCE', 'Wrote nothing; asked questions; put to death', 34, 'p6-c34-s1 / p6-c34-s2',
   ('c34s1-socrates-vatican314', '50% 32%', 'Roman copy of a Greek portrait', 34)),
 ('Plato', 'born about 428 (or 424/3), died 348/7 BCE', 'Socrates’ pupil; founded the Academy', 34, 'p6-c34-s3',
   ('c34s3-plato-capitoline', '50% 34%', 'Roman copy of a Greek portrait', 34)),
 ('Aristotle', '384–322 BCE', 'Studied everything; taught Alexander', 34, 'p6-c34-s4',
   ('c34s4-aristotle-altemps', '50% 24%', 'Roman copy; the mantle is modern', 34)),
 ('Diogenes of Sinope', 'about 404–323 BCE (modern estimate)', 'The Cynic: want almost nothing', 41, 'p7-c41-s2', None),
 ('Epicurus', 'died 271/270 BCE', 'Taught in a garden: seek calm, no fear of death', 41, 'p7-c41-s2', None),
 ('Euclid', 'worked about 300 BCE', 'Gathered geometry into a book at Alexandria', 40, 'p7-c40-s1', None),
 ('Archimedes', 'about 287–212 BCE', 'Of Syracuse; killed when Rome took his city', 40, 'p7-c40-s1 / p7-c99', None),
 ('Eratosthenes of Cyrene', 'about 276–195 BCE', 'Measured the Earth; head of the Library at Alexandria', 40, 'p7-c40-s2', None),
 ('Ptolemy', 'observed 127–141 CE', 'Mapped the sky and the Earth: the Almagest', 43, 'p8-c43-s1', None),
 ('Galen', 'born 129, died about 200 CE or later', 'Doctor who made the four humors standard', 43, 'p8-c43-s1', None),
 ('Hypatia', 'killed 415 CE', 'Taught philosophy and mathematics in Alexandria', 43, 'p8-c43-s1', None),
]))

G.append(('Historians', [
 ('Herodotus', 'born about 484 BCE', 'His historiē, “inquiry”, gave us “history”', 24, 'p4-c24-s1',
   ('c24s1-herodotus-bust', '50% 24%', 'Roman copy; no portrait from life survives', 24)),
 ('Thucydides', 'late 400s BCE', 'Exiled Athenian commander who wrote the war’s history', 33, 'p6-c33-s2 / p5-c25-s2', 
   ('c33s2-holkham-thucydides', '50% 30%', 'Roman bust identified as him', 33)),
 ('Xenophon', 'wrote 390s–370s BCE', 'One of the Ten Thousand’s new generals; wrote their story', 35, 'p6-c35-s1 / p3-c16-s2', None),
 ('Polybius', '2nd century BCE', 'Greek hostage who asked how Rome came to rule the world', 42, 'p8-c42-s1 / p7-c39-s1', None),
 ('Plutarch', 'born about 45, died after 119 CE', 'Wrote about 50 lives; a guide all through this book', 43, 'p8-c43-s1', None),
 ('Arrian', '', 'Our main guide to Alexander, writing about 450 years later', 37, 'p7-c37-s2', None),
 ('Pausanias', 'wrote in the 170s CE', 'His guide to Greece leads this book to many sites', 43, 'p8-c43-s1', None),
]))

G.append(('Artists and builders', [
 ('Exekias', '', 'Black-figure painter: Achilles and Ajax at a game, 540–530 BCE', 18, 'p3-c18-s2', None),
 ('Iktinos and Kallikrates', '', 'Architects of the Parthenon, built c. 447–432 BCE', 27, 'p5-c27-s1 / p5-c99', None),
 ('Phidias', '', 'Gold-and-ivory Athena Parthenos and Zeus at Olympia', 27, 'p5-c27-s3 / p3-c17-s1', None),
 ('Polykleitos', '', 'His book, the Canon, set out the body’s proportions', 31, 'p5-c31-s3', None),
 ('Praxiteles', '', 'Made the Aphrodite of Knidos, mid-4th century BCE', 41, 'p7-c41-s1', None),
]))

G.append(('Athletes', [
 ('Milo of Croton', 'later 500s BCE', 'Six Olympic wrestling crowns', 17, 'p3-c17-s3', None),
 ('Cynisca of Sparta', '390s BCE', 'First woman to win at Olympia, as a chariot owner', 17, 'p3-c17-s3 / p3-c16-s3', None),
 ('Leonidas of Rhodes', '164–152 BCE', '12 running titles: a record for over 2,100 years', 17, 'p3-c17-s3', None),
 ('Spyridon Louis', '1896', 'Shepherd who won the first marathon', 45, 'p8-c45-s2 / p4-c21-s2', None),
]))

G.append(('Persians, Macedonians, Successors and Romans', [
 ('Cyrus', 'died 530 BCE', 'Conquered the Medes, Lydia, Ionia and Babylon', 20, 'p4-c20-s1 / p3-c99', None),
 ('Darius I', 'king 522–486 BCE', 'Began Persepolis; sent the army beaten at Marathon', 20, 'p4-c20-s1 / p4-c20-s2 / p4-c99', None),
 ('Xerxes', 'king 486–465 BCE', 'Darius’ son, who came to Greece in person', 22, 'p4-c00 / p5-c99 / p4-c99', None),
 ('Artemisia', '480 BCE', 'Queen of Halicarnassus who told Xerxes not to fight at sea', 23, 'p4-c23-s2', None),
 ('Philip II', 'king 360/59–336 BCE', 'Macedon’s king; beat Athens and Thebes at Chaeronea', 36, 'p6-c36-s1 / p6-c99', None),
 ('Olympias', '', 'Princess of Epirus; Alexander’s mother', 36, 'p6-c36-s1', None),
 ('Alexander', '356–323 BCE', 'Marched from Macedon to India; died aged 32', 37, 'p7-c37-s1 / p7-c99',
   ('c37s1-getty-alexander', '50% 26%', 'Marble, about 320 BCE, probably after his death', 37)),
 ('Darius III', 'killed 330 BCE', 'Persian king beaten at Issus and Gaugamela', 37, 'p7-c37-s1 / p7-c99', None),
 ('Ptolemy I', '', 'Alexander’s general who held Egypt', 38, 'p7-c38-s1', None),
 ('Flamininus', '', 'Roman who beat Philip V in 197 BCE', 42, 'p8-c42-s1', None),
 ('Sulla', '', 'Roman general who besieged Athens, 87–86 BCE', 42, 'p8-c42-s1', None),
 ('Cicero', '', 'Roman who studied philosophy in Athens', 42, 'p8-c42-s2', None),
 ('Cleopatra VII', 'died 30 BCE, aged 39', 'The last Ptolemaic ruler of Egypt', 42, 'p8-c42-s2',
   ('c42s2-cleopatra-tetradrachm', '22% 50%', 'Silver coin made in her lifetime', 42)),
 ('Mark Antony', 'died 30 BCE', 'Roman general who died by his own sword in Alexandria', 42, 'p8-c42-s2', None),
 ('Hadrian', '', 'Roman emperor who finished Athens’ temple of Olympian Zeus', 43, 'p8-c43-s1',
   ('c43s1-hadrian-naples', '50% 22%', 'Marble bust, Naples', 43)),
]))

G.append(('Keepers of the books', [
 ('Photius', '', 'His notes are all we have of about 60 lost books', 43, 'p8-c43-s2', None),
 ('Hunayn ibn Ishaq', '808–873', 'Christian doctor who translated Galen', 43, 'p8-c43-s2', None),
 ('Manuel Chrysoloras', '', 'Taught Greek in Florence from 1397', 43, 'p8-c43-s3', None),
]))

G.append(('Finders and decipherers', [
 ('Heinrich Schliemann', '1822–1890', 'Dug at Troy from 1870, Mycenae in 1876', 4, 'p1-c04-s1 / p1-c03-s2',
   ('c03-schliemann', '50% 24%', 'Photograph, 1880s', 3)),
 ('Frank Calvert', '1828–1908', 'Briton who dug at Hisarlik first, in 1863–65', 4, 'p1-c04-s1', None),
 ('Arthur Evans', '', 'Dug Knossos, 1900–1931; named the Minoans', 2, 'p8-c44-s1 / p1-c02-s1', None),
 ('Carl Blegen', '', 'His team found the Pylos tablets in 1939', 3, 'p1-c03-s3 / p1-c04-s1', None),
 ('Milman Parry', 'died 1935', 'Recorded singers to learn how Homer’s poems were made', 8, 'p2-c08-s2 / p2-c06-s2', None),
 ('Spyridon Marinatos', '', 'Began digging at Akrotiri on Thera in 1967', 2, 'p1-c02-s3', None),
 ('Michael Ventris', 'died 1956', 'Showed in 1952 that Linear B is Greek', 3, 'p1-c03-s3 / p0-c02-s1', None),
]))
