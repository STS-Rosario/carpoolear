import { describe, expect, it } from 'vitest';
import messages from './i18n';

const KEYS = {
    unLitroName: 'Un litro para Carpoolear',
    unLitroWhatIsThis: '>> Conocé todos los detalles <<',
    unLitroAppliesTitle: 'Este viaje aporta Un litro para Carpoolear',
    unLitroAppliesBody:
        'Es un aporte básico por viaje que ayuda a mantener y mejorar Carpoolear. Equivale a 1L de nafta y se suma a los gastos de combustible y peaje. Lo aporta quien conduce al crear el viaje y lo reparte por asiento junto a los otros gastos. Si no se sube nadie, el aporte se guarda para el próximo viaje.',
    unLitroClubMemberPromo:
        'Si sos parte del Club Carpoolear, no aportás 1L para Carpoolear, ¡sumate!',
    unLitroClubExemptTitle:
        'Por ser parte del Club Carpoolear no aportás Un litro para Carpoolear',
    unLitroClubExemptThanks: '¡Gracias por ser parte del Club Carpoolear!',
    unLitroPageClubMemberThanks: '¡Gracias por aportar!',
    unLitroBonificadoBadge: 'Bonificado',
    unLitroBonificadoTitle: 'Este viaje es bonificado',
    unLitroBonificadoRemainingSingular:
        'Te queda {remaining} viaje sin Un litro para Carpoolear. Después se suma 1 litro al costo del viaje.',
    unLitroBonificadoRemainingPlural:
        'Te quedan {remaining} viajes sin Un litro para Carpoolear. Después se suma 1 litro al costo del viaje.',
    unLitroComplimentaryCreateTitle: 'Esta vez invita Carpoolear.',
    unLitroComplimentaryCreateBody:
        'Tuviste un viaje donde aportaste 1L para Carpoolear y no pudiste compartir el gasto, por lo que en este viaje que deberías aportarlo, te lo bonificamos. Gracias por aportar a que Carpoolear siga funcionando y gracias por compartir tus viajes :)',
    unLitroComplimentaryNextTripTitle: 'El próximo viaje invita Carpoolear.',
    unLitroComplimentaryNextTripBody:
        'En este viaje aportaste 1L para Carpoolear y no pudiste compartir el gasto, por lo que en el próximo viaje que deberías aportarlo, te lo bonificamos. Gracias por aportar a que Carpoolear siga funcionando y gracias por compartir tus viajes :)',
    unLitroModalTitle: '¿Qué es Un litro para Carpoolear?',
    unLitroModalBody1:
        'Carpoolear es un proyecto sin fines de lucro que se sostiene con trabajo voluntario. En algunos trayectos (por ahora Rosario ↔ Buenos Aires), al crear un viaje se suma 1 litro de nafta a los gastos, y ese litro va para Carpoolear.',
    unLitroModalBody2:
        'Ese litro ayuda a mantener la plataforma, la mesa de ayuda y las mejoras.',
    unLitroModalBody3:
        'Lo aporta quien conduce al publicar el viaje, y se reparte entre todos los que viajan, como si fuera un peaje.',
    unLitroModalBody4:
        'Tenés {freeTrips} viajes bonificados para probar la plataforma. Después, cada viaje en estos trayectos suma el litro.',
    unLitroReviewIncludes:
        'Contribución por persona · incluye Un litro para Carpoolear',
    unLitroReviewPaidCaption:
        'Lo aportás al publicar. Ya está incluido en los {amount} por persona.',
    unLitroSectionTitle: 'Un litro para Carpoolear',
    tripCreationContinueToPayment: 'Continuar al aporte',
    tripCreationStepLastDetailsSubtitleBeforePayment:
        'Antes de continuar, chequeá que esté todo bien.',
    unLitroPublishTitle: 'Publicá tu viaje',
    unLitroPendingPaymentBadge: 'Pendiente de aporte',
    unLitroTripCreatedHidden:
        'Tu viaje ya está creado, pero solo lo ves vos. Se publica apenas se acredite el aporte.',
    unLitroChooseHowToPay: 'Elegí cómo aportar',
    unLitroPayMercadoPago: 'Mercado Pago',
    unLitroPayMercadoPagoHint: 'Con tu cuenta o tarjeta',
    unLitroPayQr: 'Código QR',
    unLitroPayQrHint: 'Escanealo desde tu app de pagos',
    unLitroPayOneLiter: 'Aportar 1L para Carpoolear',
    unLitroPayLater: 'Aportar después',
    unLitroBannerPending:
        'Tu viaje todavía no es visible. Aportá Un litro para Carpoolear para publicarlo.',
    unLitroBannerProcessing:
        'El aporte se está procesando, pronto estará listo y el viaje será público.',
    unLitroBannerPayAmount: 'Aportar {amount}',
    unLitroBannerRapipago:
        'Tu viaje se publica cuando aportes en RapiPago. Te avisamos apenas se acredite.',
    unLitroBannerRapipagoAction: 'Ver código',
    unLitroBannerFailed:
        'No pudimos procesar el aporte. Tu viaje sigue sin publicarse. Probá de nuevo.',
    unLitroBannerRetry: 'Reintentar',
    unLitroBannerPublished:
        'Aporte acreditado. Tu viaje ya es visible para toda la comunidad. Gracias por sumar Un litro para Carpoolear.',
    unLitroAdminNeedsPaymentTitle:
        'Este viaje necesita el aporte de Un litro para Carpoolear',
    unLitroAdminNeedsPaymentBody:
        'Todavía no es visible para el resto de las personas. Se publica cuando se acredite el aporte.',
    tripContributionBreakdownFuel: '{liters} litros de combustible premium',
    tripContributionBreakdownTollsLabel: 'Peajes ({percent}%)',
    tripContributionBreakdownTripTotal: 'Total del viaje',
    tripContributionBreakdownOccupantsSplit:
        'Entre {count} personas (vos incluido)',
    tripContributionBreakdownPerPersonLabel: 'Por persona',
    tripContributionHowCalculatedExplainer:
        'La contribución promedio se calcula en función del recorrido, los peajes, Un litro para Carpoolear y el consumo de combustible, tomando como referencia un vehículo promedio con un consumo de 8 L cada 100 km en ruta.',
    tripContributionHowCalculatedExplainerWithoutUnLitro:
        'La contribución promedio se calcula en función del recorrido, los peajes y el consumo de combustible, tomando como referencia un vehículo promedio con un consumo de 8 L cada 100 km en ruta.',
    tripContributionTankTip:
        'Si tenés dudas sobre el consumo real de tu vehículo, la forma más precisa de calcularlo es llenar el tanque antes de salir y volver a llenarlo al llegar: la diferencia entre ambas cargas corresponde al combustible utilizado durante el viaje.',
    faltaPagarSellado: 'Falta aportar 1L para Carpoolear',
    invitarAmigosSelladoPendiente:
        'Una vez que aportes Un litro para Carpoolear vas a poder invitar a tus amistades',
    calculadoEnBaseNaftaSelladoSuffix:
        ' y Un litro para Carpoolear incluídos (si aplica)',
    pagoFallo: 'APORTE FALLÓ',
    viajeNoVisiblePagoFallo:
        'Este viaje aún no es visible para el resto de los usuarios. El aporte de Un litro para Carpoolear falló, intentalo de nuevo.',
    pagarSelladoViaje:
        'Hacé click en el botón para aportar Un litro para Carpoolear ({amount} en Mercado Pago).',
    pagoRapiPago: 'APORTE EN RAPI PAGO',
    viajeNoVisibleRapiPago:
        'Este viaje aún no es visible para el resto de los usuarios. Una vez que aportes Un litro para Carpoolear en Rapi Pago, la gente podrá verlo.',
    viajeNoVisible:
        'Este viaje aún no es visible para el resto de los usuarios. Una vez que aportes Un litro para Carpoolear, la gente podrá verlo.'
};

const ARG_EXTRA_KEYS = {
    yaCreasteViajes:
        'Ya creaste {tripsCreated} viajes, por lo que tenés que aportar Un litro para Carpoolear.',
    teQuedaViajesGratis:
        'Te quedan {remaining} viajes gratis, luego tendrás que aportar Un litro para Carpoolear.'
};

const EN_KEYS = {
    unLitroName: 'One liter for Carpoolear',
    unLitroWhatIsThis: '>> See all the details <<',
    unLitroAppliesTitle: 'This trip contributes One liter for Carpoolear',
    unLitroAppliesBody:
        'It is a basic per-trip contribution that helps maintain and improve Carpoolear. It equals 1L of fuel and is added to fuel and toll expenses. The driver contributes it when creating the trip and it is split per seat along with other expenses. If no one joins, the contribution is saved for the next trip.',
    unLitroClubMemberPromo:
        'If you are part of Club Carpoolear, you do not contribute 1L for Carpoolear — join us!',
    unLitroClubExemptTitle:
        'As a Club Carpoolear member you do not contribute One liter for Carpoolear',
    unLitroClubExemptThanks: 'Thanks for being part of Club Carpoolear!',
    unLitroPageClubMemberThanks: 'Thanks for contributing!',
    unLitroBonificadoBadge: 'Waived',
    unLitroBonificadoTitle: 'This trip is waived',
    unLitroBonificadoRemainingSingular:
        'You have {remaining} trip left without One liter for Carpoolear. After that, 1 liter is added to the trip cost.',
    unLitroBonificadoRemainingPlural:
        'You have {remaining} trips left without One liter for Carpoolear. After that, 1 liter is added to the trip cost.',
    unLitroComplimentaryCreateTitle: 'This time Carpoolear invites you.',
    unLitroComplimentaryCreateBody:
        'You had a trip where you contributed 1L for Carpoolear and could not share the cost, so on this trip that you would normally contribute, we are waiving it. Thank you for helping Carpoolear keep running and thank you for sharing your trips :)',
    unLitroComplimentaryNextTripTitle: 'The next trip is on Carpoolear.',
    unLitroComplimentaryNextTripBody:
        'On this trip you contributed 1L for Carpoolear and could not share the cost, so on the next trip that you would normally contribute, we are waiving it. Thank you for helping Carpoolear keep running and thank you for sharing your trips :)',
    unLitroModalTitle: 'What is One liter for Carpoolear?',
    unLitroModalBody1:
        'Carpoolear is a non-profit project sustained by volunteer work. On some routes (for now Rosario ↔ Buenos Aires), creating a trip adds 1 liter of fuel to the expenses, and that liter goes to Carpoolear.',
    unLitroModalBody2:
        'That liter helps keep the platform, the help desk and improvements running.',
    unLitroModalBody3:
        'The driver contributes it when publishing the trip, and it is split among everyone traveling, as if it were a toll.',
    unLitroModalBody4:
        'You have {freeTrips} waived trips to try the platform. After that, each trip on these routes adds the liter.',
    unLitroReviewIncludes:
        'Contribution per person · includes One liter for Carpoolear',
    unLitroReviewPaidCaption:
        'You contribute it when publishing. It is already included in the {amount} per person.',
    unLitroSectionTitle: 'One liter for Carpoolear',
    tripCreationContinueToPayment: 'Continue to contribute',
    tripCreationStepLastDetailsSubtitleBeforePayment:
        'Before continuing, check that everything looks good.',
    unLitroPublishTitle: 'Publish your trip',
    unLitroPendingPaymentBadge: 'Contribution pending',
    unLitroTripCreatedHidden:
        'Your trip is already created, but only you can see it. It is published as soon as the contribution is confirmed.',
    unLitroChooseHowToPay: 'Choose how to contribute',
    unLitroPayMercadoPago: 'Mercado Pago',
    unLitroPayMercadoPagoHint: 'With your account or card',
    unLitroPayQr: 'QR code',
    unLitroPayQrHint: 'Scan it from your payments app',
    unLitroPayOneLiter: 'Contribute 1L for Carpoolear',
    unLitroPayLater: 'Contribute later',
    unLitroBannerPending:
        'Your trip is not visible yet. Contribute One liter for Carpoolear to publish it.',
    unLitroBannerProcessing:
        'The contribution is being processed. It will be ready soon and the trip will be public.',
    unLitroBannerPayAmount: 'Contribute {amount}',
    unLitroBannerRapipago:
        'Your trip will be published when you contribute at RapiPago. We will notify you as soon as it is confirmed.',
    unLitroBannerRapipagoAction: 'View code',
    unLitroBannerFailed:
        'We could not process the contribution. Your trip is still unpublished. Try again.',
    unLitroBannerRetry: 'Retry',
    unLitroBannerPublished:
        'Contribution confirmed. Your trip is now visible to the whole community. Thanks for adding One liter for Carpoolear.',
    unLitroAdminNeedsPaymentTitle:
        'This trip still needs the One liter for Carpoolear contribution',
    unLitroAdminNeedsPaymentBody:
        'It is not visible to other people yet. It will be published when the contribution is confirmed.',
    tripContributionBreakdownFuel: '{liters} liters of premium fuel',
    tripContributionBreakdownTollsLabel: 'Tolls ({percent}%)',
    tripContributionBreakdownTripTotal: 'Trip total',
    tripContributionBreakdownOccupantsSplit:
        'Among {count} people (you included)',
    tripContributionBreakdownPerPersonLabel: 'Per person',
    tripContributionHowCalculatedExplainer:
        'The average contribution is calculated from the route, tolls, One liter for Carpoolear and fuel consumption, using an average vehicle that uses 8 L every 100 km on the highway.',
    tripContributionHowCalculatedExplainerWithoutUnLitro:
        'The average contribution is calculated from the route, tolls and fuel consumption, using an average vehicle that uses 8 L every 100 km on the highway.',
    tripContributionTankTip:
        'If you are unsure about your vehicle’s real consumption, the most accurate way to calculate it is to fill the tank before leaving and fill it again on arrival: the difference between both fills is the fuel used during the trip.',
    faltaPagarSellado: 'Need to contribute 1L for Carpoolear',
    invitarAmigosSelladoPendiente:
        "Once you contribute One liter for Carpoolear you'll be able to invite your friends",
    calculadoEnBaseNaftaSelladoSuffix:
        ' and One liter for Carpoolear included (if applicable)',
    pagoFallo: 'CONTRIBUTION FAILED',
    viajeNoVisiblePagoFallo:
        'This trip is not yet visible to other users. The One liter for Carpoolear contribution failed, please try again.',
    pagarSelladoViaje:
        'Click the button to contribute One liter for Carpoolear ({amount} on Mercado Pago).',
    pagoRapiPago: 'CONTRIBUTION AT RAPI PAGO',
    viajeNoVisibleRapiPago:
        'This trip is not yet visible to other users. Once you contribute One liter for Carpoolear at Rapi Pago, people will be able to see it.',
    viajeNoVisible:
        'This trip is not yet visible to other users. Once you contribute One liter for Carpoolear, people will be able to see it.',
    contribucionRecomendadaCardDescripcionConSellado:
        'Per-person contribution based on fuel efficiency of a typical vehicle in the Argentine fleet (8 L per 100 km on highways), premium fuel, One liter for Carpoolear, and tolls.'
};

const EN_EXTRA_KEYS = {
    yaCreasteViajes:
        'You have already created {tripsCreated} trips, so you need to contribute One liter for Carpoolear.',
    teQuedaViajesGratis:
        'You have {remaining} free trip{remaining} left, then you will have to contribute One liter for Carpoolear.'
};

describe('Un litro para Carpoolear copy', () => {
    it.each(['arg', 'chl'])('%s locale has Un litro screenshots copy', (locale) => {
        Object.entries(KEYS).forEach(([key, value]) => {
            expect(messages[locale][key]).toBe(value);
        });
    });

    it('arg locale mentions Un litro in the recommended contribution card', () => {
        expect(messages.arg.contribucionRecomendadaCardDescripcionConSellado).toBe(
            'La contribución por persona considerando rendimiento de un auto promedio del parque automotor argentino (8L cada 100km en ruta), combustible premium, Un litro para Carpoolear y peajes'
        );
    });

    it('arg locale has extra Un litro trip-creation messaging', () => {
        Object.entries(ARG_EXTRA_KEYS).forEach(([key, value]) => {
            expect(messages.arg[key]).toBe(value);
        });
    });

    it('en locale has Un litro screenshots copy', () => {
        Object.entries(EN_KEYS).forEach(([key, value]) => {
            expect(messages.en[key]).toBe(value);
        });
        Object.entries(EN_EXTRA_KEYS).forEach(([key, value]) => {
            expect(messages.en[key]).toBe(value);
        });
    });

    it('uses promedio contribution wording in Spanish locales', () => {
        expect(messages.arg.tripContributionSuggested).toBe(
            'Contribución promedio: $ {amount}'
        );
        expect(messages.arg.tripContributionHowCalculated).toBe(
            '¿Cómo se calcula la contribución promedio?'
        );
        expect(messages.chl.tripContributionSuggested).toBe(
            'Contribución promedio: $ {amount}'
        );
        expect(messages.arg.tripContributionSuggested).not.toMatch(/sugerida/i);
        expect(messages.arg.tripContributionHowCalculatedExplainer).not.toMatch(
            /sugerida/i
        );
        expect(messages.en.tripContributionSuggested).toBe(
            'Average contribution: $ {amount}'
        );
        expect(messages.en.tripContributionHowCalculated).toBe(
            'How is the average contribution calculated?'
        );
    });

    it('does not use pagar/pago in Un litro copy except payment provider names', () => {
        const allowed = /Mercado Pago|Rapi\s*Pago|app de pagos/i;
        const unLitroKeys = [
            ...Object.keys(KEYS),
            ...Object.keys(ARG_EXTRA_KEYS),
            ...Object.keys(EN_KEYS),
            ...Object.keys(EN_EXTRA_KEYS)
        ];

        ['arg', 'chl', 'en'].forEach((locale) => {
            [...new Set(unLitroKeys)].forEach((key) => {
                const value = messages[locale][key];
                if (typeof value !== 'string') {
                    return;
                }
                const stripped = value.replace(allowed, '');
                expect(stripped, `${locale}.${key}`).not.toMatch(/\bpag(a|ar|o|ás|á|ues)\b/i);
                expect(stripped, `${locale}.${key}`).not.toMatch(/\bpay\b/i);
                expect(stripped, `${locale}.${key}`).not.toMatch(/\bpayment\b/i);
            });
        });
    });

    it('does not show Sellado in user-facing copy except the Mercado Pago app name', () => {
        const allowed = /Carpoolear-SelladoVIaje|\{sellado\}/gi;

        ['arg', 'chl', 'en'].forEach((locale) => {
            Object.entries(messages[locale]).forEach(([key, value]) => {
                if (typeof value !== 'string') {
                    return;
                }
                const remaining = value.replace(allowed, '');
                expect(remaining, `${locale}.${key}`).not.toMatch(/sellado/i);
                expect(remaining, `${locale}.${key}`).not.toMatch(/trip seal/i);
            });
        });
    });
});
