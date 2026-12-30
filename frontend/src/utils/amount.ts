import type { Amount } from '../features/workspace/types'

/** Reads a number input: '' when empty, and never below zero. */
export const parseAmount = (text: string): Amount => (text === '' ? '' : Math.max(0, Number(text)))
