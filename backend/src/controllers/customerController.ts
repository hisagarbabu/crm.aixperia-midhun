import type { Request, Response } from 'express';
import { z } from 'zod';
import { BILLING_PERIODS, CONTACT_KINDS, CUSTOMER_STATUSES } from '../config/domain.js';
import { viewerOf } from '../middleware/viewer.js';
import * as customerService from '../services/customerService.js';
import {
  NOTHING_TO_SAVE,
  day,
  hasChanges,
  optionalAmount,
  optionalDay,
  optionalObjectId,
  requiredText,
  text,
} from '../utils/fields.js';
import { idParam, sendChanges } from '../utils/requestHelpers.js';

const customerFields = z
  .object({
    name: requiredText(80),
    contact: text(80),
    phone: text(40),
    email: text(200),
    place: text(80),
    status: z.enum(CUSTOMER_STATUSES),
    owner: optionalObjectId,
    source: text(80),
    plan: text(80),
    users: optionalAmount,
    value: optionalAmount,
    period: z.enum(BILLING_PERIODS),
    startDate: optionalDay,
    expiryDate: optionalDay,
    followUp: optionalDay,
    note: text(2000),
  })
  .partial();

export const createCustomerSchema = customerFields.required({ name: true });
export const updateCustomerSchema = customerFields.refine(hasChanges, NOTHING_TO_SAVE);
export const contactNoteSchema = z.object({
  kind: z.enum(CONTACT_KINDS),
  text: requiredText(1000),
  followUp: optionalDay.optional(),
});
export const renewalSchema = z.object({
  startDate: day,
  expiryDate: day,
  period: z.enum(BILLING_PERIODS).optional(),
  plan: text(80).optional(),
  value: optionalAmount.optional(),
});

export const create = async (
  req: Request<unknown, unknown, z.infer<typeof createCustomerSchema>>,
  res: Response,
) => {
  sendChanges(req, res, await customerService.createCustomer(req.body), 201);
};

export const update = async (
  req: Request<{ id: string }, unknown, z.infer<typeof updateCustomerSchema>>,
  res: Response,
) => {
  sendChanges(req, res, await customerService.updateCustomer(idParam(req), req.body));
};

export const addNote = async (
  req: Request<{ id: string }, unknown, z.infer<typeof contactNoteSchema>>,
  res: Response,
) => {
  sendChanges(req, res, await customerService.addContactNote(viewerOf(req), idParam(req), req.body), 201);
};

export const renew = async (
  req: Request<{ id: string }, unknown, z.infer<typeof renewalSchema>>,
  res: Response,
) => {
  sendChanges(req, res, await customerService.renewCustomer(viewerOf(req), idParam(req), req.body), 201);
};

export const remove = async (req: Request, res: Response) => {
  sendChanges(req, res, await customerService.deleteCustomer(idParam(req)));
};
