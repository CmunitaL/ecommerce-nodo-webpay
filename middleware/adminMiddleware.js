const adminMiddleware = (req, res, next) => {
    if (req.user && req.user.rol === 'admin') {
        next();  // Si el usuario es admin, permite el acceso
    } else {
        return res.status(403).send('Acceso denegado. No eres administrador.');
    }
};

module.exports = adminMiddleware;