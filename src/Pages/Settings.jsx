import { Box, Container, Tabs, Tab } from "@mui/material";
import { useState } from "react";
import { styled } from "@mui/material/styles";
import PropTypes from "prop-types";
import ProfileSetting from "../Components/Setting/Tabs/ProfileSetting";
import ChangePassword from "../Components/Setting/Tabs/ChangePassword";
import PaymentMaintenance from "../Components/Setting/Tabs/PaymentMaintenance";
import FestiveTheme from "../Components/Setting/Tabs/FestiveTheme";
import WebsiteTheme from "../Components/Setting/Tabs/WebsiteTheme";
import Logout from "../Components/Setting/Tabs/Logout";

const AntTab = styled((props) => <Tab disableRipple {...props} />)(
    ({ theme }) => ({
        textTransform: "none",
        minWidth: 0,
        [theme.breakpoints.up("sm")]: {
            minWidth: 0,
        },
        paddingLeft: theme.spacing(1.5),
        paddingRight: theme.spacing(1.5),
        marginLeft: theme.spacing(0),
        marginRight: theme.spacing(0),
        color: "#111827",
        fontWeight: "bold",
        fontSize: "16px",
        "&:hover": {
            color: "#CD482A",
            opacity: 1,
        },
        "&.Mui-selected": {
            color: "#CD482A",
            borderRadius: "5px",
            opacity: 1,
        },
        "&.Mui-focusVisible": {
            backgroundColor: "#d1eaff",
        },
    })
);

function TabPanel(props) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`settings-tabpanel-${index}`}
            aria-labelledby={`settings-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box>
                    {children}
                </Box>
            )}
        </div>
    );
}

TabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.number.isRequired,
    value: PropTypes.number.isRequired,
};

function a11yProps(index) {
    return {
        id: `settings-tab-${index}`,
        "aria-controls": `settings-tabpanel-${index}`,
    };
}

const Settings = () => {
    // Tab state
    const [value, setValue] = useState(0);

    const handleTabChange = (event, newValue) => {
        setValue(newValue);
    };

    return (
        <Box
            sx={{
                width: "100%",
                mx: "auto",
                px: 1,
                maxWidth: "xl",
            }}
        >
            <Box
                sx={{
                    borderBottom: "1px solid #E7E7E7",
                    background: "#fff",
                    display: "flex",
                    justifyContent: "space-between",
                    width: "100%",
                }}
            >
                <Tabs
                    scrollButtons
                    value={value}
                    onChange={handleTabChange}
                    aria-label="settings tabs"
                    sx={{
                        "& .MuiTabs-indicator": {
                            mb: 1,
                            backgroundColor: "#CD482A",
                        },
                    }}
                >
                    <AntTab label="Profile Settings" {...a11yProps(0)} />
                    <AntTab label="Change Password" {...a11yProps(1)} />
                    <AntTab label="Payments" {...a11yProps(2)} />
                    <AntTab label="Themes" {...a11yProps(3)} />
                    <AntTab label="Logout" {...a11yProps(4)} />
                </Tabs>
            </Box>
            <Box
                sx={{
                    boxSizing: "border-box",
                    my: 2,
                    py: { xs: 1, md: 1 },
                    px: { xs: 1, md: 0 },
                    background: "#fff",
                }}
            >
                <Container maxWidth="lg" sx={{ width: "100%", px: 1 }}>
                    {/* Profile Settings Tab */}
                    <TabPanel value={value} index={0}>
                        <ProfileSetting />
                    </TabPanel>

                    {/* Change Password Tab */}
                    <TabPanel value={value} index={1}>
                        <ChangePassword />
                    </TabPanel>

                    {/* Payment Maintenance Tab */}
                    <TabPanel value={value} index={2}>
                        <PaymentMaintenance />
                    </TabPanel>

                    {/* Themes Tab (Festive overlay + Website colour theme side by side) */}
                    <TabPanel value={value} index={3}>
                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                                gap: { xs: 4, md: 5 },
                                alignItems: "start",
                            }}
                        >
                            <FestiveTheme />
                            <WebsiteTheme />
                        </Box>
                    </TabPanel>

                    {/* Logout Tab */}
                    <TabPanel value={value} index={4}>
                        <Logout />
                    </TabPanel>
                </Container>
            </Box>
        </Box>
    );
};

export default Settings;
