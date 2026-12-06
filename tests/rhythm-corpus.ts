// Rhythms of public-domain melodies, encoded by hand from their usual printed form (one common
// version each; small variants do not matter here). Used to check the metrical rhythm model's
// priors (DECISIONS.md D19) and to test it on real tune rhythms. Lengths in sixteenth notes;
// a negative number is a rest. `pickup` is the length of the anacrusis in sixteenths.
import type { Meter } from '../src/music/score';

export interface CorpusTune {
  name: string;
  meter: Meter;
  pickup: number;
  rhythm: number[];
}

const Q4 = { num: 4, den: 4 };
const Q3 = { num: 3, den: 4 };
const Q2 = { num: 2, den: 4 };
const E6 = { num: 6, den: 8 };
const E3 = { num: 3, den: 8 };

export const CORPUS: CorpusTune[] = [
  { name: 'Ode to Joy', meter: Q4, pickup: 0, rhythm: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 6, 2, 8, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 6, 2, 8] },
  {
    name: 'Twinkle Twinkle Little Star',
    meter: Q4,
    pickup: 0,
    rhythm: Array.from({ length: 6 }, () => [4, 4, 4, 4, 4, 4, 8]).flat(),
  },
  {
    name: 'Frère Jacques',
    meter: Q4,
    pickup: 0,
    rhythm: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 8, 4, 4, 8, 2, 2, 2, 2, 4, 4, 2, 2, 2, 2, 4, 4, 4, 4, 8, 4, 4, 8],
  },
  {
    name: 'Happy Birthday',
    meter: Q3,
    pickup: 4,
    rhythm: [3, 1, 4, 4, 4, 8, 3, 1, 4, 4, 4, 8, 3, 1, 4, 4, 4, 4, 4, 3, 1, 4, 4, 4, 8],
  },
  {
    name: 'Jingle Bells (chorus)',
    meter: Q4,
    pickup: 0,
    rhythm: [
      4, 4, 8, 4, 4, 8, 4, 4, 6, 2, 16, 4, 4, 6, 2, 4, 4, 4, 2, 2, 4, 4, 4, 4, 8, 8,
      4, 4, 8, 4, 4, 8, 4, 4, 6, 2, 16, 4, 4, 6, 2, 4, 4, 4, 2, 2, 4, 4, 4, 4, 16,
    ],
  },
  {
    name: 'Amazing Grace',
    meter: Q3,
    pickup: 4,
    rhythm: [4, 8, 2, 2, 8, 4, 8, 4, 8, 4, 8, 2, 2, 8, 4, 12, 8, 4, 8, 2, 2, 8, 4, 8, 4, 8, 4, 8, 2, 2, 8, 4, 12, 8],
  },
  {
    name: 'Für Elise (opening)',
    meter: E3,
    pickup: 2,
    rhythm: [1, 1, 1, 1, 1, 1, 1, 1, 2, -1, 1, 1, 1, 2, -1, 1, 1, 1, 2, -1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, -1, 1, 1, 1, 2, -1, 1, 1, 1, 4],
  },
  {
    name: 'Yankee Doodle',
    meter: Q2,
    pickup: 0,
    rhythm: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 4, 4, 4, 4],
  },
  {
    name: 'Auld Lang Syne',
    meter: Q4,
    pickup: 4,
    rhythm: [4, 6, 2, 4, 4, 6, 2, 4, 4, 6, 2, 4, 4, 12, 4, 6, 2, 4, 4, 6, 2, 4, 4, 6, 2, 4, 4, 12],
  },
  {
    name: 'Mary Had a Little Lamb',
    meter: Q4,
    pickup: 0,
    rhythm: [6, 2, 4, 4, 4, 4, 8, 4, 4, 8, 4, 4, 8, 6, 2, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 16],
  },
  {
    name: 'London Bridge',
    meter: Q4,
    pickup: 0,
    rhythm: [6, 2, 4, 4, 4, 4, 8, 4, 4, 8, 4, 4, 8, 6, 2, 4, 4, 4, 4, 8, 8, 4, 4, 12, -4],
  },
  {
    name: 'Oh! Susanna',
    meter: Q4,
    pickup: 4,
    rhythm: [2, 2, 4, 4, 4, 4, 6, 2, 4, 2, 2, 4, 4, 4, 4, 12, 2, 2, 4, 4, 4, 4, 6, 2, 4, 4, 4, 4, 4, 4, 12],
  },
  {
    name: 'Row, Row, Row Your Boat',
    meter: E6,
    pickup: 0,
    rhythm: [6, 6, 4, 2, 6, 4, 2, 4, 2, 12, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 2, 4, 2, 12],
  },
  {
    name: 'Silent Night',
    meter: E6,
    pickup: 0,
    rhythm: [3, 1, 2, 6, 3, 1, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2, 3, 1, 2, 3, 1, 2, 6, 4, 2, 3, 1, 2, 3, 1, 2, 6, 4, 2, 3, 1, 2, 12],
  },
  {
    name: 'Pop Goes the Weasel',
    meter: E6,
    pickup: 0,
    rhythm: [4, 2, 4, 2, 2, 2, 2, 6, 4, 2, 4, 2, 6, 6, 4, 2, 4, 2, 2, 2, 2, 6, 6, 4, 2, 6, 6],
  },
  {
    name: 'Greensleeves',
    meter: E6,
    pickup: 2,
    rhythm: [2, 4, 2, 3, 1, 2, 4, 2, 3, 1, 2, 4, 2, 3, 1, 2, 4, 2, 4, 2, 4, 2, 3, 1, 2, 4, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 6, 4],
  },
  {
    name: 'When the Saints Go Marching In',
    meter: Q4,
    pickup: 12,
    rhythm: [4, 4, 4, 16, -4, 4, 4, 4, 16, -4, 4, 4, 4, 4, 4, 4, 4, 16, -4, 4, 4, 4, 12, 4, 4, 8, 4, 12, -4],
  },
  {
    name: 'Old MacDonald',
    meter: Q4,
    pickup: 0,
    rhythm: [4, 4, 4, 4, 4, 4, 8, 4, 4, 4, 4, 12, -4, 4, 4, 4, 4, 4, 4, 8, 4, 4, 4, 4, 16],
  },
];
