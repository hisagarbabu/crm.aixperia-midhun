// No letters or digits that look alike, so the password is easy to read out.
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789'

/** A temporary password such as "k7mxq-r2dpa-9fhtw". */
export const createTemporaryPassword = (): string => {
  const numbers = crypto.getRandomValues(new Uint32Array(15))
  const letters = Array.from(numbers, (n) => LETTERS[n % LETTERS.length]).join('')
  return [letters.slice(0, 5), letters.slice(5, 10), letters.slice(10)].join('-')
}
