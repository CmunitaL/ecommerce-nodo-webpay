const express = require('express');
const router = express.Router();
const carritoController = require('../controllers/carritoController');
const authMiddleware = require('../middleware/authMiddleware');


// Ruta para agregar un producto al carrito
router.post('/agregar/:productoId', authMiddleware, carritoController.agregarAlCarrito);

// Ruta para ver el carrito
router.get('/', authMiddleware, carritoController.verCarrito);

// Ruta para eliminar un producto del carrito
router.post('/eliminar/:productoId', authMiddleware, carritoController.eliminarDelCarrito);

// Ruta para actualizar la cantidad de un producto del carrito
router.post('/actualizar/:productoId', carritoController.actualizarCantidad);

// Ruta para proceder al checkout (opcional)
router.get('/checkout', authMiddleware, carritoController.checkout);

module.exports = router;
