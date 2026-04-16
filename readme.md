Nodo Commerce | Integración Webpay Plus 🛒
Este es el backend de un ecommerce hecho con Node.js y Express, preparado para correr en contenedores con Docker y con una base de datos Postgres ya configurada. 
El objetivo principal fue dejar lista la estructura para integrar pagos con Webpay Plus.

Stack 🛠 
Runtime: Node.js v18+
Framework: Express
ORM: Sequelize
DB: PostgreSQL
Templates: Pug

Infra: Docker & Docker Compose

Setup 🏁 
Variables de Entorno
El sistema espera un archivo .env en la raíz (basado en .env.example).

Importante: Para la conexión desde el contenedor de Node, el host de la base de datos debe ser db. No olvidar definir el SESSION_SECRET para el manejo de sesiones.

Ejecución con Docker
La aplicación utiliza wait-port para gestionar la dependencia de red con la base de datos. Para construir y levantar los servicios:

Bash
docker-compose up --build
Una vez desplegado, el servidor escuchará en el puerto 3000.

📂 Estructura
/config: Inicialización de Sequelize y Webpay.

/controllers: Manejo de lógica de negocio.

/models: Definición de esquemas y relaciones de datos.

/routes: Definición de endpoints y capas de middleware.

/public: Assets estáticos (CSS, client-side JS).

📝 Notas técnicas
Sincronización: Configurado con sequelize.sync({ force: false }) para evitar pérdida de datos.

Auth: Las rutas sensibles pasan por un middleware de verificación de sesión.

DB: El contenedor de Postgres utiliza volúmenes para persistir la data fuera del ciclo de vida del contenedor.

Claudio Munita 2024
Github 2026