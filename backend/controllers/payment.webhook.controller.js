const stripe = require('../config/stripe');

const registrationModel = require('../models/registration.model');
const paymentModel = require('../models/payment.model');
const notificationService = require('../services/notification.service');
const userModel = require('../models/user.model');


/*
=====================================================
STRIPE WEBHOOK
=====================================================
*/

exports.handleStripeWebhook = async (req, res) => {
  const signature = req.headers['stripe-signature'];

  if (!signature) {
    console.error('❌ Signature Stripe absente.');

    return res.status(400).send(
      'Webhook Error: signature Stripe absente.'
    );
  }

  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    console.error(
      '❌ STRIPE_WEBHOOK_SECRET est absent du fichier .env'
    );

    return res.status(500).json({
      message: 'Configuration Stripe webhook manquante.',
    });
  }

  let event;

  /*
  =====================================================
  VERIFICATION SIGNATURE STRIPE
  =====================================================
  */

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    console.error(
      '❌ Signature Stripe invalide :',
      error.message
    );

    return res.status(400).send(
      `Webhook Error: ${error.message}`
    );
  }

  /*
  =====================================================
  EVENEMENT STRIPE
  =====================================================
  */

  try {
    console.log(
      `✅ Événement Stripe reçu : ${event.type}`
    );

    switch (event.type) {

      /*
      =================================================
      CHECKOUT COMPLETED
      =================================================
      */

      case 'checkout.session.completed': {

        const session = event.data.object;

        console.log(
          '💳 Checkout Session :',
          session.id
        );

        /*
        -----------------------------------------------
        Récupérer registration_id depuis metadata
        -----------------------------------------------
        */

        const registrationId =
          session.metadata?.registration_id;

        if (!registrationId) {

          console.warn(
            '⚠️ registration_id absent dans les metadata Stripe.'
          );

          break;
        }

        console.log(
          `🔎 Inscription concernée : ${registrationId}`
        );


        /*
        -----------------------------------------------
        Vérifier inscription
        -----------------------------------------------
        */

        const registration =
          await registrationModel.getByIdWithDetails(
            registrationId
          );

        if (!registration) {

          console.warn(
            `⚠️ Inscription ${registrationId} introuvable.`
          );

          break;
        }


        /*
        -----------------------------------------------
        Vérifier paiement existant
        -----------------------------------------------
        */

        const existingPayment =
          await paymentModel.findByRegistrationId(
            registrationId
          );

        if (existingPayment) {

          console.log(
            `ℹ️ Paiement déjà enregistré pour l'inscription ${registrationId}.`
          );

          break;
        }


        /*
        -----------------------------------------------
        Calcul montant
        -----------------------------------------------
        */

        const amount =
          Number(session.amount_total || 0) / 100;


        /*
        -----------------------------------------------
        Référence transaction
        -----------------------------------------------
        */

        const transactionReference =
          session.payment_intent ||
          session.id;


        /*
        -----------------------------------------------
        Création paiement
        -----------------------------------------------
        */

        const paymentData = {

          registration_id:
            Number(registrationId),

          amount,

          payment_method:
            'Carte bancaire',

          transaction_reference:
            transactionReference,

          status:
            'Payé',
        };


        console.log(
          '💰 Création du paiement :',
          paymentData
        );



        await paymentModel.createPayment(paymentData);

        /* Confirmation inscription */
        await registrationModel.updateStatus(registrationId, 'Confirmée');

        console.log(`✅ Paiement enregistré pour l'inscription ${registrationId}.`);
        console.log(`✅ Inscription ${registrationId} confirmée.`);

        /* Notifications: apprenant + admins (non bloquantes) */
        (async () => {
          try {
            const learnerId = registration.user_id;
            const learnerName = `${registration.first_name || ''} ${registration.last_name || ''}`.trim() || 'Apprenant';
            const formationTitle = registration.formation_title || 'la formation';

            await notificationService.notifyPaymentSucceeded({
              userId: Number(learnerId),
              learnerName,
              amount,
              formationTitle,
            });
          } catch (err) {
            console.error('❌ Erreur notifications paiement Stripe :', err);
          }
        })();

        break;
      }


      /*
      =================================================
      PAYMENT INTENT SUCCEEDED
      =================================================
      */

      case 'payment_intent.succeeded': {

        const paymentIntent =
          event.data.object;

        console.log(
          '💳 PaymentIntent réussi :',
          paymentIntent.id
        );

        break;
      }


      /*
      =================================================
      CHARGE SUCCEEDED
      =================================================
      */

      case 'charge.succeeded': {

        const charge =
          event.data.object;

        console.log(
          '💰 Charge réussie :',
          charge.id
        );

        break;
      }


      /*
      =================================================
      CHECKOUT EXPIRE
      =================================================
      */

      case 'checkout.session.expired': {

        console.log(
          '⌛ Session Stripe expirée.'
        );

        break;
      }


      /*
      =================================================
      AUTRES EVENEMENTS
      =================================================
      */

      default:

        console.log(
          `ℹ️ Événement Stripe ignoré : ${event.type}`
        );

        break;
    }


    /*
    ===================================================
    REPONSE STRIPE
    ===================================================
    */

    return res.status(200).json({
      received: true,
    });

  } catch (error) {

    console.error(
      '❌ Erreur traitement webhook Stripe :',
      error
    );

    return res.status(500).json({
      message:
        'Erreur lors du traitement du webhook Stripe.',
    });
  }
};