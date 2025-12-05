export type Candidate = {
  id: number;
  name: string;
  photo: string | number; // url string or require() result
  votes: number;
};

export const INITIAL_CANDIDATES: Candidate[] = [
  {
    id: 1,
    name: "Favian Hanindito",
    photo: require('@/assets/images/otid.jpeg'),
    votes: 0,
  },
  {
    id: 2,
    name: "Fakhri Ali Izadi",
    photo: require('@/assets/images/alikahim.jpeg'),
    votes: 0,
  },
];
