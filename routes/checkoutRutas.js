const express = require('express');
const { WebpayTransaction } = require('../config/webpay');
const Producto = require('../models/Producto');
const router = express.Router();

// Ruta para crear la transacción y redirigir a Webpay
router.post('/create', async (req, res) => {
    const { amount } = req.body; // Monto desde el frontend
    const buyOrder = `ORDER-${Date.now()}`; // Identificador único
    const sessionId = `SESSION-${Date.now()}`; // Sesión única
    const returnUrl = `${req.protocol}://${req.get('host')}/checkout/commit`; // URL de retorno

    try {
        // Crear transacción Webpay
        const response = await WebpayTransaction.create(buyOrder, sessionId, amount, returnUrl);
        res.redirect(`${response.url}?token_ws=${response.token}`);
    } catch (error) {
        console.error('Error al crear la transacción:', error);
        res.status(500).send('Error al iniciar el pago.');
    }
});

// Ruta para confirmar la transacción (Webpay redirige aquí)
router.get('/commit', async (req, res) => {
    const { token_ws } = req.query; // Webpay envía el token en la query string

    try {
        // Confirmar la transacción con Webpay
        const response = await WebpayTransaction.commit(token_ws);

        // Verificar si la transacción fue aprobada
        if (response.response_code === 0) {
            const carrito = req.session.carrito || []; // Obtener el carrito de la sesión
            let mensaje = '';
            let totalGeneral = 0;

            // Verificar el stock de cada producto en el carrito
            for (let item of carrito) {
                const producto = await Producto.findByPk(item.productoId);

                // Comprobar si hay suficiente stock
                if (producto.inventario < item.cantidad) {
                    mensaje = `No hay suficiente stock para ${producto.nombre}. Solo quedan ${producto.inventario} unidades.`;
                    break; // Salir si no hay stock suficiente
                }

                // Calcular el total de la compra
                totalGeneral += item.precio * item.cantidad;
            }

            // Si no hay stock suficiente, mostrar el mensaje y no descontar el inventario
            if (mensaje) {
                return res.render('carrito/checkout', {
                    carrito: carrito,
                    mensaje: mensaje,
                    totalGeneral: totalGeneral.toFixed(2),
                });
            }

            // Si hay suficiente stock, proceder con el descuento del inventario
            for (let item of carrito) {
                const producto = await Producto.findByPk(item.productoId);

                if (producto) {
                    // Descontar la cantidad comprada del inventario
                    producto.inventario -= item.cantidad;
                    await producto.save();
                }
            }

            // Limpiar el carrito de la sesión después de la compra
            req.session.carrito = [];

            // Mostrar la página de éxito
            res.render('carrito/success', { data: response });
        } else {
            // Si la transacción fue rechazada
            res.render('carrito/failure', { message: 'Transacción rechazada', data: response });
        }
    } catch (error) {
        console.error('Error al confirmar la transacción:', error);
        res.status(500).send('Error al confirmar el pago.');
    }
});

module.exports = router;
