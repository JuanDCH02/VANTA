import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import User, { type IAddress } from '../models/user.models.js';
import { handleError } from '../helpers/http.js';

const ADDRESS_FIELDS = [
  'alias',
  'street',
  'city',
  'province',
  'zipCode',
  'phone',
  'isDefault',
] as const;

const pickAddress = (body: Record<string, unknown>) => {
  const data: Record<string, unknown> = {};
  for (const field of ADDRESS_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
};

// GET /users/me/addresses
export const listAddresses = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user!.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    return res.json(user.addresses);
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /users/me/addresses
// La primera dirección queda como predeterminada automáticamente. Si llega
// isDefault:true, se desmarcan las demás (sólo puede haber una default).
export const addAddress = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user!.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    const data = pickAddress(req.body) as Partial<IAddress>;
    if (user.addresses.length === 0) data.isDefault = true;
    if (data.isDefault) user.addresses.forEach((a) => (a.isDefault = false));

    user.addresses.push(data as IAddress);
    await user.save();

    return res.status(201).json(user.addresses);
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /users/me/addresses/:addressId
export const updateAddress = async (req: Request, res: Response) => {
  try {
    const { addressId } = req.params;
    if (!mongoose.isValidObjectId(addressId)) {
      return res.status(404).json({ message: 'Dirección no encontrada' });
    }

    const user = await User.findById(req.user!.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    const address = user.addresses.id(String(addressId));
    if (!address) return res.status(404).json({ message: 'Dirección no encontrada' });

    const data = pickAddress(req.body);
    if (data.isDefault === true) user.addresses.forEach((a) => (a.isDefault = false));
    address.set(data);

    await user.save();
    return res.json(user.addresses);
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE /users/me/addresses/:addressId
// Si se borra la predeterminada y quedan otras, la primera pasa a ser default.
export const removeAddress = async (req: Request, res: Response) => {
  try {
    const { addressId } = req.params;
    if (!mongoose.isValidObjectId(addressId)) {
      return res.status(404).json({ message: 'Dirección no encontrada' });
    }

    const user = await User.findById(req.user!.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    const address = user.addresses.id(String(addressId));
    if (!address) return res.status(404).json({ message: 'Dirección no encontrada' });

    const wasDefault = address.isDefault;
    user.addresses.pull(String(addressId));
    if (wasDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }

    await user.save();
    return res.json(user.addresses);
  } catch (error) {
    return handleError(res, error);
  }
};
