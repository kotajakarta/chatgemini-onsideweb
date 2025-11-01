
export type Role = 'user' | 'model';

export interface Message {
  id: string;
  role: Role;
  text: string;
}

export interface CustomPrompt {
  id: string;
  name: string;
  text: string;
}
