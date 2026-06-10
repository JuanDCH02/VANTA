import { Schema, model, type Model, type Types } from 'mongoose';
import bcrypt from 'bcryptjs';

export const USER_ROLES = ['customer', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface IAddress {
  alias: string;
  street: string;
  city: string;
  province: string;
  zipCode: string;
  phone: string;
  isDefault: boolean;
}

export interface ICartItem {
  product: Types.ObjectId;
  size: string;
  quantity: number;
  addedAt: Date;
}

export interface IUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatar?: string;
  // DocumentArray: en runtime exponen .id()/.pull() sobre los subdocumentos
  addresses: Types.DocumentArray<IAddress>;
  favorites: Types.ObjectId[];
  cart: Types.DocumentArray<ICartItem>;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Métodos de instancia del documento
export interface IUserMethods {
  comparePassword(candidate: string): Promise<boolean>;
}

type UserModel = Model<IUser, object, IUserMethods>;

const addressSchema = new Schema<IAddress>(
  {
    alias: { type: String, trim: true, default: 'casa' },
    street: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    province: { type: String, required: true, trim: true },
    zipCode: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    isDefault: { type: Boolean, default: false },
  },
);

const cartItemSchema = new Schema<ICartItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    size: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    // addedAt permite medir carritos abandonados en el dashboard
    addedAt: { type: Date, default: Date.now },
  },
);

const userSchema = new Schema<IUser, UserModel, IUserMethods>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // hash bcrypt; select:false evita exponerlo en queries comunes
    password: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, default: 'customer' },
    avatar: { type: String },
    addresses: { type: [addressSchema], default: [] },
    favorites: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    cart: { type: [cartItemSchema], default: [] },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  {
    timestamps: true,
    // Garantiza que el hash nunca se serialice en respuestas JSON, incluso
    // si la query lo trajo explícitamente con select('+password').
    toJSON: {
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret.password;
        return ret;
      },
    },
  },
);

// Hashea la contraseña sólo cuando cambia (alta o cambio de password)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.method('comparePassword', function (candidate: string) {
  return bcrypt.compare(candidate, this.password);
});

const User = model<IUser, UserModel>('User', userSchema);

export default User;
