import { createBrowserRouter, RouterProvider } from "react-router";
import { RootLayout } from "./components/RootLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Login, Register, Dashboard, Editor, EssayView } from "./pages";

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
      
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/", element: <Dashboard /> },
          { path: "/editor", element: <Editor /> },
          { path: "/essays/:id", element: <EssayView /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}