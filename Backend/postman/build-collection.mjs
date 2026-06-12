// Genera la colección de Postman de VANTA cubriendo todos los endpoints
// en casos buenos y malos. Ejecutar: node postman/build-collection.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const status = (code) => `pm.test("HTTP ${code}", () => pm.response.to.have.status(${code}));`;

// Construye un request. auth: 'admin' | 'customer' | undefined.
function req(name, method, path, { body, auth, tests = [], query } = {}) {
  const header = [];
  if (body !== undefined) header.push({ key: 'Content-Type', value: 'application/json' });
  if (auth) header.push({ key: 'Authorization', value: `Bearer {{${auth}_token}}` });

  const raw = `{{base_url}}${path}${query ? `?${query}` : ''}`;
  const request = { method, header, url: { raw, host: ['{{base_url}}'], path: path.replace(/^\//, '').split('/') } };
  if (query) request.url.query = query.split('&').map((q) => {
    const [key, value] = q.split('=');
    return { key, value };
  });
  if (body !== undefined) request.body = { mode: 'raw', raw: JSON.stringify(body, null, 2) };

  const event = [];
  // tests puede ser un array de líneas o { code, lines }
  const lines = Array.isArray(tests) ? tests : tests.lines ?? [];
  const code = Array.isArray(tests) ? 200 : tests.code ?? 200;
  event.push({
    listen: 'test',
    script: { type: 'text/javascript', exec: [status(code), ...lines] },
  });
  return { name, request, event, response: [] };
}

const folder = (name, items, description) => ({ name, item: items, description });

const collection = {
  info: {
    name: 'VANTA API',
    description:
      'Colección completa de la API de VANTA (e-commerce). Cubre auth, users, categorías y productos en casos buenos y malos.\n\n' +
      'Cómo usar:\n' +
      '1. Corré el seed: `npm run seed` (crea admin@vanta.com / Admin123! y cliente@vanta.com / Cliente123!).\n' +
      '2. Levantá el server: `npm run dev`.\n' +
      '3. Importá esta colección y corré las carpetas en orden con el Collection Runner (Auth → Categorías → Productos → Users). Los tokens e IDs se guardan solos en variables de colección.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  item: [
    folder('Auth', [
      req('Register (200)', 'POST', '/auth/register', {
        body: { name: 'Runner', email: 'runner+{{$timestamp}}@test.com', password: 'secret123' },
        tests: {
          code: 201,
          lines: [
            'const j = pm.response.json();',
            'pm.collectionVariables.set("runner_user_id", j.user._id);',
            'pm.test("devuelve token", () => pm.expect(j.token).to.be.a("string"));',
            'pm.test("no expone password", () => pm.expect(j.user.password).to.be.undefined);',
          ],
        },
      }),
      req('Register email duplicado (409)', 'POST', '/auth/register', {
        body: { name: 'Dup', email: '{{admin_email}}', password: 'secret123' },
        tests: { code: 409 },
      }),
      req('Register sin password (400)', 'POST', '/auth/register', {
        body: { name: 'Sinpass', email: 'sinpass+{{$timestamp}}@test.com' },
        tests: { code: 400 },
      }),
      req('Login admin (200)', 'POST', '/auth/login', {
        body: { email: '{{admin_email}}', password: '{{admin_password}}' },
        tests: {
          code: 200,
          lines: [
            'const j = pm.response.json();',
            'pm.collectionVariables.set("admin_token", j.token);',
            'pm.collectionVariables.set("admin_id", j.user._id);',
          ],
        },
      }),
      req('Login cliente (200)', 'POST', '/auth/login', {
        body: { email: '{{customer_email}}', password: '{{customer_password}}' },
        tests: {
          code: 200,
          lines: [
            'const j = pm.response.json();',
            'pm.collectionVariables.set("customer_token", j.token);',
            'pm.collectionVariables.set("customer_id", j.user._id);',
          ],
        },
      }),
      req('Login password incorrecta (401)', 'POST', '/auth/login', {
        body: { email: '{{admin_email}}', password: 'mal' },
        tests: { code: 401 },
      }),
      req('Me (200)', 'GET', '/auth/me', { auth: 'admin', tests: { code: 200 } }),
      req('Me sin token (401)', 'GET', '/auth/me', { tests: { code: 401 } }),
    ]),

    folder('Categorias', [
      req('Crear raíz - admin (201)', 'POST', '/categories', {
        auth: 'admin',
        body: { name: 'Postman Root {{$timestamp}}', description: 'cat de prueba' },
        tests: {
          code: 201,
          lines: [
            'const j = pm.response.json();',
            'pm.collectionVariables.set("category_id", j._id);',
            'pm.collectionVariables.set("category_name", j.name);',
            'pm.test("slug generado", () => pm.expect(j.slug).to.be.a("string"));',
            'pm.test("es raíz", () => pm.expect(j.parent).to.be.null);',
          ],
        },
      }),
      req('Crear subcategoría - admin (201)', 'POST', '/categories', {
        auth: 'admin',
        body: { name: 'Postman Sub {{$timestamp}}', parent: '{{category_id}}' },
        tests: {
          code: 201,
          lines: ['pm.collectionVariables.set("subcategory_id", pm.response.json()._id);'],
        },
      }),
      req('Crear nieto - viola 1 nivel (400)', 'POST', '/categories', {
        auth: 'admin',
        body: { name: 'Postman GC {{$timestamp}}', parent: '{{subcategory_id}}' },
        tests: { code: 400 },
      }),
      req('Crear nombre duplicado (409)', 'POST', '/categories', {
        auth: 'admin',
        body: { name: '{{category_name}}' },
        tests: { code: 409 },
      }),
      req('Crear sin token (401)', 'POST', '/categories', {
        body: { name: 'NoAuth' },
        tests: { code: 401 },
      }),
      req('Crear como cliente (403)', 'POST', '/categories', {
        auth: 'customer',
        body: { name: 'ClienteCat' },
        tests: { code: 403 },
      }),
      req('Listar (200)', 'GET', '/categories', { tests: { code: 200 } }),
      req('Listar sólo raíces (200)', 'GET', '/categories', {
        query: 'parent=null',
        tests: { code: 200 },
      }),
      req('Árbol (200)', 'GET', '/categories/arbol', { tests: { code: 200 } }),
      req('Detalle por id (200)', 'GET', '/categories/{{category_id}}', {
        tests: {
          code: 200,
          lines: ['pm.test("trae subcategorias", () => pm.expect(pm.response.json().subcategorias).to.be.an("array"));'],
        },
      }),
      req('Detalle inexistente (404)', 'GET', '/categories/no-existe-xyz', { tests: { code: 404 } }),
      req('PATCH descripción - admin (200)', 'PATCH', '/categories/{{category_id}}', {
        auth: 'admin',
        body: { description: 'actualizada' },
        tests: { code: 200 },
      }),
      req('PATCH body vacío (400)', 'PATCH', '/categories/{{category_id}}', {
        auth: 'admin',
        body: {},
        tests: { code: 400 },
      }),
      req('DELETE subcategoría - soft (200)', 'DELETE', '/categories/{{subcategory_id}}', {
        auth: 'admin',
        tests: { code: 200 },
      }),
    ]),

    folder('Productos', [
      req('Crear - admin (201)', 'POST', '/products', {
        auth: 'admin',
        body: {
          name: 'Postman Tee {{$timestamp}}',
          brand: 'PostmanBrand',
          model: 'Runner',
          description: 'Producto creado por el runner',
          category: '{{category_id}}',
          type: 'clothing',
          price: 50000,
          discount: 15,
          colors: ['negro'],
          images: ['https://picsum.photos/seed/pm/600'],
          variants: [
            { size: 'S', stock: 5 },
            { size: 'M', stock: 10 },
            { size: 'L', stock: 0 },
          ],
          featured: false,
        },
        tests: {
          code: 201,
          lines: [
            'const j = pm.response.json();',
            'pm.collectionVariables.set("product_id", j._id);',
            'pm.collectionVariables.set("product_slug", j.slug);',
          ],
        },
      }),
      req('Crear sin token (401)', 'POST', '/products', {
        body: { name: 'X' },
        tests: { code: 401 },
      }),
      req('Crear como cliente (403)', 'POST', '/products', {
        auth: 'customer',
        body: { name: 'X' },
        tests: { code: 403 },
      }),
      req('Crear inválido - faltan requeridos (400)', 'POST', '/products', {
        auth: 'admin',
        body: { description: 'sin name ni price' },
        tests: { code: 400 },
      }),
      req('Listar (200)', 'GET', '/products', {
        tests: {
          code: 200,
          lines: ['pm.test("tiene paginación", () => pm.expect(pm.response.json().pagination).to.exist);'],
        },
      }),
      req('Listar con filtros talle+precio+orden (200)', 'GET', '/products', {
        query: 'talle=M&precioMax=100000&orden=precioAsc&limite=5',
        tests: { code: 200 },
      }),
      req('Detalle por slug (200)', 'GET', '/products/{{product_slug}}', { tests: { code: 200 } }),
      req('Detalle por id (200)', 'GET', '/products/{{product_id}}', { tests: { code: 200 } }),
      req('Detalle inexistente (404)', 'GET', '/products/no-existe-xyz', { tests: { code: 404 } }),
      req('PUT actualización completa - admin (200)', 'PUT', '/products/{{product_id}}', {
        auth: 'admin',
        body: {
          name: 'Postman Tee EDIT',
          brand: 'PostmanBrand',
          category: '{{category_id}}',
          type: 'clothing',
          price: 60000,
          discount: 20,
          variants: [
            { size: 'S', stock: 5 },
            { size: 'M', stock: 10 },
          ],
        },
        tests: { code: 200 },
      }),
      req('PATCH rápido featured - admin (200)', 'PATCH', '/products/{{product_id}}', {
        auth: 'admin',
        body: { featured: true },
        tests: { code: 200 },
      }),
      req('PATCH body vacío (400)', 'PATCH', '/products/{{product_id}}', {
        auth: 'admin',
        body: {},
        tests: { code: 400 },
      }),
    ]),

    folder('Users - perfil propio', [
      req('Mi perfil (200)', 'GET', '/users/me', { auth: 'customer', tests: { code: 200 } }),
      req('Editar perfil (200)', 'PATCH', '/users/me', {
        auth: 'customer',
        body: { name: 'Cliente Editado' },
        tests: { code: 200 },
      }),
      req('Editar perfil vacío (400)', 'PATCH', '/users/me', {
        auth: 'customer',
        body: {},
        tests: { code: 400 },
      }),

      // Direcciones
      req('Direcciones: listar (200)', 'GET', '/users/me/addresses', {
        auth: 'customer',
        tests: { code: 200 },
      }),
      req('Direcciones: agregar #1 (201)', 'POST', '/users/me/addresses', {
        auth: 'customer',
        body: { street: 'Calle 1', city: 'CABA', province: 'BA', zipCode: '1000', phone: '1111' },
        tests: {
          code: 201,
          lines: [
            'const a = pm.response.json();',
            'pm.collectionVariables.set("address_id", a[a.length-1]._id);',
            'pm.test("primera es default", () => pm.expect(a[0].isDefault).to.be.true);',
          ],
        },
      }),
      req('Direcciones: agregar #2 default (201)', 'POST', '/users/me/addresses', {
        auth: 'customer',
        body: {
          street: 'Calle 2',
          city: 'Cordoba',
          province: 'CB',
          zipCode: '5000',
          phone: '2222',
          isDefault: true,
        },
        tests: {
          code: 201,
          lines: ['pm.test("una sola default", () => pm.expect(pm.response.json().filter(a=>a.isDefault).length).to.eql(1));'],
        },
      }),
      req('Direcciones: editar (200)', 'PATCH', '/users/me/addresses/{{address_id}}', {
        auth: 'customer',
        body: { city: 'La Plata' },
        tests: { code: 200 },
      }),
      req('Direcciones: borrar inexistente (404)', 'DELETE', '/users/me/addresses/0123456789abcdef01234567', {
        auth: 'customer',
        tests: { code: 404 },
      }),
      req('Direcciones: borrar (200)', 'DELETE', '/users/me/addresses/{{address_id}}', {
        auth: 'customer',
        tests: { code: 200 },
      }),

      // Favoritos
      req('Favoritos: agregar (200)', 'POST', '/users/me/favorites/{{product_id}}', {
        auth: 'customer',
        tests: { code: 200 },
      }),
      req('Favoritos: agregar duplicado - sin duplicar (200)', 'POST', '/users/me/favorites/{{product_id}}', {
        auth: 'customer',
        tests: {
          code: 200,
          lines: ['pm.test("no duplica", () => pm.expect(pm.response.json().length).to.eql(1));'],
        },
      }),
      req('Favoritos: id inválido (400)', 'POST', '/users/me/favorites/notanid', {
        auth: 'customer',
        tests: { code: 400 },
      }),
      req('Favoritos: producto inexistente (404)', 'POST', '/users/me/favorites/0123456789abcdef01234567', {
        auth: 'customer',
        tests: { code: 404 },
      }),
      req('Favoritos: listar poblados (200)', 'GET', '/users/me/favorites', {
        auth: 'customer',
        tests: { code: 200 },
      }),
      req('Favoritos: quitar (200)', 'DELETE', '/users/me/favorites/{{product_id}}', {
        auth: 'customer',
        tests: { code: 200 },
      }),

      // Carrito
      req('Carrito: agregar talle M x2 (201)', 'POST', '/users/me/cart', {
        auth: 'customer',
        body: { product: '{{product_id}}', size: 'M', quantity: 2 },
        tests: {
          code: 201,
          lines: ['pm.collectionVariables.set("cart_item_id", pm.response.json()[0]._id);'],
        },
      }),
      req('Carrito: agregar mismo (acumula a 4) (201)', 'POST', '/users/me/cart', {
        auth: 'customer',
        body: { product: '{{product_id}}', size: 'M', quantity: 2 },
        tests: {
          code: 201,
          lines: ['pm.test("acumula", () => pm.expect(pm.response.json()[0].quantity).to.eql(4));'],
        },
      }),
      req('Carrito: excede stock (409)', 'POST', '/users/me/cart', {
        auth: 'customer',
        body: { product: '{{product_id}}', size: 'M', quantity: 100 },
        tests: { code: 409 },
      }),
      req('Carrito: talle inexistente (400)', 'POST', '/users/me/cart', {
        auth: 'customer',
        body: { product: '{{product_id}}', size: 'ZZ', quantity: 1 },
        tests: { code: 400 },
      }),
      req('Carrito: ver poblado (200)', 'GET', '/users/me/cart', {
        auth: 'customer',
        tests: { code: 200 },
      }),
      req('Carrito: cambiar cantidad a 1 (200)', 'PATCH', '/users/me/cart/{{cart_item_id}}', {
        auth: 'customer',
        body: { quantity: 1 },
        tests: { code: 200 },
      }),
      req('Carrito: cantidad > stock (409)', 'PATCH', '/users/me/cart/{{cart_item_id}}', {
        auth: 'customer',
        body: { quantity: 999 },
        tests: { code: 409 },
      }),
      req('Carrito: quitar item (200)', 'DELETE', '/users/me/cart/{{cart_item_id}}', {
        auth: 'customer',
        tests: { code: 200 },
      }),
      req('Carrito: vaciar (200)', 'DELETE', '/users/me/cart', {
        auth: 'customer',
        tests: { code: 200 },
      }),
    ]),

    folder('Users - admin', [
      req('Listar usuarios - admin (200)', 'GET', '/users', { auth: 'admin', tests: { code: 200 } }),
      req('Listar como cliente (403)', 'GET', '/users', { auth: 'customer', tests: { code: 403 } }),
      req('Ver usuario - admin (200)', 'GET', '/users/{{runner_user_id}}', {
        auth: 'admin',
        tests: { code: 200 },
      }),
      req('Cambiar rol a admin (200)', 'PATCH', '/users/{{runner_user_id}}', {
        auth: 'admin',
        body: { role: 'admin' },
        tests: { code: 200 },
      }),
      req('Auto-degradarse - bloqueado (400)', 'PATCH', '/users/{{admin_id}}', {
        auth: 'admin',
        body: { role: 'customer' },
        tests: { code: 400 },
      }),
      req('Desactivar usuario - admin (200)', 'DELETE', '/users/{{runner_user_id}}', {
        auth: 'admin',
        tests: { code: 200 },
      }),
      req('Auto-desactivarse - bloqueado (400)', 'DELETE', '/users/{{admin_id}}', {
        auth: 'admin',
        tests: { code: 400 },
      }),
    ]),
  ],
  variable: [
    { key: 'base_url', value: 'http://localhost:3000/api' },
    { key: 'admin_email', value: 'admin@vanta.com' },
    { key: 'admin_password', value: 'Admin123!' },
    { key: 'customer_email', value: 'cliente@vanta.com' },
    { key: 'customer_password', value: 'Cliente123!' },
    { key: 'admin_token', value: '' },
    { key: 'customer_token', value: '' },
    { key: 'admin_id', value: '' },
    { key: 'customer_id', value: '' },
    { key: 'runner_user_id', value: '' },
    { key: 'category_id', value: '' },
    { key: 'category_name', value: '' },
    { key: 'subcategory_id', value: '' },
    { key: 'product_id', value: '' },
    { key: 'product_slug', value: '' },
    { key: 'address_id', value: '' },
    { key: 'cart_item_id', value: '' },
  ],
};

const out = join(__dirname, 'VANTA.postman_collection.json');
writeFileSync(out, JSON.stringify(collection, null, 2));
console.log('Colección escrita en', out);
console.log('Requests totales:', collection.item.reduce((n, f) => n + f.item.length, 0));
