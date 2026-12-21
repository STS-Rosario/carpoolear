/* jshint esversion: 6 */
import {
    auth,
    guest,
    profileComplete,
    authAdmin,
    requireIdentityPendingRatingsAndProfile,
    requireProfileThenIdentityValidation
} from './middleware.js';
import { useAuthStore } from '../stores/auth';
import { redirectMyAccountOnDesktop } from '../utils/myAccountRouteGuards.js';
import { ADMIN_PERMISSIONS } from '../utils/adminPermissions';

function getAuthStore () {
    return useAuthStore();
}

const Login = () => import('../components/views/Login.vue');
const Register = () => import('../components/views/Register.vue');
const Activate = () => import('../components/views/Activate.vue');
const ResetPassword = () => import('../components/views/ResetPassword.vue');
const Profile = () => import('../components/views/Profile.vue');
const MyTrips = () => import('../components/views/MyTrips.vue');
const DonationAfterRating = () => import('../components/views/DonationAfterRating.vue');
const PreviewRatePendingPassenger = () => import('../components/PreviewRatePendingPassenger.vue');
const ClubCarpoolearWelcome = () => import('../components/views/ClubCarpoolearWelcome.vue');
const Trips = () => import('../components/views/Trips.vue');
const NewTrip = () => import('../components/views/NewTrip.vue');
const Trip = () => import('../components/views/Trip.vue');
const LiveLocationShare = () => import('../components/views/LiveLocationShare.vue');
const LiveLocationPublic = () => import('../components/views/LiveLocationPublic.vue');
const LiveLocationTrip = () => import('../components/views/LiveLocationTrip.vue');
const Notifications = () => import('../components/views/Notifications.vue');
const Settings = () => import('../components/views/Settings.vue');
const ConversationList = () => import('../components/views/ConversationList.vue');
const ConversationChat = () => import('../components/views/ConversationChat.vue');
const About = () => import('../components/views/About.vue');
const Transactions = () => import('../components/views/transactions.vue');
const TermsAndConditions = () => import('../components/views/TermsAndConditions.vue');
const StaticHtmlPage = () => import('../components/views/StaticHtmlPage.vue');
const UnLitroParaCarpoolear = () =>
    import('../components/views/UnLitroParaCarpoolear.vue');
const AdminDashboard = () => import('../components/views/AdminDashboard.vue');
const AdminPage = () => import('../components/views/AdminPage.vue');
const AdminMaintenance = () => import('../components/views/AdminMaintenance.vue');
const UsersCrud = () => import('../components/views/UsersCrud.vue');
const AdminUsersList = () => import('../components/views/AdminUsersList.vue');
const AdminUserDetail = () => import('../components/views/AdminUserDetail.vue');
const AdminUserTrips = () => import('../components/views/AdminUserTrips.vue');
const AdminUserRatings = () => import('../components/views/AdminUserRatings.vue');
const AdminUserRecommendations = () =>
    import('../components/views/AdminUserRecommendations.vue');
const AdminTrips = () => import('../components/views/AdminTrips.vue');
const AdminExcesoContribucion = () => import('../components/views/AdminExcesoContribucion.vue');
const AdminExcesoContribucionDetail = () => import('../components/views/AdminExcesoContribucionDetail.vue');
const AdminDonaciones = () => import('../components/views/AdminDonaciones.vue');
const AdminClubCarpoolear = () => import('../components/views/AdminClubCarpoolear.vue');
const UsersDeleteList = () => import('../components/views/UsersDeleteList.vue');
const BannedUsersList = () => import('../components/views/BannedUsersList.vue');
const AdminManualIdentityValidations = () => import('../components/views/AdminManualIdentityValidations.vue');
const AdminManualIdentityValidationReview = () => import('../components/views/AdminManualIdentityValidationReview.vue');
const AdminMpRejectedValidations = () => import('../components/views/AdminMpRejectedValidations.vue');
const AdminMpRejectedValidationDetail = () => import('../components/views/AdminMpRejectedValidationDetail.vue');
const AdminIdentityVerificationReport = () => import('../components/views/AdminIdentityVerificationReport.vue');
const AdminManualVerificationCompletionsReport = () => import('../components/views/AdminManualVerificationCompletionsReport.vue');
const AdminUserMigrationsList = () => import('../components/views/AdminUserMigrationsList.vue');
const AdminUserMigrationNew = () => import('../components/views/AdminUserMigrationNew.vue');
const Tickets = () => import('../components/views/Tickets.vue');
const TicketNew = () => import('../components/views/TicketNew.vue');
const TicketDetail = () => import('../components/views/TicketDetail.vue');
const MobileMenu = () => import('../components/views/MobileMenu.vue');
const MyAccount = () => import('../components/views/MyAccount.vue');
const AdminSupportTickets = () => import('../components/views/AdminSupportTickets.vue');
const AdminSupportTicketNew = () => import('../components/views/AdminSupportTicketNew.vue');
const AdminSupportTicketDetail = () => import('../components/views/AdminSupportTicketDetail.vue');
const AdminSupportReplyTemplates = () => import('../components/views/AdminSupportReplyTemplates.vue');
const AdminSupportReplyTemplateView = () => import('../components/views/AdminSupportReplyTemplateView.vue');
const AdminSupportReplyTemplateForm = () => import('../components/views/AdminSupportReplyTemplateForm.vue');
const AdminChangelogs = () => import('../components/views/AdminChangelogs.vue');
const AdminChangelogView = () => import('../components/views/AdminChangelogView.vue');
const AdminChangelogForm = () => import('../components/views/AdminChangelogForm.vue');
const AdminIncomeReport = () => import('../components/views/AdminIncomeReport.vue');
const AdminCarBrands = () => import('../components/views/AdminCarBrands.vue');
const AdminCarModels = () => import('../components/views/AdminCarModels.vue');
const AdminCarColors = () => import('../components/views/AdminCarColors.vue');
const AdminActionLogs = () => import('../components/views/AdminActionLogs.vue');

const UpdateProfile = () => import('../components/sections/UpdateProfile.vue');
const ChangePassword = () => import('../components/sections/ChangePassword.vue');
const ProfileCars = () => import('../components/sections/ProfileCars.vue');
const FriendsSetting = () => import('../components/sections/FriendsSetting.vue');
const FriendsRequest = () => import('../components/sections/FriendsRequest.vue');
const IdentityValidation = () => import('../components/sections/IdentityValidation.vue');
const ManualIdentityValidation = () => import('../components/sections/ManualIdentityValidation.vue');
const ClubCarpoolearSettings = () =>
    import('../components/sections/ClubCarpoolearSettings.vue');
const Debug = () => import('../components/sections/Debug.vue');

export default [
    {
        path: '/login',
        name: 'login',
        beforeEnter: guest,
        component: Login,
        meta: {
            actionbar: {
                header: {
                    logo: {
                        show: true
                    },
                    buttons: []
                }
            },
            background: {
                style: 'blue'
            }
        }
    },
    {
        path: '/register',
        name: 'register',
        beforeEnter: guest,
        component: Register,
        meta: {
            actionbar: {
                header: {
                    logo: {
                        show: true
                    },
                    buttons: []
                }
            },
            background: {
                style: 'blue'
            }
        }
    },
    {
        path: '/activate/:token',
        name: 'activate',
        beforeEnter: guest,
        component: Activate,
        props: true
    },
    {
        path: '/reset-password',
        name: 'reset-password',
        beforeEnter: guest,
        component: ResetPassword,
        props: true,
        meta: {
            actionbar: {
                header: {
                    logo: {
                        show: true
                    },
                    buttons: []
                }
            },
            background: {
                style: 'blue'
            }
        }
    },
    {
        path: '/reset-password/:token',
        name: 'reset-password-confirm',
        beforeEnter: guest,
        component: ResetPassword,
        props: true,
        meta: {
            actionbar: {
                header: {
                    logo: {
                        show: true
                    },
                    buttons: []
                }
            },
            background: {
                style: 'blue'
            }
        }
    },
    {
        path: '/mobile-menu',
        name: 'mobile-menu',
        component: MobileMenu,
        beforeEnter: auth,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'menu'
                },
                header: {
                    buttons: []
                }
            }
        }
    },
    {
        path: '/mi-cuenta',
        name: 'my-account',
        component: MyAccount,
        beforeEnter: (to, from, next) => {
            auth(to, from, () => redirectMyAccountOnDesktop(to, from, next));
        },
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'profile'
                },
                header: {
                    buttons: []
                }
            },
            background: {
                style: 'white'
            }
        }
    },
    {
        path: '/profile/:id',
        name: 'profile',
        component: Profile,
        props: true,
        beforeEnter: auth,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'profile'
                },
                header: {
                    titleKey: 'miPerfil',
                    buttons: ['back', 'menu']
                }
            }
        }
    },
    {
        path: '/donate',
        name: 'donate',
        component: DonationAfterRating,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'home'
                },
                header: {
                    titleKey: 'donar',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/club-carpoolear/welcome',
        name: 'club-carpoolear-welcome',
        component: ClubCarpoolearWelcome,
        beforeEnter: auth,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'home'
                },
                header: {
                    titleKey: 'clubCarpoolearWelcomePageTitle',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/donate-after-rating/:tripId',
        name: 'donate-after-rating',
        component: DonationAfterRating,
        props: true,
        beforeEnter: (to, from, next) => {
            if (!getAuthStore().checkLogin) {
                auth(to, from, next);
                return;
            }
            requireProfileThenIdentityValidation(to, from, next);
        },
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'home'
                },
                header: {
                    buttons: []
                }
            }
        }
    },
    {
        path: '/my-trips',
        name: 'my-trips',
        component: MyTrips,
        beforeEnter: (to, from, next) => {
            if (!getAuthStore().checkLogin) {
                auth(to, from, next);
                return;
            }
            requireIdentityPendingRatingsAndProfile(to, from, next);
        },
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'my-trips'
                },
                header: {
                    titleKey: 'misViajes',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/trips',
        name: 'trips',
        component: Trips,
        props: (route) => ({
            clearSearch:
                route.query.clearSearch === true ||
                route.query.clearSearch === 'true' ||
                route.query.clearSearch === '1',
            keepSearch:
                route.query.keepSearch === true ||
                route.query.keepSearch === 'true' ||
                route.query.keepSearch === '1'
        }),
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'home'
                },
                header: {
                    buttons: ['search']
                }
            }
        }
    },
    {
        path: '/trips/create',
        name: 'new-trip',
        component: NewTrip,
        beforeEnter: (to, from, next) => {
            if (!getAuthStore().checkLogin) {
                auth(to, from, next);
                return;
            }
            requireIdentityPendingRatingsAndProfile(to, from, next);
        },
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'new-trip'
                },
                header: {
                    titleKey: 'crearViaje',
                    buttons: ['clear']
                }
            }
        }
    },
    {
        path: '/trips/update/:id',
        name: 'update-trip',
        component: NewTrip,
        beforeEnter: auth,
        props: true,
        meta: {
            actionbar: {
                header: {
                    titleKey: 'editarViaje',
                    buttons: ['clear']
                }
            }
        }
    },
    {
        path: '/live/:token',
        name: 'live_location_public',
        component: LiveLocationPublic,
        props: true,
        meta: {
            actionbar: {
                footer: { show: true, active_id: 'home' },
                header: { titleKey: 'liveLocationTitle', buttons: ['back'] }
            }
        }
    },
    {
        path: '/trips/:id/live',
        name: 'trip_live_share',
        component: LiveLocationShare,
        beforeEnter: (to, from, next) => {
            if (!getAuthStore().checkLogin) {
                auth(to, from, next);
                return;
            }
            requireProfileThenIdentityValidation(to, from, next);
        },
        props: true,
        meta: {
            actionbar: {
                footer: { show: true, active_id: 'home' },
                header: { titleKey: 'liveLocationTitle', buttons: ['back'] }
            }
        }
    },
    {
        path: '/trips/:id/ubicacion',
        name: 'trip_live_view',
        component: LiveLocationTrip,
        beforeEnter: (to, from, next) => {
            if (!getAuthStore().checkLogin) {
                auth(to, from, next);
                return;
            }
            requireProfileThenIdentityValidation(to, from, next);
        },
        props: true,
        meta: {
            actionbar: {
                footer: { show: true, active_id: 'home' },
                header: { titleKey: 'liveLocationTitle', buttons: ['back'] }
            }
        }
    },
    {
        path: '/trips/:id',
        name: 'detail_trip',
        component: Trip,
        beforeEnter: (to, from, next) => {
            if (!getAuthStore().checkLogin) {
                auth(to, from, next);
                return;
            }
            requireIdentityPendingRatingsAndProfile(to, from, next);
        },
        props: true,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'home'
                },
                header: {
                    titleKey: 'viaje',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/trips/:id/:location',
        name: 'detail_trip_location',
        component: Trip,
        beforeEnter: (to, from, next) => {
            if (!getAuthStore().checkLogin) {
                auth(to, from, next);
                return;
            }
            requireIdentityPendingRatingsAndProfile(to, from, next);
        },
        props: true,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'home'
                },
                header: {
                    titleKey: 'viaje',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/notifications',
        name: 'notifications',
        component: Notifications,
        beforeEnter: auth,
        props: true,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'notifications'
                },
                header: {
                    titleKey: 'notificaciones'
                }
            }
        }
    },
    {
        path: '/soporte',
        name: 'tickets',
        component: Tickets,
        beforeEnter: auth,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'notifications'
                },
                header: {
                    titleKey: 'soporte'
                }
            }
        }
    },
    {
        path: '/soporte/nuevo',
        name: 'ticket-new',
        component: TicketNew,
        beforeEnter: auth,
        meta: {
            actionbar: {
                header: {
                    titleKey: 'crearTicket',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/soporte/:id',
        name: 'ticket-detail',
        component: TicketDetail,
        props: true,
        beforeEnter: auth,
        meta: {
            actionbar: {
                header: {
                    titleKey: 'detalleTicket',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/setting',
        component: Settings,
        beforeEnter: auth,
        children: [
            {
                path: 'profile',
                name: 'profile_update',
                component: UpdateProfile,
                meta: {
                    tab: 'profile',
                    actionbar: {
                        footer: {
                            show: true,
                            active_id: 'profile'
                        },
                        header: {
                            titleKey: 'editarPerfil',
                            buttons: ['menu']
                        }
                    }
                }
            },
            {
                path: 'password',
                name: 'profile_password',
                component: ChangePassword,
                meta: {
                    tab: 'profile',
                    actionbar: {
                        footer: {
                            show: true,
                            active_id: 'profile'
                        },
                        header: {
                            titleKey: 'cambiarPassword',
                            buttons: ['menu']
                        }
                    }
                }
            },
            {
                path: 'cars',
                name: 'profile_cars',
                component: ProfileCars,
                meta: {
                    tab: 'cars',
                    actionbar: {
                        footer: {
                            show: true,
                            active_id: 'profile'
                        },
                        header: {
                            titleKey: 'autos',
                            buttons: ['menu']
                        }
                    }
                }
            },
            {
                path: 'friends',
                name: 'friends_setting',
                component: FriendsSetting,
                meta: {
                    tab: 'friends',
                    actionbar: {
                        footer: {
                            show: true,
                            active_id: 'profile'
                        },
                        header: {
                            titleKey: 'misAmigos',
                            buttons: ['menu']
                        }
                    }
                }
            },
            {
                path: 'friends/search',
                name: 'friends_search',
                component: FriendsRequest,
                meta: {
                    tab: 'friends',
                    actionbar: {
                        header: {
                            titleKey: 'buscarAmigos',
                            buttons: ['back']
                        }
                    }
                }
            },
            {
                path: 'identity-validation',
                name: 'identity_validation',
                component: IdentityValidation,
                beforeEnter: profileComplete,
                meta: {
                    tab: 'identity_validation',
                    actionbar: {
                        footer: {
                            show: true,
                            active_id: 'profile'
                        },
                        header: {
                            titleKey: 'validarIdentidad',
                            buttons: ['menu']
                        }
                    }
                }
            },
            {
                path: 'identity-validation/manual',
                name: 'identity_validation_manual',
                component: ManualIdentityValidation,
                beforeEnter: profileComplete,
                meta: {
                    tab: 'identity_validation',
                    actionbar: {
                        footer: {
                            show: true,
                            active_id: 'profile'
                        },
                        header: {
                            titleKey: 'validacionManual',
                            buttons: ['back']
                        }
                    }
                }
            },
            {
                path: 'club-carpoolear',
                name: 'club_carpoolear_settings',
                component: ClubCarpoolearSettings,
                beforeEnter: profileComplete,
                meta: {
                    tab: 'club_carpoolear',
                    actionbar: {
                        footer: {
                            show: true,
                            active_id: 'profile'
                        },
                        header: {
                            titleKey: 'clubCarpoolearSettingsTitle',
                            buttons: ['menu']
                        }
                    }
                }
            },
            {
                path: 'debug',
                name: 'debug_setting',
                component: Debug,
                meta: {
                    tab: 'debug',
                    actionbar: {
                        footer: {
                            show: true,
                            active_id: 'profile'
                        },
                        header: {
                            titleKey: 'debug',
                            buttons: ['menu']
                        }
                    }
                }
            }
        ]
    },
    {
        path: '/conversations',
        name: 'conversations-list',
        component: ConversationList,
        beforeEnter: (to, from, next) => {
            if (!getAuthStore().checkLogin) {
                auth(to, from, next);
                return;
            }
            requireIdentityPendingRatingsAndProfile(to, from, next);
        },
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'messages'
                },
                header: {
                    titleKey: 'mensajes'
                }
            },
            background: {
                style: 'white'
            }
        },
        children: [
            {
                path: ':id',
                name: 'conversation-chat',
                component: ConversationChat,
                props: true,
                meta: {
                    hide: true,
                    actionbar: {
                        footer: {
                            active_id: 'messages'
                        },
                        header: {
                            titleKey: 'conversacion',
                            buttons: ['back']
                        }
                    },
                    background: {
                        style: 'white'
                    }
                }
            }
        ]
    },
    {
        path: '/about',
        name: 'acerca_de',
        component: About,
        meta: {
            actionbar: {
                header: {
                    titleKey: 'acercaDe',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/transactions',
        name: 'transacciones',
        component: Transactions,
        meta: {
            actionbar: {
                header: {
                    titleKey: 'transacciones',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/terminos',
        name: 'terms',
        component: TermsAndConditions,
        meta: {
            actionbar: {
                header: {
                    titleKey: 'terminos',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/preguntas-frecuentes',
        name: 'faq',
        component: StaticHtmlPage,
        props: {
            pageSlug: 'faq',
            pageTitleKey: 'preguntasFrecuentes'
        },
        meta: {
            actionbar: {
                header: {
                    titleKey: 'preguntasFrecuentes',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/division-de-gastos',
        name: 'division_de_gastos',
        component: StaticHtmlPage,
        props: {
            pageSlug: 'division-de-gastos',
            pageTitleKey: 'divisionDeGastos'
        },
        meta: {
            actionbar: {
                header: {
                    titleKey: 'divisionDeGastos',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/verificacion-cuenta',
        name: 'verificacion_cuenta',
        component: StaticHtmlPage,
        props: {
            pageSlug: 'verificacion-cuenta',
            pageTitleKey: 'validarIdentidad'
        },
        meta: {
            actionbar: {
                header: {
                    titleKey: 'validarIdentidad',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/un-litro-para-carpoolear',
        name: 'un_litro_para_carpoolear',
        component: UnLitroParaCarpoolear,
        meta: {
            actionbar: {
                header: {
                    titleKey: 'unLitroParaCarpoolear',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin',
        name: 'admin-dashboard',
        component: AdminDashboard,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminDashboardTitle',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/graficos',
        name: 'admin-page',
        component: AdminPage,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminPage',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/maintenance',
        name: 'admin-maintenance',
        component: AdminMaintenance,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.MaintenanceManage,
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminMaintenanceTitle',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/users/:userId([0-9]+)/trips',
        name: 'admin-users-trips',
        component: AdminUserTrips,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminUsuariosVerViajes',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/users/:userId([0-9]+)/ratings',
        name: 'admin-users-ratings',
        component: AdminUserRatings,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminUsuariosVerCalificaciones',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/users/:userId([0-9]+)/recommendations',
        name: 'admin-users-recommendations',
        component: AdminUserRecommendations,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminUsuariosVerReferencias',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/users/:userId([0-9]+)/edit',
        name: 'admin-users-edit',
        component: UsersCrud,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminUsers',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/users/:userId([0-9]+)',
        name: 'admin-users-user',
        component: AdminUserDetail,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminUsers',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/user-migrations',
        name: 'admin-user-migrations',
        component: AdminUserMigrationsList,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'migrarUsuarios',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/user-migrations/new',
        name: 'admin-user-migration-new',
        component: AdminUserMigrationNew,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'migrarUsuarios',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/users',
        name: 'admin-users',
        component: AdminUsersList,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminUsers',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/trips',
        name: 'admin-trips',
        component: AdminTrips,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminTrips',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/exceso-contribucion',
        name: 'admin-exceso-contribucion',
        component: AdminExcesoContribucion,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.TripsExcessContribution,
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'excesoContribucion',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/exceso-contribucion/:tripId',
        name: 'admin-exceso-contribucion-detail',
        component: AdminExcesoContribucionDetail,
        props: true,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.TripsExcessContribution,
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'excesoContribucion',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/donaciones',
        name: 'admin-donaciones',
        component: AdminDonaciones,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.DonationsManage,
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminDonaciones',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/club-carpoolear',
        name: 'admin-club-carpoolear',
        component: AdminClubCarpoolear,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.DonationsManage,
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminClubCarpoolear',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/users-delete-list',
        name: 'admin-users-delete-list',
        component: UsersDeleteList,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'pedidosDeEliminacionDeCuenta',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/banned-users',
        name: 'admin-banned-users',
        component: BannedUsersList,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.UsersBannedList,
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'usuariosBloqueados',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/manual-identity-validations',
        name: 'admin-manual-identity-validations',
        component: AdminManualIdentityValidations,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'validacionesManuales',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/manual-verification-completions-report',
        name: 'admin-manual-verification-completions-report',
        component: AdminManualVerificationCompletionsReport,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.IdentityManualReview,
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminNavReporteVerificacionesManuales',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/manual-identity-validations/:id',
        name: 'admin-manual-identity-validation-review',
        component: AdminManualIdentityValidationReview,
        props: true,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'revisarSolicitud',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/support-tickets',
        name: 'admin-support-tickets',
        component: AdminSupportTickets,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'soporte',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/action-logs',
        name: 'admin-action-logs',
        component: AdminActionLogs,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.AuditView,
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminNavActionLogs',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/support-tickets/new',
        name: 'admin-support-ticket-new',
        component: AdminSupportTicketNew,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'crearTicket',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/support-tickets/response-templates',
        name: 'admin-support-reply-templates',
        component: AdminSupportReplyTemplates,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'plantillasRespuestas',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/support-tickets/response-templates/new',
        name: 'admin-support-reply-template-new',
        component: AdminSupportReplyTemplateForm,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'nuevaPlantillaRespuesta',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/support-tickets/response-templates/:templateId/edit',
        name: 'admin-support-reply-template-edit',
        component: AdminSupportReplyTemplateForm,
        props: true,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'editarPlantillaRespuesta',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/support-tickets/response-templates/:templateId',
        name: 'admin-support-reply-template-view',
        component: AdminSupportReplyTemplateView,
        props: true,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'detallePlantillaRespuesta',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/changelogs',
        name: 'admin-changelogs',
        component: AdminChangelogs,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.ChangelogsManage,
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminNavChangelog',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/income-report',
        name: 'admin-income-report',
        component: AdminIncomeReport,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.IncomeReportView,
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminNavReporteIngresos',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/changelogs/new',
        name: 'admin-changelog-new',
        component: AdminChangelogForm,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.ChangelogsManage,
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'nuevoChangelog',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/changelogs/:changelogId/edit',
        name: 'admin-changelog-edit',
        component: AdminChangelogForm,
        props: true,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.ChangelogsManage,
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'editarChangelog',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/changelogs/:changelogId',
        name: 'admin-changelog-view',
        component: AdminChangelogView,
        props: true,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.ChangelogsManage,
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'detalleChangelog',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/car-brands',
        name: 'admin-car-brands',
        component: AdminCarBrands,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.CarCatalog,
            actionbar: {
                footer: { show: true, active_id: 'admin' },
                header: { titleKey: 'adminCarBrands', buttons: ['back'] }
            }
        }
    },
    {
        path: '/admin/car-brands/:brandId/models',
        name: 'admin-car-models',
        component: AdminCarModels,
        props: true,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.CarCatalog,
            actionbar: {
                footer: { show: true, active_id: 'admin' },
                header: { titleKey: 'adminCarModels', buttons: ['back'] }
            }
        }
    },
    {
        path: '/admin/car-colors',
        name: 'admin-car-colors',
        component: AdminCarColors,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.CarCatalog,
            actionbar: {
                footer: { show: true, active_id: 'admin' },
                header: { titleKey: 'adminCarColors', buttons: ['back'] }
            }
        }
    },
    {
        path: '/admin/support-tickets/:id',
        name: 'admin-support-ticket-detail',
        component: AdminSupportTicketDetail,
        props: true,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'detalleTicket',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/admin/mercado-pago-rejected-validations',
        name: 'admin-mp-rejected-validations',
        component: AdminMpRejectedValidations,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'rechazosMercadoPago',
                    buttons: []
                }
            }
        }
    },
    {
        path: '/admin/mercado-pago-rejected-validations/:id',
        name: 'admin-mp-rejected-validation-detail',
        component: AdminMpRejectedValidationDetail,
        props: true,
        beforeEnter: authAdmin,
        meta: {
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'detalleRechazoMp',
                    buttons: ['back']
                }
            }
        }
    },
    ...(import.meta.env.DEV
        ? [
            {
                path: '/preview/donation-after-rating/:tripId?',
                name: 'preview-donation-after-rating',
                component: DonationAfterRating,
                props: (route) => ({
                    tripId: route.params.tripId || '0',
                    preview: true
                }),
                meta: {
                    actionbar: {
                        footer: {
                            show: true,
                            active_id: 'home'
                        },
                        header: {
                            buttons: []
                        }
                    }
                }
            },
            {
                path: '/preview/rate-pending-passenger',
                name: 'preview-rate-pending-passenger',
                component: PreviewRatePendingPassenger,
                meta: {
                    actionbar: {
                        footer: {
                            show: true,
                            active_id: 'my-trips'
                        },
                        header: {
                            buttons: []
                        }
                    }
                }
            }
        ]
        : []),
    {
        path: '/admin/identity-verification-report',
        name: 'admin-identity-verification-report',
        component: AdminIdentityVerificationReport,
        beforeEnter: authAdmin,
        meta: {
            adminPermission: ADMIN_PERMISSIONS.IdentityStats,
            actionbar: {
                footer: {
                    show: true,
                    active_id: 'admin'
                },
                header: {
                    titleKey: 'adminNavReporteVerificaciones',
                    buttons: ['back']
                }
            }
        }
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: '/trips'
    }
];
