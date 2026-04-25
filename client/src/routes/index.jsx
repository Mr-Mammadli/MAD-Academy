
import AdminRoot from "../pages/admin/Adminroot";
import Dashboard from "../pages/admin/Dashboard";
import Contact from "../pages/client/Contact";
import Courses from "../pages/client/Courses";
import Home from "../pages/client/Home";
import News from "../pages/client/News";
import Root from "../pages/client/Root";
import Teachers from "../pages/client/Teachers";
import NewsDetil from "../pages/client/NewsDetail";
import CoursesAdmin from "../pages/admin/CoursesAdmin";
import TeachersAdmin from "../pages/admin/TeachersAdmin";
import AdminsAdmin from "../pages/admin/AdminsAdmin";
import NewsAdmin from "../pages/admin/NewsAdmin";
import UsersAdmin from "../pages/admin/UsersAdmin";
import ContactsAdmin from "../pages/admin/ContactsAdmin";
import PurchasesAdmin from "../pages/admin/PurchasesAdmin";
import LoginToAdmin from "../pages/admin/LoginToAdmin";
import FavoritesPage from "../pages/client/FavoritesPage";
import CartPage from "../pages/client/CartPage";
import SignUp from "../pages/client/SignUp";
import Profile from "../pages/client/Profile";
import AdminProfile from "../pages/admin/AdminProfile";
import TeacherProfile from "../pages/client/TeacherProfile";
import CourseDetail from "../pages/client/CourseDetail";
import About from "../pages/client/About";
import Privacy from "../pages/client/Privacy";
import Terms from "../pages/client/Terms";
import Payments from "../pages/client/Payments";
import Login from "../pages/client/Login";

import AdminProtectedRoute from "../components/admin/AdminProtectedRoute";

const ROUTES = [
  {
      path: "/",
      element: <Root />,
      children: [
          {
              path: "/",
              element: <Home />
          },
          {
              path: "courses",
              element: <Courses />
          },
          {
              path: "news",
              element: <News />
          },
          {
              path: "favs",
              element: <FavoritesPage />
          },
          {
              path: "cart",
              element: <CartPage />
          },
          {
            path: "teachers",
            element: <Teachers />
        },
        {
            path: "teachers/:id",
            element: <TeacherProfile />
        },
        {
            path: "courses/:id",
            element: <CourseDetail />
        },
          {
            path: "signup",
            element: <SignUp />
        },
          {
            path: "profile",
            element: <Profile />
        },
          {
              path: "contact",
              element: <Contact />
          },
          {
              path: "news/:id",
              element: <NewsDetil />
          },
        {
            path: "about",
            element: <About />
        },
        {
            path: "privacy",
            element: <Privacy />
        },
        {
            path: "terms",
            element: <Terms />
        },
        {
            path: "payments",
            element: <Payments />
        },
        {
            path: "login",
            element: <Login />
        }
    ]
},
  {
      path: "/admin",
      element: <LoginToAdmin />
  },
  {
      path: "/73QmFV5$1cNlDzO!S6p9oWvXr8Kt2yG3JhU*AqIbR7dExP4gTfHnZsYwMeCaB0iL",
      element: <AdminProtectedRoute><AdminRoot /></AdminProtectedRoute>,
      children: [
          {
              path: "dashboard",
              element: <Dashboard />
          },
          {
              path: "admincourses",
              element: <CoursesAdmin />
          },
          {
              path: "adminteachers",
              element: <TeachersAdmin />
          },
          {
              path: "adminadmins",
              element: <AdminsAdmin />
          },
          {
              path: "adminnews",
              element: <NewsAdmin />
          },
          {
              path: "adminusers",
              element: <UsersAdmin />
          },
          {
              path: "admincontacts",
              element: <ContactsAdmin />
          },
          {
              path: "adminprofile",
              element: <AdminProfile />
          },
          {
              path: "adminpurchases",
              element: <PurchasesAdmin />
          }
      ]
  }
];

export default ROUTES;
