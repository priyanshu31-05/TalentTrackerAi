import { createBrowserRouter } from "react-router-dom";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import Home from './features/interview/pages/Home'
import Protected from "./features/auth/components/Protected";
import Interview from "./features/interview/pages/Interview";




const ErrorPage = () => {
  return <div>404 Not Found</div>;
};

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Protected><Home /></Protected>,
    errorElement: <ErrorPage />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/interview/:id",
    element: <Protected><Interview /></Protected>,
    errorElement: <ErrorPage />,
  },
  {
    path: "*",
    element: <ErrorPage />,
  },
]);