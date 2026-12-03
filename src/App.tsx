import { lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/auth/ProtectedRoute'
import Layout from './components/Layout'
import { AuthProvider } from './context/AuthContext'
import { FavoritesProvider } from './context/FavoritesContext'
import { ToastProvider } from './context/ToastContext'
import { LangProvider } from './i18n/LangContext'
import Home from './pages/Home'
import NotFound from './pages/NotFound'

// Ленивая загрузка (React.lazy + Suspense в Layout): каждая страница — отдельный JS-чанк
const About = lazy(() => import('./pages/About'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const Works = lazy(() => import('./pages/Works'))
const WorkDetail = lazy(() => import('./pages/WorkDetail'))
const Favorites = lazy(() => import('./pages/Favorites'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Plans = lazy(() => import('./pages/Plans'))
const PlanDetail = lazy(() => import('./pages/PlanDetail'))
const Profile = lazy(() => import('./pages/Profile'))
const ProfileOverview = lazy(() => import('./pages/ProfileOverview'))
const ProfileFavorites = lazy(() => import('./pages/ProfileFavorites'))
const ProfileReflections = lazy(() => import('./pages/ProfileReflections'))
const Biography = lazy(() => import('./pages/Biography'))
const Today = lazy(() => import('./pages/Today'))
const Music = lazy(() => import('./pages/Music'))
const World = lazy(() => import('./pages/World'))
const Quiz = lazy(() => import('./pages/Quiz'))
const Offline = lazy(() => import('./pages/Offline'))
const LegacyRedirect = lazy(() => import('./pages/LegacyRedirect'))

export default function App() {
  return (
    <LangProvider>
      <ToastProvider>
        <AuthProvider>
          <FavoritesProvider>
            <BrowserRouter>
              <Routes>
                {/* Общий layout для всех страниц */}
                <Route element={<Layout />}>
                  <Route index element={<Home />} />
                  <Route path="about" element={<About />} />
                  <Route path="login" element={<Login />} />
                  <Route path="signup" element={<Signup />} />

                  {/* Основная сущность: список и динамический маршрут деталей */}
                  <Route path="works">
                    <Route index element={<Works />} />
                    <Route path=":id" element={<WorkDetail />} />
                  </Route>
                  <Route path="favorites" element={<Favorites />} />

                  <Route path="biography" element={<Biography />} />
                  <Route path="today" element={<Today />} />
                  <Route path="music" element={<Music />} />
                  <Route path="world" element={<World />} />
                  <Route path="quiz" element={<Quiz />} />
                  <Route path="offline" element={<Offline />} />

                  {/* Только для авторизованных */}
                  <Route element={<ProtectedRoute />}>
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="plans">
                      <Route index element={<Plans />} />
                      <Route path=":planId" element={<PlanDetail />} />
                    </Route>
                    {/* Вложенный layout профиля с вкладками */}
                    <Route path="profile" element={<Profile />}>
                      <Route index element={<ProfileOverview />} />
                      <Route path="favorites" element={<ProfileFavorites />} />
                      <Route path="reflections" element={<ProfileReflections />} />
                    </Route>
                  </Route>

                  {/* Старые адреса из первой версии сайта */}
                  <Route path="poems" element={<Navigate to="/works?type=poem" replace />} />
                  <Route path="poems/:id" element={<LegacyRedirect kind="poem" />} />
                  <Route path="words" element={<Navigate to="/works?type=word" replace />} />
                  <Route path="words/:id" element={<LegacyRedirect kind="word" />} />

                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </FavoritesProvider>
        </AuthProvider>
      </ToastProvider>
    </LangProvider>
  )
}
