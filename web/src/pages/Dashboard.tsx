import { useNavigate } from "react-router";
import {
  Box,
  Button,
  Typography,
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { essaysService } from "../api/services";

const formatDate = (isoString: string) => {
  return new Date(isoString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const Dashboard = () => {
  const navigate = useNavigate();

  const { data: essays, isLoading, error } = useQuery({
    queryKey: ["essays"],
    queryFn: essaysService.getAll,
  });

  const getStatusChip = (status: string) => {
    switch (status) {
      case "DRAFT":
        return <Chip label="Draft" size="small" />;
      case "PENDING_REVIEW":
        return <Chip label="Pending Review" size="small" color="warning" />;
      case "REVIEWED":
        return <Chip label="Reviewed" size="small" color="success" />;
      default:
        return <Chip label={status} size="small" />;
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">Failed to load essays.</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" component="h1">
          My Essays
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => navigate("/editor")}
        >
          Create New Essay
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="essays table">
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell align="center">Status</TableCell>
              <TableCell align="right">Created At</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!essays || essays.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No essays found. Start by creating a new one.
                </TableCell>
              </TableRow>
            ) : (
              essays.map((essay) => (
                <TableRow
                  key={essay.id}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell component="th" scope="row">
                    {essay.title}
                  </TableCell>
                  <TableCell align="center">
                    {getStatusChip(essay.status)}
                  </TableCell>
                  <TableCell align="right">
                    {formatDate(essay.createdAt)}
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => navigate(`/essays/${essay.id}`)}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};