import React, { Suspense, lazy } from 'react'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'
import { CircularProgress, Box } from '@mui/material'
import HomePage from './pages/HomePage'
import { Layout } from './components/Layout'
import EntityHomeRoute from './components/EntityHomeRoute'
import { ROUTES } from './resources/routes-constants'

/** Route-level splits: public entity hosts (/communicator via GetView) skip admin/auth graph. */
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const ConfirmEmailPage = lazy(() => import('./pages/ConfirmEmailPage'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'))
const ChangePasswordPage = lazy(() => import('./pages/ChangePasswordPage'))
const ShareRedeemPage = lazy(() => import('./pages/ShareRedeemPage'))
const AdminPage = lazy(() => import('./pages/AdminPage/AdminPage'))
const TestPage = lazy(() => import('./pages/TestPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

const RouteFallback: React.FC = () => (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress size={28} />
    </Box>
)

const RootComponent: React.FC = () => {
    return (
        <Router>
            <Layout name={'Layout'}>
                <Suspense fallback={<RouteFallback />}>
                    <Routes>
                        <Route path={ROUTES.HOMEPAGE_ROUTE} element={<HomePage />} />
                        <Route path={ROUTES.TEST_ROUTE} element={<TestPage />} />
                        <Route path={ROUTES.TEST_ROUTE + '/:id'} element={<TestPage />} />
                        <Route path={ROUTES.EXPLORER_ROUTE} element={<AdminPage />} />
                        <Route path={ROUTES.EXPLORER_ROUTE + '/:id'} element={<AdminPage />} />
                        <Route path={ROUTES.LOGIN_ROUTE} element={<LoginPage />} />
                        <Route path={ROUTES.REGISTER_ROUTE} element={<RegisterPage />} />
                        {/* Public: must be before /:id so auth helpers / share are not treated as entities */}
                        <Route path={ROUTES.CONFIRM_EMAIL_ROUTE} element={<ConfirmEmailPage />} />
                        <Route path={ROUTES.FORGOT_PASSWORD_ROUTE} element={<ForgotPasswordPage />} />
                        <Route path={ROUTES.RESET_PASSWORD_ROUTE} element={<ResetPasswordPage />} />
                        <Route path={ROUTES.CHANGE_PASSWORD_ROUTE} element={<ChangePasswordPage />} />
                        <Route path={ROUTES.SHARE_ROUTE} element={<ShareRedeemPage />} />
                        {/* C2: /{guid}, /{guid}-{slug}, /{guid}/{anything} — id alone resolves */}
                        <Route path="/:id/*" element={<EntityHomeRoute />} />
                        <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                </Suspense>
            </Layout>
        </Router>
    )
}

export default RootComponent
