# La Cocina de Pato

Tienda web para mostrar productos artesanales, armar pedidos y enviarlos por WhatsApp.

## Cómo abrir

Abrir `index.html` en el navegador o usar el servidor local:

```text
http://localhost:5173
```

## Panel de administración

El acceso está en el footer, con el ícono de ruedita.

Clave inicial:

```text
pato2026
```

Antes de ingresar la clave solo se ve el campo `Clave`. Después se muestra el panel para:

- Cargar y editar productos.
- Cambiar foto, título, precio, categoría y descripción.
- Marcar disponibilidad: disponible, a pedido o sin stock.
- Publicar u ocultar productos.
- Elegir el producto destacado.
- Activar marco dorado y logo sobre la foto.
- Cambiar número de pedidos, Instagram, horarios, zona de entrega y métodos de pago.

Los cambios se guardan en el navegador usando `localStorage`.

## Pedido

El carrito pide nombre, fecha, dirección/zona de envío y comentarios. Luego arma el mensaje y lo envía al número configurado por WhatsApp.

La tienda trabaja solo con envío. El costo de envío queda a cargo del cliente y se calcula una vez enviado el pedido por WhatsApp.

## Publicación

El proyecto está listo para publicar como sitio estático en Vercel o Netlify. Se agregaron:

- `vercel.json`
- `netlify.toml`

Para uso real desde cualquier dispositivo conviene pasar los productos a una base de datos como Firebase o Supabase.
