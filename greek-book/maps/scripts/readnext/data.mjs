// Content for spreads/p9-c05-s1-what-to-read-next.html
// Every item is checked against research/45-greece-is-everywhere.md, Verification log
// ("BACK MATTER — What to read next", section 12 verifier notes, "Safe for the shelf").
// x(n) = chapter pointer; pro() = pointer to the Prologue (not a numbered chapter).
// Edit text here, then: node /tmp/claude-0/s/569447175945/scratchpad/readnext/gen.mjs

export const x = (n) => `<span class="xref p9c05s1-x${part(n)}" data-chapter="${n}">Chapter ${n}</span>`;
export const pro = () => `<span class="p9c05s1-pro">Prologue</span>`;
function part(n) { return n <= 5 ? 1 : n <= 12 ? 2 : n <= 19 ? 3 : n <= 24 ? 4 : n <= 32 ? 5 : n <= 36 ? 6 : n <= 41 ? 7 : 8; }

export const homer = [
  { yr: '2017', t: '<i>The Odyssey</i>', by: 'translated by Emily Wilson · W. W. Norton, 2017',
    why: `Its publisher calls it the first complete English <i>Odyssey</i> published by a woman; it has as many lines as Homer’s Greek, in iambic pentameter. ${x(8)}` },
  { yr: '2023', t: '<i>The Iliad</i>', by: 'translated by Emily Wilson · W. W. Norton, 2023',
    why: `The same translator’s war poem, and the last name on the list of <i>Iliad</i> translations in ${x(7)}` },
  { yr: '1879', t: '<i>The Odyssey</i>', by: 'translated by S. H. Butcher and A. Lang · Macmillan, 1879',
    why: `The prose <i>Odyssey</i> quoted in the ${pro()}; its first book already has the “wine-dark sea”. Free at Project Gutenberg (no. 1728).` },
  { yr: '1919', t: '<i>The Odyssey</i>', by: 'translated by A. T. Murray · Loeb, 1919',
    why: `The other old <i>Odyssey</i> this book quotes, free in the Perseus Digital Library, which has Homer’s Greek too.` },
  { yr: '2026', t: '<i>Crossing the Wine-dark Sea: Journeys Through Ancient Literature</i>', by: 'Emily Wilson · Liveright, 2026',
    why: `The same translator on ancient literature, under Homer’s phrase. What color “wine-dark” was, nobody knows. ${x(8)}` },
];

export const words = {
  intro: 'Every ancient writer this book quotes is in an old translation, free online, for example at Perseus, LacusCurtius or Project Gutenberg.',
  items: [
    { yr: '1920<small>–25</small>', t: 'Herodotus', by: 'tr. A. D. Godley · Loeb, 1920–24',
      why: `A careful inquirer or a teller of tall tales? Read him and decide: Chapters 20 to 23 quote him on the Persian Wars. ${x(24)}` },
    { yr: '1892', t: 'Plato', by: 'tr. B. Jowett, 1892',
      why: `Socrates and his questions, in the translation behind ${x(34)}` },
    { yr: 'Loeb', t: 'Plutarch', by: 'tr. B. Perrin · Loeb',
      why: `Our guide to Pericles, Alexander and many more, quoted from Chapter 7 to Chapter 42; free at LacusCurtius. ${x(43)}` },
  ],
  also: `Also quoted, also free: Hippocrates (tr. F. Adams, 1849) ${x(32)}, Vitruvius (tr. M. H. Morgan, 1914) ${x(40)} and Diogenes Laertius (tr. R. D. Hicks, 1925) ${x(34)}`,
};

export const myths = [
  { yr: '2017', t: '<i>Mythos</i>', by: 'Stephen Fry, 2017; then <i>Heroes</i> 2018, <i>Troy</i> 2020, <i>Odyssey</i> 2024',
    why: `Retellings in four books, ending at Troy and on Odysseus’ voyage: the long versions of stories this book tells short. ${x(9)}` },
  { yr: '2005', t: '<i>The Lightning Thief</i>', by: 'Rick Riordan, 2005',
    why: `The Olympians alive in the modern United States. Written for younger readers, and the first book of a series. ${x(9)}` },
  { yr: '1962', t: '<i>D’Aulaires’ Book of Greek Myths</i>', by: 'Ingri and Edgar Parin d’Aulaire, 1962',
    why: `Written for younger readers: set it beside this book’s Who’s Who of the gods.` },
];

export const older = [
  { yr: '2011', t: '<i>The Song of Achilles</i>', by: 'Madeline Miller', why: `Achilles and Patroclus. ${x(7)}` },
  { yr: '2018', t: '<i>The Silence of the Girls</i>', by: 'Pat Barker', why: `The <i>Iliad</i>’s war, told by Briseis. ${x(7)}` },
  { yr: '2019', t: '<i>A Thousand Ships</i>', by: 'Natalie Haynes', why: `The women of Troy. ${x(7)}` },
  { yr: '2005', t: '<i>The Penelopiad</i>', by: 'Margaret Atwood', why: `Penelope tells her side. ${x(8)}` },
  { yr: '2018', t: '<i>Circe</i>', by: 'Madeline Miller · Little, Brown', why: `Gives the witch her own story. ${x(8)}` },
  { yr: '2021', t: '<i>Ariadne</i>', by: 'Jennifer Saint', why: `The princess of the Minotaur story. ${x(2)}` },
];

export const history = [
  { yr: '2016', t: '<i>Democracy: A Life</i>', by: 'Paul Cartledge · Oxford University Press, 2016',
    why: `The life of the idea from Athens on; to the Greeks, he says, our elected systems would look like oligarchy. ${x(26)}` },
  { yr: '2010', t: '<i>Greek: A History of the Language and its Speakers</i>', by: 'Geoffrey Horrocks · Wiley-Blackwell, 2nd edition 2010',
    why: `Greek over more than 3,000 years of writing, from Linear B to today: the long view behind ${x(6)}` },
  { yr: '2004', t: '<i>A Brief History of the Olympic Games</i>', by: 'David C. Young · Blackwell, 2004',
    why: `The Games in one short book, for after ${x(17)} and the 1896 revival in ${x(45)}` },
];

export const epic = {
  head: '<i>EPIC: The Musical</i>',
  by: 'Jorge Rivera-Herrans · nine sagas, 40 songs, Christmas 2022 to Christmas 2024',
  text: `Go back and listen again, now that you know the story. The ${pro()} matched each saga to its source; ${x(8)} set out what the musical keeps, changes and invents. Then read the part of the <i>Odyssey</i> behind each saga:`,
  sagas: [
    ['Troy', 'Books 4, 8, 11', [4, 8]], ['Cyclops', 'Book 9', [8, 10]], ['Ocean', '10.1–132', [1, 8, 23]],
    ['Circe', '10.133–574', [8]], ['Underworld', 'Book 11', [8, 11]], ['Thunder', 'Book 12', [8, 9, 10]],
    ['Wisdom', 'Books 1–5, 7', [8, 9, 12]], ['Vengeance', '5; 12.426–450', [1, 8, 23]], ['Ithaca', 'Books 13–24', [3, 8, 30]],
  ],
};

export const watch = [
  { yr: '2019', t: '<i>Hadestown</i>', by: 'Anaïs Mitchell; directed by Rachel Chavkin · Broadway, 2019',
    why: `A musical of Orpheus and Eurydice, the myth of Peri’s <i>Euridice</i> (1600), the earliest opera whose music survives. ${x(11)}` },
  { yr: '2025', t: '<i>Hades</i> and <i>Hades II</i>', by: 'Supergiant Games · <i>Hades II</i> 2025',
    why: `Games rated T by the ESRB and PEGI 12. The god and his kingdom are in ${x(11)}` },
  { yr: '2019', t: '<i>Discovery Tour: Ancient Greece</i>', by: 'Ubisoft, 2019',
    why: `A combat-free “open-world museum” of 30 tours, launched as a free update to <i>Assassin’s Creed Odyssey</i>. The main game is rated M.` },
];
export const watchNote = 'Not on this list: Christopher Nolan’s film <i>The Odyssey</i> (2026), which is rated R.';

export const web = [
  { t: 'Perseus Digital Library', why: 'Greek and Latin texts with translations, from Tufts University, in its Scaife Viewer.' },
  { t: 'Project Gutenberg', why: 'Butcher and Lang’s <i>Odyssey</i> (no. 1728) and other old translations.' },
  { t: 'LacusCurtius', why: 'Greek and Roman authors in old translations, Perrin’s Plutarch among them.' },
  { t: 'The Met and Cleveland Open Access · Getty Open Content', why: `Museum photographs free to reuse, many of them in this book.` },
  { t: 'Google Arts &amp; Culture: Acropolis Museum', why: `Hundreds of objects and virtual tours. ${x(27)}` },
  { t: 'Beazley Archive', why: `The University of Oxford’s database of Greek painted pottery. ${x(31)}` },
  { t: 'Pleiades', why: 'A gazetteer of ancient places, with their maps.' },
];

export const look = `Where to stand: the sites and museums keyed to this book’s chapters are on the map in ${x(45)}`;
export const epidauros = `<b>Epidauros.</b> Greek plays have been staged here again since 1938. ${x(28)}`;
export const venetus = `<b>Venetus A</b>, the key Iliad manuscript, copied in the late 10th century. ${x(7)}`;

export const standfirst = 'A shelf, not a bibliography: things to read, watch and listen to next, each with one line on why and the chapter it grows out of. The full list of sources follows.';
export const closing = 'Homer’s listeners knew the story before the singer began. Now you know it too: pick anything on these two pages and hear it told again.';
