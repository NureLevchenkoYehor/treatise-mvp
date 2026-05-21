import { useState } from "react";
import { useNavigate } from "react-router";
import {
  Box,
  Button,
  TextField,
  Typography,
  Container,
  Paper,
  Alert,
  LinearProgress
} from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import ReactMarkdown from "react-markdown";
import { essaysService } from "../api/services";
import type { ApiErrorResponse } from "../api/types";

export const Editor = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  const MIN_CHARS = 500;
  const isContentValid = content.length >= MIN_CHARS;
  const isTitleValid = title.length >= 3 && title.length <= 100;

  const createMutation = useMutation({
    mutationFn: essaysService.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["essays"] });
      navigate(`/essays/${data.id}`);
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
          setError("Failed to publish essay");
        }
      } else {
        setError("Network error");
      }
    },
  });

  const handleSubmit = () => {
    setError("");
    if (!isTitleValid || !isContentValid) {
      setError("Please ensure the title and content meet the minimum requirements.");
      return;
    }
    createMutation.mutate({ title, content });
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4, height: "calc(100vh - 100px)", display: "flex", flexDirection: "column" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" component="h1">
          Draft New Essay
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          disabled={!isTitleValid || !isContentValid || createMutation.isPending}
        >
          {createMutation.isPending ? "Publishing..." : "Publish Essay"}
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TextField
        fullWidth
        label="Essay Title"
        variant="outlined"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        sx={{ mb: 2 }}
        error={title.length > 0 && !isTitleValid}
        helperText="Between 3 and 100 characters"
      />

      <Box sx={{ mb: 1, display: "flex", alignItems: "center", gap: 2 }}>
        <Typography variant="body2" color={isContentValid ? "success.main" : "error.main"}>
          Characters: {content.length} / {MIN_CHARS} minimum
        </Typography>
        <Box sx={{ flexGrow: 1 }}>
          <LinearProgress
            variant="determinate"
            value={Math.min((content.length / MIN_CHARS) * 100, 100)}
            color={isContentValid ? "success" : "error"}
          />
        </Box>
      </Box>

      <Box sx={{ display: "flex", gap: 2, flexGrow: 1, minHeight: 0 }}>
        <Paper elevation={2} sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <TextField
            multiline
            fullWidth
            placeholder="Write your essay in Markdown format here... Note: You cannot edit it after publishing."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            sx={{
              height: "100%",
              "& .MuiInputBase-root": {
                height: "100%",
                alignItems: "flex-start",
                overflowY: "auto",
              },
              "& fieldset": { border: "none" }
            }}
          />
        </Paper>

        <Paper
          elevation={2}
          sx={{
            flex: 1,
            p: 3,
            overflowY: "auto",
            backgroundColor: "#fafafa"
          }}
        >
          {content ? (
            <ReactMarkdown>{content}</ReactMarkdown>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic" }}>
              Markdown preview will appear here...
            </Typography>
          )}
        </Paper>
      </Box>
    </Container>
  );
};