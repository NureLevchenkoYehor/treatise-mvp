import { useParams, useNavigate } from "react-router";
import {
  Box,
  Button,
  Typography,
  Container,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  Divider,
} from "@mui/material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { analyticsService, essaysService } from "../api/services";
import type { ApiErrorResponse } from "../api/types";

export const EssayView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");

  const hasLoggedRetention = useRef(false);

  const { data: essay, isLoading, error: queryError } = useQuery({
    queryKey: ["essay", id],
    queryFn: () => essaysService.getById(id ?? ""),
    enabled: !!id,
  });

  const reviewMutation = useMutation({
    mutationFn: () => essaysService.requestReview(id ?? ""),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["essay", id] });
      queryClient.invalidateQueries({ queryKey: ["essays"] });
    },
    onError: (err: Error | AxiosError<ApiErrorResponse>) => {
      if (axios.isAxiosError(err) && err.response?.data) {
        const errorData = err.response.data.error;
        if (typeof errorData === "string") {
          setError(errorData);
        } else if (errorData?.message) {
          setError(errorData.message);
        } else {
          setError("Failed to request review");
        }
      } else {
        setError("Network error");
      }
    },
  });

  const analyticsMutation = useMutation({
    mutationFn: ({ eventType, payload }: { eventType: string; payload: string }) =>
      analyticsService.logEvent(eventType, payload),
  });

  useEffect(() => {
    if (essay && essay.status === "REVIEWED") {
      const viewedEssaysRaw = localStorage.getItem("viewed_reviews");
      const viewedEssays: string[] = viewedEssaysRaw ? JSON.parse(viewedEssaysRaw) : [];

      if (!viewedEssays.includes(essay.id) && !hasLoggedRetention.current) {
        hasLoggedRetention.current = true;

        viewedEssays.push(essay.id);
        localStorage.setItem("viewed_reviews", JSON.stringify(viewedEssays));

        analyticsMutation.mutate({
          eventType: "viewed_review",
          payload: JSON.stringify({ essayId: essay.id }),
        });
      }
    }
  }, [essay, analyticsMutation]);

  const getStatusChip = (status: string) => {
    switch (status) {
      case "DRAFT":
        return <Chip label="Saved (Read-Only)" />;
      case "PENDING_REVIEW":
        return <Chip label="Pending Expert Review" color="warning" />;
      case "REVIEWED":
        return <Chip label="Reviewed by Expert" color="success" />;
      default:
        return <Chip label={status} />;
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (queryError || !essay) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error">Failed to load the requested essay.</Alert>
        <Button onClick={() => navigate("/")} sx={{ mt: 2 }}>Back to Dashboard</Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Button onClick={() => navigate("/")} sx={{ mb: 3 }}>
        &larr; Back to Dashboard
      </Button>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: "bold" }}>
            {essay.title}
          </Typography>
          {getStatusChip(essay.status)}
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Box className="markdown-body">
          <ReactMarkdown>{essay.content}</ReactMarkdown>
        </Box>

        {essay.status === "DRAFT" && (
          <Box sx={{ mt: 4, pt: 3, borderTop: "1px solid #e0e0e0", textAlign: "center" }}>
            <Typography variant="body1" sx={{ mb: 2, color: "text.secondary" }}>
              Ready to challenge your logic? Submit this essay to request a comprehensive review from a human expert.
            </Typography>
            <Button
              variant="contained"
              color="warning"
              size="large"
              onClick={() => reviewMutation.mutate()}
              disabled={reviewMutation.isPending}
            >
              {reviewMutation.isPending ? "Submitting..." : "Request Human Review"}
            </Button>
          </Box>
        )}
      </Paper>

      {/* EXPERT REVIEW SECTION */}
      {essay.status === "PENDING_REVIEW" && (
        <Alert severity="info" sx={{ p: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
            Review Status: In Queue
          </Typography>
          Our human reviewers are assessing your work. Feedback is typically populated within 24 hours.
        </Alert>
      )}

      {essay.status === "REVIEWED" && essay.review && (
        <Paper elevation={3} sx={{ p: 4, borderLeft: "6px solid #2e7d32", backgroundColor: "#f8fbf8" }}>
          <Typography variant="h5" component="h2" sx={{ color: "success.main", fontWeight: "bold", mb: 2 }}>
            Expert Feedback
          </Typography>
          <Typography variant="body1" sx={{ whiteSpace: "pre-line", mb: 4 }}>
            {essay.review.summary}
          </Typography>

          <Divider sx={{ mb: 2 }} />

          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Help us evaluate this interaction. Please answer a brief 3-question survey.
            </Typography>
            {/* Replace with actual Tally or Google Forms URL string */}
            <Button
              variant="outlined"
              color="success"
              href="https://forms.gle/ebyR9aYj9P7zbR51A"
              target="_blank"
              rel="noopener noreferrer"
            >
              Complete Alpha Feedback Survey
            </Button>
          </Box>
        </Paper>
      )}
    </Container>
  );
};