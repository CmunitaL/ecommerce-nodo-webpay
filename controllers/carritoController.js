const Producto = require('../models/Producto');

// Agregar un producto al carrito
exports.agregarAlCarrito = async (req, res) => {
    const { productoId } = req.params;
    const cantidad = parseInt(req.body.cantidad || 1);

    if (!req.session.carrito) {
        req.session.carrito = [];
    }

    const producto = await Producto.findByPk(productoId);

    if (!producto) {
        return res.status(404).send('Producto no encontrado');
    }

    // Verificar si hay suficiente stock
    if (producto.inventario < cantidad) {
        return res.status(400).send('No hay suficiente stock disponible');
    }

    const productoEnCarrito = req.session.carrito.find(item => item.productoId === parseInt(productoId));

    if (productoEnCarrito) {
        productoEnCarrito.cantidad += cantidad;
    } else {
        req.session.carrito.push({
            productoId: parseInt(productoId),
            cantidad,
            precio: producto.precio, 
        });
    }

    res.redirect('/carrito');
};



// Ver el contenido del carrito
exports.verCarrito = async (req, res) => {
    const carrito = req.session.carrito || [];

    if (carrito.length === 0) {
        return res.render('carrito/carrito', { carrito: [], mensaje: "Tu carrito está vacío" });
    }

    // Obtener los detalles de los productos del carrito
    const productos = await Producto.findAll({
        where: {
            id: carrito.map(item => item.productoId),
        },
    });

    // Combinar los datos del carrito con los detalles de los productos
    const carritoConDetalles = carrito.map(item => {
        const producto = productos.find(p => p.id === item.productoId);
        if (producto) {
            return {
                ...item,
                nombre: producto.nombre,
                precio: producto.precio, // Asegurar que el precio proviene del modelo Producto
            };
        }
        return { ...item, nombre: "Producto no encontrado", precio: 0 };
    });

    res.render('carrito/carrito', { carrito: carritoConDetalles });
};


// Eliminar un producto del carrito
exports.eliminarDelCarrito = (req, res) => {
    const { productoId } = req.params;
    req.session.carrito = req.session.carrito.filter(item => item.productoId !== parseInt(productoId));
    res.redirect('/carrito');
};

// Actualizar la cantidad de un producto en el carrito
exports.actualizarCantidad = (req, res) => {
    const { productoId } = req.params;
    let { cantidad } = req.body;

    cantidad = parseInt(cantidad); // Asegurarnos de que la cantidad sea un número entero

    if (isNaN(cantidad) || cantidad <= 0) {
        return res.status(400).send('Cantidad inválida');
    }

    const productoIdInt = parseInt(productoId);
    const productoEnCarrito = req.session.carrito.find(item => item.productoId === productoIdInt);

    if (!productoEnCarrito) {
        return res.status(404).send('Producto no encontrado en el carrito');
    }

    // Actualizar la cantidad del producto en el carrito
    productoEnCarrito.cantidad = cantidad;

    res.redirect('/carrito');
};

exports.checkout = async (req, res) => {
    const carrito = req.session.carrito || [];
    let totalGeneral = 0;

    // Verificar stock disponible antes de proceder con el checkout
    for (let item of carrito) {
        const producto = await Producto.findByPk(item.productoId);

        if (producto.inventario < item.cantidad) {
            return res.render('carrito/checkout', {
                carrito: carrito,
                mensaje: `No hay suficiente stock para ${producto.nombre}. Solo quedan ${producto.inventario} unidades.`,
                totalGeneral: totalGeneral.toFixed(2),
            });
        }

        const precioTotal = item.precio * item.cantidad;
        totalGeneral += precioTotal;
        item.precioTotal = precioTotal.toFixed(2);
    }

    res.render('carrito/checkout', {
        carrito: carrito,
        totalGeneral: totalGeneral.toFixed(2),
    });
};

