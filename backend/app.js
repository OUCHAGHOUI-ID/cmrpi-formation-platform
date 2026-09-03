require('dotenv').config();

const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const { pool } = require('./config/db');
const userController = require('./controllers/user.controller');
const { verifyToken } = require('./middlewares/auth.middleware');


// =====================================================
// ROUTES
// =====================================================

const authRoutes = require('./routes/auth.routes');
const categoryRoutes = require('./routes/category.routes');
const actualiteRoutes = require('./routes/actualite.routes');
const formationRoutes = require('./routes/formation.routes');
const sessionRoutes = require('./routes/session.routes');
const registrationRoutes = require('./routes/registration.routes');
const paymentRoutes = require('./routes/payment.routes');
const certificateRoutes = require('./routes/certificate.routes');
const documentRoutes = require('./routes/document.routes');
const notificationRoutes = require('./routes/notification.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const userRoutes = require('./routes/user.routes');
const profileRoutes = require('./routes/profile.routes');
const contactRoutes = require('./routes/contact.routes');
const temoignageRoutes = require('./routes/temoignage.routes');
const parametreRoutes = require('./routes/parametre.routes');
const userPreferencesRoutes = require('./routes/user-preferences.routes');


const app = express();


// =====================================================
// MIDDLEWARES GENERAUX
// =====================================================

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: 'cross-origin',
    },

    crossOriginEmbedderPolicy: false,
  })
);


app.use(cors());


app.use(morgan('dev'));


// =====================================================
// STRIPE WEBHOOK
// =====================================================
//
// IMPORTANT !
//
// Cette route doit être traitée AVANT express.json().
//
// Stripe envoie une signature calculée à partir du
// body brut. Si express.json() transforme le body avant,
// constructEvent() peut échouer.
//
// =====================================================

app.use(
  '/api/payments/webhook',
  express.raw({
    type: 'application/json',
  })
);


// =====================================================
// BODY JSON POUR LES AUTRES ROUTES
// =====================================================

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);


// =====================================================
// COOKIE
// =====================================================

app.use(cookieParser());


// =====================================================
// UPLOADS
// =====================================================

app.use(
  '/uploads',
  express.static(
    path.join(__dirname, 'uploads')
  )
);


// =====================================================
// ROOT
// =====================================================

app.get('/', (req, res) => {

  res.status(200).json({

    success: true,

    message:
      "Bienvenue sur l'API CMRPI",

  });

});


// =====================================================
// AUTHENTICATION
// =====================================================

app.use(
  '/api/auth',
  authRoutes
);

app.delete(
  '/api/me/account',
  verifyToken,
  userController.deactivateMyAccount
);


// =====================================================
// CATEGORIES
// =====================================================

app.use(
  '/api/categories',
  categoryRoutes
);
// =====================================================
// actualites
// =====================================================

app.use(
  '/api/actualites',
  actualiteRoutes
);

// =====================================================
// FORMATIONS
// =====================================================

app.use(
  '/api/formations',
  formationRoutes
);


// =====================================================
// SESSIONS
// =====================================================

app.use(
  '/api/sessions',
  sessionRoutes
);


// =====================================================
// REGISTRATIONS
// =====================================================

app.use(
  '/api/registrations',
  registrationRoutes
);


// =====================================================
// PAYMENTS
// =====================================================
//
// IMPORTANT :
// Le webhook a déjà été traité plus haut avec
// express.raw().
//
// Les autres routes utilisent normalement
// express.json().
//
// =====================================================

app.use(
  '/api/payments',
  paymentRoutes
);


// =====================================================
// CERTIFICATES
// =====================================================

app.use(
  '/api/certificates',
  certificateRoutes
);


// =====================================================
// DOCUMENTS
// =====================================================

app.use(
  '/api/documents',
  documentRoutes
);


// =====================================================
// NOTIFICATIONS
// =====================================================

app.use(
  '/api/notifications',
  notificationRoutes
);


// =====================================================
// USERS
// =====================================================

app.use(
  '/api/users',
  userRoutes
);


// =====================================================
// PROFILE
// =====================================================

app.use(
  '/api/profile',
  profileRoutes
);
// =====================================================
// CONTACT
// =====================================================

app.use(
  '/api/contact',
  contactRoutes
);

// =====================================================
// TÉMOIGNAGES
// =====================================================

app.use(
  '/api/temoignages',
  temoignageRoutes
);

// =====================================================
// PARAMETRES
// =====================================================

app.use(
  '/api/parametres',
  parametreRoutes
);

// =====================================================
// MES PREFERENCES
// =====================================================

app.use(
  '/api/me',
  userPreferencesRoutes
);

// =====================================================
// DASHBOARD
// =====================================================

app.use(
  '/api/dashboard',
  dashboardRoutes
);


// =====================================================
// HEALTH CHECK
// =====================================================

app.get(
  '/api/health',
  async (req, res) => {

    try {

      const result =
        await pool.query(
          'SELECT NOW()'
        );


      res.status(200).json({

        success: true,

        status: 'OK',

        database: 'Connected',

        serverTime:
          result.rows[0].now,

      });

    } catch (error) {

      console.error(
        '❌ Health check DB :',
        error
      );


      res.status(500).json({

        success: false,

        status: 'ERROR',

        database: 'Disconnected',

        error:
          error.message,

      });

    }
  }
);


// =====================================================
// ROUTE 404
// =====================================================

app.use(
  (req, res) => {

    res.status(404).json({

      success: false,

      message:
        'Route introuvable.',

    });

  }
);


// =====================================================
// EXPORT
// =====================================================

module.exports = app;