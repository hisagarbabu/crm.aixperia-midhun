/** Like Partial, but also accepts undefined, as optional fields of request schemas do. */
export type Optional<T> = { [Key in keyof T]?: T[Key] | undefined };

/** Drops undefined fields, so Mongoose fills in its defaults. */
export const withoutUndefined = <T extends object>(
  input: T,
): { [Key in keyof T]: Exclude<T[Key], undefined> } =>
  Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined)) as {
    [Key in keyof T]: Exclude<T[Key], undefined>;
  };
