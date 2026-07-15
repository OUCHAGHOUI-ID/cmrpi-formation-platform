exports.isAdmin = (req, res, next) => {

    if (!req.user) {
        return res.status(401).json({
            message: 'Utilisateur non authentifié.'
        });
    }

    if (req.user.role_name !== 'Administrateur') {
        return res.status(403).json({
            message: 'Accès réservé aux administrateurs.'
        });
    }

    next();
};
