// Input limits. Long enough for any real name, short enough that the letter's layout holds them.
// Typing past a limit just stops.
export const LIMITS = {
  name: 80,
  school: 80,
  address: 160,
  phone: 32,
  schoolYear: 30,
  line: 120,
} as const;
