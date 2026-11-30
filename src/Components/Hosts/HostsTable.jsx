import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import KeyIcon from "@mui/icons-material/Key";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import LockIcon from "@mui/icons-material/Lock";
import RateReviewIcon from "@mui/icons-material/RateReview";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import {
  Box,
  Chip,
  // FormControlLabel,
  IconButton,
  InputAdornment,
  // Switch,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  useActivateHostMutation,
  useDeleteHostMutation,
  useGetAllHostsQuery,
  useUpdateHostFlagsMutation,
  useUpdateStatusMutation,
} from "../../Redux/services/hostsApi";
import GenericDeleteModal from "../../smallComponents/GenericDeleteModal";
import Toastify from "../../smallComponents/Toastify";

const HostsTable = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL"); // ALL | INDEPENDENT | NOMADIC_CREW
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedHost, setSelectedHost] = useState(null);
  const [alertState, setAlertState] = useState({
    open: false,
    message: "",
    type: "info",
  });

  // RTK Query hooks
  const { data: hosts = [], isLoading, error } = useGetAllHostsQuery();
  const [updateStatus] = useUpdateStatusMutation();
  const [deleteHost] = useDeleteHostMutation();
  const [activateHost, { isLoading: activating }] = useActivateHostMutation();
  const [updateHostFlags] = useUpdateHostFlagsMutation();

  // Toggle website visibility / dashboard access (admin controls).
  const handleFlagToggle = async (host, flag) => {
    const next = !(host[flag] !== false); // undefined counts as true
    try {
      await updateHostFlags({ id: host._id, [flag]: next }).unwrap();
      setAlertState({
        open: true,
        message:
          flag === "showOnWebsite"
            ? `Host ${next ? "visible on" : "hidden from"} the website`
            : `Dashboard access ${next ? "enabled" : "disabled"}`,
        type: "success",
      });
    } catch (err) {
      setAlertState({
        open: true,
        message: err?.data?.message || "Could not update host",
        type: "error",
      });
    }
  };

  // Send/resend the host's dashboard login: resets the password and emails the
  // host the dashboard link + new credentials. Safe to click repeatedly.
  const handleActivate = async (host) => {
    try {
      const res = await activateHost(host._id).unwrap();
      const pw = res?.data?.tempPassword;
      setAlertState({
        open: true,
        type: res?.data?.emailSent ? "success" : "warning",
        message: pw
          ? `Email failed — share manually: ${host.emailAddress} / ${pw}`
          : res?.message || "Login credentials emailed to the host.",
      });
    } catch (err) {
      setAlertState({
        open: true,
        type: "error",
        message: err?.data?.message || "Activation failed.",
      });
    }
  };

  // Handle status toggle. Rejection asks for a reason — it is shown to the
  // host in their dashboard verification banner.
  const handleStatusToggle = async (hostId, currentStatus) => {
    try {
      const newStatus = currentStatus === "approved" ? "rejected" : "approved";
      let rejectionReason;
      if (newStatus === "rejected") {
        rejectionReason = window.prompt("Reason for rejection (shown to the host):") || "";
      }
      await updateStatus({ id: hostId, status: newStatus, rejectionReason }).unwrap();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  // Handle host deletion
  const handleDeleteHost = async (hostId) => {
    return await deleteHost(hostId).unwrap();
  };

  // Filter by host type (badge filter) and search term. Fields are guarded with
  // `|| ""` because Nomadic Crew hosts may have no email/location/city.
  const filteredHosts = (hosts?.data || []).filter((host) => {
    const type = host.hostType || "INDEPENDENT";
    if (typeFilter !== "ALL" && type !== typeFilter) return false;
    const q = searchTerm.toLowerCase();
    return (
      (host.hostName || "").toLowerCase().includes(q) ||
      (host.emailAddress || "").toLowerCase().includes(q) ||
      (host.location || "").toLowerCase().includes(q) ||
      (host.city || "").toLowerCase().includes(q)
    );
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "#00C30F";
      case "pending":
        return "#FFA500";
      case "rejected":
        return "#FF0000";
      default:
        return "#6D7280";
    }
  };

  const getStatusChip = (status) => (
    <Chip
      label={status.charAt(0).toUpperCase() + status.slice(1)}
      sx={{
        backgroundColor: getStatusColor(status),
        color: "white",
        fontSize: "12px",
        fontWeight: 500,
      }}
    />
  );

  // Host-type badge: a warm community chip for Crew, a subtle one for Independent.
  const getTypeChip = (hostType) => {
    const crew = (hostType || "INDEPENDENT") === "NOMADIC_CREW";
    return (
      <Chip
        label={crew ? "Nomadic Crew" : "Independent"}
        size="small"
        sx={{
          backgroundColor: crew ? "#FBEFE6" : "#F0EDE8",
          color: crew ? "#B53C20" : "#5B5147",
          border: crew ? "1px solid #E7C6B4" : "1px solid #E5E0D8",
          fontSize: "11.5px",
          fontWeight: 700,
        }}
      />
    );
  };

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <Typography>Loading hosts...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <Typography color="error">
          Error loading hosts. Please try again.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header with Search */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography
         
          sx={{
            color: "#393938",
            fontFamily: "Ubuntu",
            fontSize: "19px",
            fontStyle: "normal",
            fontWeight: 400,
            lineHeight: "140%",
          }}
        >
          All Hosts ({filteredHosts.length})
        </Typography>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }} role="group" aria-label="Filter by host type">
          {[["ALL", "All"], ["INDEPENDENT", "Independent"], ["NOMADIC_CREW", "Nomadic Crew"]].map(([v, l]) => (
            <Box
              key={v}
              role="button"
              tabIndex={0}
              aria-pressed={typeFilter === v}
              onClick={() => setTypeFilter(v)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setTypeFilter(v); } }}
              sx={{ cursor: "pointer", px: 1.75, py: 0.75, borderRadius: "999px", fontSize: 13, fontWeight: 700, border: typeFilter === v ? "1px solid #CF4A2C" : "1px solid #e5e0d8", background: typeFilter === v ? "#CF4A2C" : "#fff", color: typeFilter === v ? "#fff" : "#5B5147", "&:focus-visible": { outline: "2px solid #CF4A2C", outlineOffset: 2 } }}
            >
              {l}
            </Box>
          ))}
        </Box>
        <TextField
          placeholder="Search hosts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon sx={{ color: "#737373" }} />
              </InputAdornment>
            ),
          }}
          sx={{
            width: "300px",
            "& .MuiOutlinedInput-root": {
              background: "#fff",
              borderRadius: "8px",
            },
          }}
        />
      </Box>

      {/* Hosts Table */}
      <TableContainer
        sx={{
          background: "#fff",
          borderRadius: "12px",
          boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.1)",
        }}
      >
        <Table>
          <TableHead>
            <TableRow sx={{ background: "#F8F9FA" }}>
              <TableCell sx={{ fontWeight: 600, color: "#393938" }}>
                Host Name
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: "#393938" }}>
                Type
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: "#393938" }}>
                Contact Info
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: "#393938" }}>
                Location
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: "#393938", width: "200px" }}>
                Specialties
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: "#393938" }}>
                Commission
              </TableCell>
              {/* <TableCell sx={{ fontWeight: 600, color: "#393938" }}>
                Status
              </TableCell> */}
              <TableCell sx={{ fontWeight: 600, color: "#393938" }}>
                Verification
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: "#393938" }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredHosts.map((host) => (
              <TableRow key={host._id} hover>
                <TableCell>
                  <Box>
                    <Typography sx={{ fontWeight: 500, color: "#393938" }}>
                      {host.hostName}
                    </Typography>
                    {host.panNumber && (
                      <Typography sx={{ fontSize: "12px", color: "#737373" }}>
                        PAN: {host.panNumber}
                      </Typography>
                    )}
                  </Box>
                </TableCell>
                <TableCell>{getTypeChip(host.hostType)}</TableCell>
                <TableCell>
                  <Box>
                    <Typography sx={{ fontSize: "14px", color: "#393938" }}>
                      {host.emailAddress}
                    </Typography>
                    <Typography sx={{ fontSize: "12px", color: "#737373" }}>
                      {host.phoneNumber}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography sx={{ fontSize: "14px", color: "#393938" }}>
                      {host.city}, {host.state}
                    </Typography>
                    <Typography sx={{ fontSize: "12px", color: "#737373" }}>
                      {host.location}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {(host.specialties || []).slice(0, 1).map((specialty, index) => (
                      <Chip
                        key={index}
                        label={specialty}
                        size="small"
                        sx={{
                          backgroundColor: "#E7E7E7",
                          color: "#393938",
                          fontSize: "10px",
                        }}
                      />
                    ))}
                    {(host.specialties || []).length > 1 && (
                      <Chip
                        label={`+${(host.specialties || []).length - 1}`}
                        size="small"
                        sx={{
                          backgroundColor: "#EC3F18",
                          color: "white",
                          fontSize: "10px",
                        }}
                      />
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography sx={{ color: "#EC3F18", fontWeight: 500 }}>
                    {host.commissionRate ? `${host.commissionRate}%` : "—"}
                  </Typography>
                </TableCell>
                {/* <TableCell>{getStatusChip(host.status)}</TableCell> */}
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {/* <FormControlLabel
                      control={
                        <Switch
                          checked={host.isVerified}
                          onChange={() =>
                            handleStatusToggle(host._id, host.status)
                          }
                          sx={{
                            "& .MuiSwitch-switchBase.Mui-checked": {
                              color: "#EC3F18",
                            },
                            "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                              {
                                backgroundColor: "#EC3F18",
                              },
                          }}
                        />
                      }
                      label=""
                    /> */}
                    <Chip
                      label={host.isVerified ? "Verified" : "Unverified"}
                      size="small"
                      sx={{
                        backgroundColor: host.isVerified
                          ? "#00C30F"
                          : "#FFA500",
                        color: "white",
                        fontSize: "10px",
                      }}
                    />
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Tooltip title={host.showOnWebsite !== false ? "Shown on website — click to hide" : "Hidden from website — click to show"}>
                      <IconButton
                        size="small"
                        onClick={() => handleFlagToggle(host, "showOnWebsite")}
                        sx={{ color: host.showOnWebsite !== false ? "#22C55E" : "#9CA3AF" }}
                      >
                        {host.showOnWebsite !== false ? <VisibilityIcon /> : <VisibilityOffIcon />}
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={host.dashboardAccess !== false ? "Dashboard access enabled — click to disable" : "Dashboard access disabled — click to enable"}>
                      <IconButton
                        size="small"
                        onClick={() => handleFlagToggle(host, "dashboardAccess")}
                        sx={{ color: host.dashboardAccess !== false ? "#22C55E" : "#EF4444" }}
                      >
                        {host.dashboardAccess !== false ? <LockOpenIcon /> : <LockIcon />}
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Send dashboard login — resets password & emails the host the link + new password">
                      <span>
                        <IconButton
                          size="small"
                          disabled={activating}
                          onClick={() => handleActivate(host)}
                          sx={{ color: "#22C55E" }}
                        >
                          <KeyIcon />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title="Edit Host">
                      <IconButton
                        size="small"
                        onClick={() =>
                          navigate(`/hosts/edit/${host._id}`)
                        }
                        sx={{ color: "#EC3F18" }}
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Manage Reviews">
                      <IconButton
                        size="small"
                        onClick={() =>
                          navigate(`/hosts/${host._id}/reviews`)
                        }
                        sx={{ color: "#393938" }}
                      >
                        <RateReviewIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Host">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setSelectedHost(host);
                          setDeleteModalOpen(true);
                        }}
                        sx={{ color: "#FF0000" }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Delete Confirmation Modal */}
      <GenericDeleteModal
        delModal={deleteModalOpen}
        setDelModal={setDeleteModalOpen}
        itemId={selectedHost?._id}
        onDelete={handleDeleteHost}
        entityType="host"
        itemName={selectedHost?.hostName}
      />

      {/* Toast Notifications */}
      <Toastify setAlertState={setAlertState} alertState={alertState} />
    </Box>
  );
};

export default HostsTable;
