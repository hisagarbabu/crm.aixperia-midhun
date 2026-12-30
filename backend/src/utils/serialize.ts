import { Types } from 'mongoose';

/** How a stored value looks in an API response: ids are text and empty values are ''. */
export type Serialized<T> = T extends Types.ObjectId
  ? string
  : T extends Date
    ? string
    : T extends null
      ? ''
      : T extends readonly (infer Item)[]
        ? Serialized<Item>[]
        : T extends object
          ? { [Key in keyof T]: Serialized<T[Key]> }
          : T;

const convert = (value: unknown): unknown => {
  if (value === null || value === undefined) return '';
  if (value instanceof Types.ObjectId) return value.toHexString();
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(convert);
  if (typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, convert(inner)]));
  }
  return value;
};

/** Takes a plain object (from .lean() or .toObject()), not a Mongoose document. */
export const serialize = <T extends object>(plain: T & { _id: Types.ObjectId }): Serialized<T> & { id: string } => {
  const { _id, __v, updatedAt, ...fields } = plain as T & {
    _id: Types.ObjectId;
    __v?: number;
    updatedAt?: Date;
  };
  return { ...(convert(fields) as object), id: _id.toHexString() } as Serialized<T> & { id: string };
};
