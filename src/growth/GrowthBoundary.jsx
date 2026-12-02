// Error boundary for the Growth module. Guarantees a render error in any section
// shows an honest fallback instead of white-screening the whole admin. Resets
// when the route (key) changes so navigating away recovers.
import React from "react";
import { Box, Typography, Button } from "@mui/material";
import { GX, gxCard } from "./theme.js";

export default class GrowthBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    // Surface for debugging; never swallow silently.
    // eslint-disable-next-line no-console
    console.error("[Growth] render error:", error, info?.componentStack);
  }
  componentDidUpdate(prev) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }
  render() {
    if (this.state.error) {
      return (
        <Box sx={{ ...gxCard, textAlign: "center", py: 5, m: 1 }}>
          <Typography sx={{ fontSize: 15, fontWeight: 700, color: GX.ink }}>This report couldn’t be displayed</Typography>
          <Typography sx={{ fontSize: 12.5, color: GX.gray, mt: 0.5 }}>
            The live response for this section wasn’t in the expected format. No demo data is shown.
            Other sections are unaffected.
          </Typography>
          <Button size="small" onClick={() => this.setState({ error: null })}
            sx={{ mt: 1.5, textTransform: "none", color: GX.rust }}>Retry</Button>
        </Box>
      );
    }
    return this.props.children;
  }
}
