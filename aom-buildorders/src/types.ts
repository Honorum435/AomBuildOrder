import localBuildOrders from './data/buildorders.json';

export interface Step {
  villagers: { food: number; wood: number; gold: number; favor: number };
  instruction?: string;
  note?: string;
  extra?: string;
}

export interface Section {
  age: string;
  steps: Step[];
}

export interface ApiBuildOrder {
  title: string;
  god: string;
  civilization: string;
  buildName: string;
  author: string | null;
  sourceUrl: string;
  youtubeUrl: string | null;
  sections: Section[];
}

export interface GodBuild {
  strategy: string;
  ages: Record<string, string[]>;
  notes: string[];
}

export interface GodsMap {
  [civ: string]: string[];
}

export interface CustomBuildOrder {
  id: number;
  god: string;
  civilization: string;
  strategy: string;
  ages: Record<string, string[]>;
  notes: string[];
  createdAt: string;
  strongVs?: string[];
  weakVs?: string[];
}

export const AGES = ['Archaic', 'Classical', 'Heroic', 'Mythic'];

export const localGods = localBuildOrders as Record<string, GodBuild>;
