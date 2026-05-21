import { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router";
import { Box, Button, TextField, Typography, Container, Alert, Link } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { authService } from "../api/services";

interface ApiErrorResponse {
  error?: string | Array<{ message: string }>;
}

export const Register = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const registerMutation = useMutation({
    mutationFn: authService.register,
    onSuccess: () => {
      navigate("/", { replace: true });
    },
    onError: (err: Error | AxiosError<ApiErrorResponse>) => {
      if (axios.isAxiosError(err) && err.response?.data) {
        const errorData = err.response.data.error;

        if (typeof errorData === "string") {
          setError(errorData);
        } else if (errorData?.issues && Array.isArray(errorData.issues)) {
          setError(errorData.issues[0]?.message || "Validation error");
        } else if (errorData?.message) {
          setError(errorData.message);
        } else {
          setError("Registration failed");
        }
      } else {
        setError("Network error");
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("The password must be at least 8 characters long");
      return;
    }

    registerMutation.mutate({ email, password });
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box
        sx={{
          marginTop: 8,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Typography component="h1" variant="h5">
          Sign up for Treatise
        </Typography>

        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending ? "Creating..." : "Sign Up"}
          </Button>

          <Box sx={{ textAlign: "center" }}>
            <Link component={RouterLink} to="/login" variant="body2">
              {"Already have an account? Sign in"}
            </Link>
          </Box>
        </Box>
      </Box>
    </Container>
  );
};