import { Schema, model, type Types } from 'mongoose';

export const ORDER_STATUSES = [
  'pending',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ['card', 'mercadopago', 'transfer', 'cash'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

// Snapshot del producto al momento de la compra: si después cambia el
// precio o el nombre, la orden histórica no se altera.
export interface IOrderItem {
  product: Types.ObjectId;
  name: string;
  brand: string;
  image?: string;
  size: string;
  quantity: number;
  unitPrice: number;
}

export interface IShippingAddress {
  street: string;
  city: string;
  province: string;
  zipCode: string;
  phone: string;
}

export interface IStatusChange {
  status: OrderStatus;
  changedAt: Date;
}

export interface IOrder {
  orderNumber: string;
  user: Types.ObjectId;
  items: IOrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  shippingAddress: IShippingAddress;
  status: OrderStatus;
  statusHistory: IStatusChange[];
  paymentMethod: PaymentMethod;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    brand: { type: String, required: true },
    image: { type: String },
    size: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    // precio pagado por unidad, con descuento ya aplicado
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const shippingAddressSchema = new Schema<IShippingAddress>(
  {
    street: { type: String, required: true },
    city: { type: String, required: true },
    province: { type: String, required: true },
    zipCode: { type: String, required: true },
    phone: { type: String, required: true },
  },
  { _id: false },
);

const statusChangeSchema = new Schema<IStatusChange>(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, unique: true },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items: IOrderItem[]) => items.length > 0,
        message: 'La orden debe tener al menos un item',
      },
    },
    subtotal: { type: Number, required: true, min: 0 },
    shippingCost: { type: Number, required: true, min: 0, default: 0 },
    total: { type: Number, required: true, min: 0 },
    shippingAddress: { type: shippingAddressSchema, required: true },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'pending',
      index: true,
    },
    // historial de estados: permite medir tiempos de cada etapa en el dashboard
    statusHistory: { type: [statusChangeSchema], default: [] },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    paidAt: { type: Date },
  },
  { timestamps: true },
);

// Genera "VNT-2026-00001" y registra el estado inicial en el historial
orderSchema.pre('validate', async function () {
  if (this.isNew && !this.orderNumber) {
    const year = new Date().getFullYear();
    const count = await model<IOrder>('Order').countDocuments({
      orderNumber: new RegExp(`^VNT-${year}-`),
    });
    this.orderNumber = `VNT-${year}-${String(count + 1).padStart(5, '0')}`;
  }
});

orderSchema.pre('save', function () {
  if (this.isNew && this.statusHistory.length === 0) {
    this.statusHistory.push({ status: this.status, changedAt: new Date() });
  }
});

const Order = model<IOrder>('Order', orderSchema);

export default Order;
