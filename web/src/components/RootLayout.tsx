import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router";

export const RootLayout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const handleUnauthorized = () => {
      navigate("/login", { replace: true });
    };

    window.addEventListener("auth_unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth_unauthorized", handleUnauthorized);
  }, [navigate]);

  return (
    <main>
      <Outlet />
    </main>
  );
};