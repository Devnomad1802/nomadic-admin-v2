import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Tab, Tabs, Badge } from "@mui/material";
import HostsTable from "../Components/Hosts/HostsTable";
import DraftsPanel from "../Components/common/DraftsPanel";
import { useGetDraftsQuery } from "../Redux/services/formDraftsApi";

const Hosts = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const { data } = useGetDraftsQuery("host");
  const draftCount = data?.data?.length || 0;

  return (
    <div>
      <Box sx={{ borderBottom: 1, borderColor: "divider", px: 2, pt: 1 }}>
        <Tabs
          value={tab}
          onChange={(_e, v) => setTab(v)}
          aria-label="Hosts views"
          sx={{ "& .MuiTabs-indicator": { backgroundColor: "#CD482A" } }}
        >
          <Tab label="All Hosts" sx={{ textTransform: "none", fontWeight: 600, color: "#374151", "&.Mui-selected": { color: "#CD482A" } }} />
          <Tab
            sx={{ textTransform: "none", fontWeight: 600, color: "#374151", "&.Mui-selected": { color: "#CD482A" } }}
            label={
              <Badge badgeContent={draftCount} color="primary" sx={{ "& .MuiBadge-badge": { right: -16, top: 2 } }}>
                <span style={{ color: "inherit" }}>Drafts</span>
              </Badge>
            }
          />
        </Tabs>
      </Box>

      {tab === 0 && <HostsTable />}
      {tab === 1 && (
        <Box sx={{ px: 2 }}>
          <DraftsPanel
            formType="host"
            entityNoun="host"
            onResume={(d) => navigate(`/hosts/addHost?draftId=${d._id}`)}
          />
        </Box>
      )}
    </div>
  );
};

export default Hosts;
