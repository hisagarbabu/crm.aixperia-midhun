import { Schema, model, type Types } from 'mongoose';
import { BILLING_PERIODS, CUSTOMER_STATUSES, LOG_KINDS } from '../config/domain.js';

export interface ContactLogEntry {
  at: Date;
  by: string;
  kind: (typeof LOG_KINDS)[number];
  text: string;
}

/** A subscription that was replaced by a renewal. */
export interface PastSubscription {
  startDate: string;
  expiryDate: string;
  plan: string;
  value: number | null;
  renewedAt: Date;
}

export interface Customer {
  name: string;
  contact: string;
  phone: string;
  email: string;
  place: string;
  status: (typeof CUSTOMER_STATUSES)[number];
  owner: Types.ObjectId | null;
  source: string;
  plan: string;
  users: number | null;
  value: number | null;
  period: (typeof BILLING_PERIODS)[number];
  startDate: string;
  expiryDate: string;
  followUp: string;
  note: string;
  log: ContactLogEntry[];
  renewals: PastSubscription[];
  sample: boolean;
}

const logSchema = new Schema<ContactLogEntry>(
  {
    at: { type: Date, required: true },
    by: { type: String, default: '' },
    kind: { type: String, enum: LOG_KINDS, required: true },
    text: { type: String, required: true },
  },
  { _id: false },
);

const pastSubscriptionSchema = new Schema<PastSubscription>(
  {
    startDate: { type: String, required: true },
    expiryDate: { type: String, required: true },
    plan: { type: String, default: '' },
    value: { type: Number, default: null },
    renewedAt: { type: Date, required: true },
  },
  { _id: false },
);

const customerSchema = new Schema<Customer>(
  {
    name: { type: String, required: true, trim: true },
    contact: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    place: { type: String, default: '' },
    status: { type: String, enum: CUSTOMER_STATUSES, default: 'Prospect' },
    owner: { type: Schema.Types.ObjectId, ref: 'Person', default: null },
    source: { type: String, default: '' },
    plan: { type: String, default: '' },
    users: { type: Number, default: null },
    value: { type: Number, default: null },
    period: { type: String, enum: BILLING_PERIODS, default: 'Yearly' },
    startDate: { type: String, default: '' },
    expiryDate: { type: String, default: '' },
    followUp: { type: String, default: '' },
    note: { type: String, default: '' },
    log: { type: [logSchema], default: [] },
    renewals: { type: [pastSubscriptionSchema], default: [] },
    sample: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Names are unique whatever their capitals.
customerSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

export const CustomerModel = model<Customer>('Customer', customerSchema);
