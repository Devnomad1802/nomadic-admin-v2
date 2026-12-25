import React, { useEffect, useState } from "react";
import {
  Box, Button, Chip, MenuItem, Stack, TextField, Typography,
} from "@mui/material";
import { travelEssentialsApi } from "../../travelEssentials/travelEssentialsApi.js";

const RUST = "#CD482A";
const INK = "#1F2937";
const GRAY = "#6B7280";
const LINE = "#E5E7EB";
const MAX_LINKED = 3;

const escapeHtml = (s) =>
  String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * Compact blog editor section for subtle Travel Essentials linking:
 * 1) Pick up to 3 products for the "What we packed for this trip" card strip.
 * 2) Insert a plain inline text link (<a target="_blank" rel="sponsored nofollow noopener">)
 *    into the last content block (never a banner).
 */
export default function BlogEssentialsPicker({ value = [], onChange, onInsertInlineLink }) {
  const [products, setProducts] = useState([]);
  const [pickId, setPickId] = useState("");
  const [inlineId, setInlineId] = useState("");
  const [inlineLabel, setInlineLabel] = useState("");

  useEffect(() => {
    travelEssentialsApi.list()
      .then((res) => setProducts(Array.isArray(res?.data) ? res.data : []))
      .catch(() => setProducts([]));
  }, []);

  const selectedIds = Array.isArray(value) ? value.map(String) : [];

  const addProduct = () => {
    if (!pickId || selectedIds.includes(pickId) || selectedIds.length >= MAX_LINKED) return;
    onChange([...selectedIds, pickId]);
    setPickId("");
  };

  const removeProduct = (id) => {
    onChange(selectedIds.filter((x) => x !== id));
  };

  const insertInline = () => {
    const product = products.find((p) => String(p._id) === String(inlineId));
    if (!product || !product.affiliateUrl || !onInsertInlineLink) return;
    const label = inlineLabel.trim() || product.name;
    const html = `<a href="${escapeHtml(product.affiliateUrl)}" target="_blank" rel="sponsored nofollow noopener">${escapeHtml(label)}</a>`;
    onInsertInlineLink(html);
    setInlineLabel("");
  };

  const available = products.filter((p) => !selectedIds.includes(String(p._id)));

  return (
    <Box
      sx={{
        mt: 3,
        p: 2.5,
        borderRadius: 2,
        border: `1px solid ${LINE}`,
        background: "#FAFAFA",
      }}
    >
      <Typography sx={{ fontSize: 15, fontWeight: 700, color: INK, mb: 0.5 }}>
        What we packed for this trip (optional, up to {MAX_LINKED})
      </Typography>
      <Typography sx={{ fontSize: 12.5, color: GRAY, mb: 2 }}>
        Select up to 3 Travel Essentials to show quietly near the end of this post.
      </Typography>

      {selectedIds.length > 0 && (
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mb: 1.5 }}>
          {selectedIds.map((id) => {
            const p = products.find((x) => String(x._id) === id);
            return (
              <Chip
                key={id}
                label={p?.name || id}
                onDelete={() => removeProduct(id)}
                sx={{ background: "#FDF3EE", color: RUST, fontWeight: 600 }}
              />
            );
          })}
        </Stack>
      )}

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mb: 2.5 }}>
        <TextField
          select
          size="small"
          label="Pick a Travel Essential"
          value={pickId}
          onChange={(e) => setPickId(e.target.value)}
          disabled={selectedIds.length >= MAX_LINKED || available.length === 0}
          sx={{ minWidth: 240, background: "#fff" }}
        >
          {available.map((p) => (
            <MenuItem key={p._id} value={String(p._id)}>
              {p.name}{p.status === "draft" ? " (hidden)" : ""}
            </MenuItem>
          ))}
        </TextField>
        <Button
          type="button"
          variant="outlined"
          disabled={!pickId || selectedIds.length >= MAX_LINKED}
          onClick={addProduct}
          sx={{ textTransform: "none", color: RUST, borderColor: RUST, "&:hover": { borderColor: "#b23c20" } }}
        >
          Add ({selectedIds.length}/{MAX_LINKED})
        </Button>
      </Stack>

      {onInsertInlineLink && products.length > 0 && (
        <>
          <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: INK, mb: 0.5 }}>
            Inline product mention
          </Typography>
          <Typography sx={{ fontSize: 12, color: GRAY, mb: 1.25 }}>
            Appends a normal text link (not a banner) with proper affiliate link attributes to the end of your last text section.
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <TextField
              select
              size="small"
              label="Product"
              value={inlineId}
              onChange={(e) => setInlineId(e.target.value)}
              sx={{ minWidth: 200, background: "#fff" }}
            >
              {products.map((p) => (
                <MenuItem key={p._id} value={String(p._id)}>{p.name}</MenuItem>
              ))}
            </TextField>
            <TextField
              size="small"
              label="Link text (optional)"
              placeholder="Defaults to product name"
              value={inlineLabel}
              onChange={(e) => setInlineLabel(e.target.value)}
              sx={{ flex: 1, background: "#fff" }}
            />
            <Button
              type="button"
              variant="outlined"
              disabled={!inlineId}
              onClick={insertInline}
              sx={{ textTransform: "none", color: INK, borderColor: "#D1D5DB" }}
            >
              Insert link
            </Button>
          </Stack>
        </>
      )}
    </Box>
  );
}
