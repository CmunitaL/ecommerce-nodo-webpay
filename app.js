const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const dotenv = require('dotenv');
const waitPort = require('wait-port');
const { conectarBD, sequelize } = require('./config/db');
const usuarioRutas = require('./routes/usuarioRutas');
const productoRutas = require('./routes/productoRutas');
const authRoutes = require('./routes/authRoutes');
const compradorRutas = require('./routes/compradorRutas');
const authMiddleware = require('./middleware/authMiddleware');
const mainController = require('./controllers/mainController');
const carritoRutas = require('./routes/carritoRutas');
const checkoutRutas = require('./routes/checkoutRutas');


dotenv.config();

const app = express();

//Configuración de sesión
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'default_secret',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false },   //usar true en producción
  })
);
//ruta para cerrar sesión
app.post('/cerrar-sesion', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).send('Error al cerrar sesión');
    }
    res.redirect('/');
  });
});


//Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use('/uploads', express.static('uploads'));

app.use(express.static(path.join(__dirname, 'public')));

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

app.use('/auth', authRoutes); 
app.use('/usuarios', authMiddleware, usuarioRutas);  
app.use('/productos', authMiddleware, productoRutas);  
app.use('/comprador', authMiddleware, compradorRutas); 
app.use('/carrito', carritoRutas);
app.use('/checkout', checkoutRutas);

app.get('/', mainController.index); 

const PUERTO = process.env.PUERTO || 3000;
async function iniciarServidor() {
  console.log('Esperando a que la base de datos esté lista...');
  
  const params = {
    host: process.env.DB_HOST || 'db',
    port: parseInt(process.env.DB_PUERTO) || 5432,
  };

  try {
    const open = await waitPort(params);
    if (open) {
      console.log('¡Base de datos detectada! Conectando...');
      
      await conectarBD();

      await sequelize.sync({ force: false });
      console.log('Modelos sincronizados con la base de datos.');

      const Producto = sequelize.models.Producto;
      if (Producto) {
        const cantidad = await Producto.count();
        if (cantidad === 0) {
          console.log('La base de datos está vacía. Cargando productos de prueba...');
          await Producto.bulkCreate([
            { 
              nombre: 'Producto Inicial 1', 
              precio: 10000, 
              inventario: 50, 
              descripcion: 'Cargado automáticamente por Docker',
              categoria: 'General' 
            },
            { 
              nombre: 'Producto Inicial 2', 
              precio: 15000, 
              inventario: 20, 
              descripcion: 'Para probar el diseño visual',
              categoria: 'General' 
            }
          ]);
          console.log('✅ Datos de prueba listos.');
        }
      }

      app.listen(PUERTO, () => {
        console.log(`🚀 Servidor ejecutándose en el puerto ${PUERTO}`);
      });
    } else {
      console.error('No se pudo abrir el puerto de la base de datos.');
    }
  } catch (err) {
    console.error('Error durante el inicio del servidor:', err);
    process.exit(1);
  }
}

iniciarServidor();