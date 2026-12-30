import { Schema, model } from 'mongoose';

/** Gives out numbers that are never used twice. */
export interface Counter {
  name: string;
  value: number;
}

const counterSchema = new Schema<Counter>({
  name: { type: String, required: true, unique: true },
  value: { type: Number, default: 0 },
});

export const CounterModel = model<Counter>('Counter', counterSchema);
