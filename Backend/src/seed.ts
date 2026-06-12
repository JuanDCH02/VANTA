import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './models/user.models.js';
import Category from './models/category.models.js';
import Product, { type IProduct } from './models/product.models.js';

// Campos que aportamos al crear un producto en el seed; el resto (slug,
// métricas, isActive, timestamps) lo generan los defaults y los hooks.
type ProductSeed = Pick<
  IProduct,
  | 'name'
  | 'brand'
  | 'model'
  | 'description'
  | 'category'
  | 'type'
  | 'price'
  | 'discount'
  | 'colors'
  | 'images'
  | 'variants'
  | 'featured'
>;

dotenv.config();

// Seed de datos de prueba para VANTA.
// ⚠️  Borra TODAS las categorías y productos y recrea los usuarios admin/cliente.
// Pensado para una base de desarrollo.
const run = async () => {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error('MONGO_URI no está definida');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log('Conectado a MongoDB, sembrando datos...\n');

  // --- Limpieza ---
  await Promise.all([
    Category.deleteMany({}),
    Product.deleteMany({}),
    User.deleteMany({ email: { $in: ['admin@vanta.com', 'cliente@vanta.com'] } }),
  ]);

  // --- Usuarios ---
  // El hook pre('save') del modelo hashea las contraseñas.
  await User.create([
    { name: 'Admin VANTA', email: 'admin@vanta.com', password: 'Admin123!', role: 'admin' },
    { name: 'Cliente Demo', email: 'cliente@vanta.com', password: 'Cliente123!', role: 'customer' },
  ]);
  console.log('✔ Usuarios: admin@vanta.com / Admin123!  ·  cliente@vanta.com / Cliente123!');

  // --- Categorías raíz ---
  const [ropa, calzado, accesorios] = await Category.create([
    { name: 'Ropa', description: 'Indumentaria en general' },
    { name: 'Calzado', description: 'Zapatillas, botas y más' },
    { name: 'Accesorios', description: 'Complementos' },
  ]);

  // --- Subcategorías (un nivel de anidación) ---
  const [remeras, buzos, pantalones] = await Category.create([
    { name: 'Remeras', parent: ropa._id },
    { name: 'Buzos', parent: ropa._id },
    { name: 'Pantalones', parent: ropa._id },
  ]);
  const [zapatillas, botas] = await Category.create([
    { name: 'Zapatillas', parent: calzado._id },
    { name: 'Botas', parent: calzado._id },
  ]);
  console.log('✔ Categorías: 3 raíz + 5 subcategorías');

  // Talles estándar reutilizables
  const ropaSizes = (stock: Record<string, number>) =>
    ['S', 'M', 'L', 'XL', 'XXL'].map((size) => ({ size, stock: stock[size] ?? 0 }));

  // --- Productos: variedad de precios, descuentos, talles y categorías ---
  const products: ProductSeed[] = [
    // Ropa > Remeras — sin descuento, precio bajo, un talle agotado (XXL)
    {
      name: 'Remera Oversize Negra',
      brand: 'Basics',
      model: 'Oversize 2024',
      description: 'Remera de algodón peinado, corte oversize.',
      category: remeras._id,
      type: 'clothing',
      price: 18999,
      discount: 0,
      colors: ['negro', 'blanco'],
      images: ['https://picsum.photos/seed/remera1/600'],
      variants: ropaSizes({ S: 12, M: 20, L: 15, XL: 6, XXL: 0 }),
      featured: false,
    },
    // Ropa > Buzos — descuento medio, precio medio, destacado
    {
      name: 'Buzo Hoodie Premium',
      brand: 'Urban',
      model: 'Hoodie Pro',
      description: 'Buzo con capucha, frisa pesada.',
      category: buzos._id,
      type: 'clothing',
      price: 45000,
      discount: 25,
      colors: ['gris', 'verde militar'],
      images: ['https://picsum.photos/seed/buzo1/600'],
      variants: ropaSizes({ S: 5, M: 10, L: 8, XL: 4, XXL: 2 }),
      featured: true,
    },
    // Ropa > Pantalones — descuento chico
    {
      name: 'Jogger Cargo',
      brand: 'Urban',
      description: 'Pantalón jogger con bolsillos cargo.',
      category: pantalones._id,
      type: 'clothing',
      price: 38500,
      discount: 10,
      colors: ['beige', 'negro'],
      images: ['https://picsum.photos/seed/jogger1/600'],
      variants: ropaSizes({ S: 7, M: 9, L: 9, XL: 5, XXL: 3 }),
      featured: false,
    },
    // Ropa — descuento alto, precio alto
    {
      name: 'Campera Puffer',
      brand: 'NorthLine',
      model: 'Puffer 700',
      description: 'Campera inflable térmica, ideal invierno.',
      category: ropa._id,
      type: 'clothing',
      price: 120000,
      discount: 40,
      colors: ['negro'],
      images: ['https://picsum.photos/seed/campera1/600'],
      variants: ropaSizes({ S: 2, M: 4, L: 4, XL: 3, XXL: 1 }),
      featured: true,
    },
    // Calzado > Zapatillas — talles numéricos, descuento medio, destacado
    {
      name: 'Zapatilla Running Aero',
      brand: 'Velox',
      model: 'Aero 3',
      description: 'Zapatilla liviana para running.',
      category: zapatillas._id,
      type: 'footwear',
      price: 89999,
      discount: 15,
      colors: ['azul', 'naranja'],
      images: ['https://picsum.photos/seed/zapa1/600'],
      variants: [
        { size: '38', stock: 4 },
        { size: '39', stock: 6 },
        { size: '40', stock: 8 },
        { size: '41', stock: 8 },
        { size: '42', stock: 5 },
        { size: '43', stock: 3 },
        { size: '44', stock: 0 },
        { size: '45', stock: 0 },
      ],
      featured: true,
    },
    // Calzado > Botas — sin descuento, precio alto
    {
      name: 'Bota Urbana Cuero',
      brand: 'Andes',
      description: 'Bota de cuero con suela de goma.',
      category: botas._id,
      type: 'footwear',
      price: 99000,
      discount: 0,
      colors: ['marrón', 'negro'],
      images: ['https://picsum.photos/seed/bota1/600'],
      variants: [
        { size: '39', stock: 3 },
        { size: '40', stock: 5 },
        { size: '41', stock: 5 },
        { size: '42', stock: 4 },
        { size: '43', stock: 0 },
      ],
      featured: false,
    },
    // Accesorios — talle único, precio bajo, sin descuento
    {
      name: 'Gorra Trucker',
      brand: 'Basics',
      description: 'Gorra clásica con malla trasera.',
      category: accesorios._id,
      type: 'accessory',
      price: 12500,
      discount: 0,
      colors: ['negro', 'blanco', 'rojo'],
      images: ['https://picsum.photos/seed/gorra1/600'],
      variants: [{ size: 'unique', stock: 30 }],
      featured: false,
    },
    // Accesorios — talle único, descuento alto, destacado
    {
      name: 'Mochila Daypack 20L',
      brand: 'NorthLine',
      model: 'Daypack',
      description: 'Mochila urbana resistente al agua.',
      category: accesorios._id,
      type: 'accessory',
      price: 56000,
      discount: 30,
      colors: ['gris', 'negro'],
      images: ['https://picsum.photos/seed/mochila1/600'],
      variants: [{ size: 'unique', stock: 15 }],
      featured: true,
    },
  ];

  // Uso un loop con create() (en vez de insertMany) para que corran los hooks
  // pre('validate') que generan el slug de cada producto.
  for (const p of products) {
    await Product.create(p);
  }
  console.log(`✔ Productos: ${products.length} (descuentos 0–40%, talles S–XXL / 38–45 / unique, con/sin stock)\n`);

  await mongoose.disconnect();
  console.log('Seed completado.');
};

run().catch(async (err) => {
  console.error('Error en el seed:', err);
  await mongoose.disconnect();
  process.exit(1);
});
