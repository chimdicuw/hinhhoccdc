
export interface Point {
  x: number;
  y: number;
}

export interface GeometryState {
  radius: number;
  angleM: number; // Góc của điểm M (độ)
  angleSecant: number; // Góc hướng của cát tuyến KCD (độ)
  step: 'a' | 'b' | 'c';
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}
