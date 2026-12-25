import {
  Box,
  Button,
  Grid,
  IconButton,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

import { inputStyle } from "../Components/Trips/AddTrip";
import { useEffect, useState } from "react";
import {
  useAddCoverImageMutation,
  useGetAllBannerQuery,
} from "../Redux/services";
import Loading from "../smallComponents/Loading";
import Toastify from "../smallComponents/Toastify";

const Banner = () => {
  // Fetch previous banner / Cover images
  const { data } = useGetAllBannerQuery();

  // State for image previews
  const [imagePreviews, setImagePreviews] = useState({});

  // State for video previews - separate from image previews
  const [videoPreviews, setVideoPreviews] = useState({});

  // State to track existing home URLs from API (not File objects)
  const [existingHomeUrls, setExistingHomeUrls] = useState([]);

  // Optional click-through link, legacy overlay text, and coded "trip hero"
  // fields per home image, same order as imagePreviews.home.
  const [homeLinks, setHomeLinks] = useState([]);
  const [homeTexts, setHomeTexts] = useState([]);
  const [homeEyebrows, setHomeEyebrows] = useState([]);
  const [homeHeadlines, setHomeHeadlines] = useState([]);
  const [homeHighlights, setHomeHighlights] = useState([]);
  const [homeFacts, setHomeFacts] = useState([]);
  const [homeButtonLabels, setHomeButtonLabels] = useState([]);
  const [homeShowPrices, setHomeShowPrices] = useState([]);

  // Toggle state for video enable/disable
  const [toggle, setToggle] = useState(false);

  // Load data from API
  useEffect(() => {
    if (data?.data && Array.isArray(data.data) && data.data.length > 0) {
      const item = data.data[0];

      const apiPreviews = {};
      const apiVideoPreviews = {};

      // Handle home images (array of URLs)
      if (item.home && Array.isArray(item.home) && item.home.length > 0) {
        apiPreviews.home = item.home;
        setExistingHomeUrls(item.home); // Track existing URLs
        setHomeLinks(item.home.map((_, i) => (Array.isArray(item.homeLinks) && item.homeLinks[i]) || ""));
        setHomeTexts(item.home.map((_, i) => (Array.isArray(item.homeTexts) && item.homeTexts[i]) || ""));
        setHomeEyebrows(item.home.map((_, i) => (Array.isArray(item.homeEyebrows) && item.homeEyebrows[i]) || ""));
        setHomeHeadlines(item.home.map((_, i) => (Array.isArray(item.homeHeadlines) && item.homeHeadlines[i]) || ""));
        setHomeHighlights(item.home.map((_, i) => (Array.isArray(item.homeHighlights) && item.homeHighlights[i]) || ""));
        setHomeFacts(item.home.map((_, i) => (Array.isArray(item.homeFacts) && item.homeFacts[i]) || ""));
        setHomeButtonLabels(item.home.map((_, i) => (Array.isArray(item.homeButtonLabels) && item.homeButtonLabels[i]) || "Book now"));
        setHomeShowPrices(item.home.map((_, i) => Boolean(Array.isArray(item.homeShowPrices) && item.homeShowPrices[i])));
      }

      // Handle single image fields
      if (item.allPakeges) {
        apiPreviews.allPakeges = item.allPakeges;
      }
      
      if (item.blog) {
        apiPreviews.blog = item.blog;
      }
      
      if (item.aboutUs) {
        apiPreviews.aboutUs = item.aboutUs;
      }
      
      if (item.contactUS) {
        apiPreviews.contactUs = item.contactUS;
      }
      
      if (item.aboutSection) {
        apiPreviews.aboutSection = item.aboutSection;
      }
      
      if (item.footer) {
        apiPreviews.footer = item.footer;
      }

      // Handle video preview
      if (item.homeVideo) {
        apiVideoPreviews.homeVideo = {
          url: item.homeVideo,
          name: item.homeVideo.split("/").pop() || "video.mp4",
          file: null,
        };
      }
      
      setImagePreviews(apiPreviews);
      setVideoPreviews(apiVideoPreviews);
      
      // Set toggle state from API
      if (typeof item.toggle === 'boolean') {
        setToggle(item.toggle);
      }
    }
  }, [data]);

  // Cleanup object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (imagePreviews && typeof imagePreviews === "object") {
        Object.values(imagePreviews).forEach((urlOrArray) => {
          if (Array.isArray(urlOrArray)) {
            urlOrArray.forEach((url) => {
              if (url && url.startsWith("blob:")) {
                URL.revokeObjectURL(url);
              }
            });
          } else if (urlOrArray && typeof urlOrArray === "string" && urlOrArray.startsWith("blob:")) {
            URL.revokeObjectURL(urlOrArray);
          }
        });
      }

      if (videoPreviews && typeof videoPreviews === "object") {
        Object.values(videoPreviews).forEach((videoData) => {
          if (videoData && videoData.url && videoData.url.startsWith("blob:")) {
            URL.revokeObjectURL(videoData.url);
          }
        });
      }
    };
  }, [imagePreviews, videoPreviews]);

  // Form fields configuration
  const array = [
    {
      name: "home",
      title: "Home Images* (Multiple)",
      pixel: "1128 * 379 Pixel",
      type: "file",
      plach: "Upload Multiple Banner Images",
    },
    {
      name: "homeVideo",
      title: "Home Video*",
      pixel: "MP4, MOV, AVI (Max 50MB)",
      type: "video",
      plach: "Upload Video",
    },
    {
      name: "allPakeges",
      title: "All Packages*",
      pixel: "1128 * 379 Pixel",
      type: "file",
      plach: "Upload Card Image",
    },
    {
      name: "aboutUs",
      title: "About Us*",
      pixel: "1128 * 379 Pixel",
      type: "file",
      plach: "Upload Card Image",
    },
    {
      name: "blog",
      title: "Blogs*",
      pixel: "1128 * 379 Pixel",
      type: "file",
      plach: "Upload Card Image",
    },
    {
      name: "contactUs",
      title: "Contact Us*",
      pixel: "1128 * 379 Pixel",
      type: "file",
      plach: "Upload Card Image",
    },
    {
      name: "aboutSection",
      title: "About Section*",
      pixel: "1128 * 379 Pixel",
      type: "file",
      plach: "Upload Card Image",
    },
    {
      name: "footer",
      title: "Footer Section*",
      pixel: "1128 * 379 Pixel",
      type: "file",
      plach: "Upload Card Image",
    },
  ];

  // Loading and toast states
  const [loading, setLoading] = useState(false);
  const [alertState, setAlertState] = useState({
    open: false,
    message: "",
    severity: undefined,
  });
  
  const showToast = (msg, type) => {
    setAlertState({
      open: true,
      message: msg,
      severity: type,
    });
  };

  // Banner form state
  const [banner, setBanner] = useState({
    home: [],
    allPakeges: null,
    blog: null,
    aboutUs: null,
    contactUs: null,
    aboutSection: null,
    footer: null,
    homeVideo: null,
  });

  // Handle deleting a specific home image
  const handleDeleteHomeImage = (index) => {
    const currentPreviews = imagePreviews.home || [];
    const urlToDelete = currentPreviews[index];

    setHomeLinks((prev) => prev.filter((_, idx) => idx !== index));
    setHomeTexts((prev) => prev.filter((_, idx) => idx !== index));
    setHomeEyebrows((prev) => prev.filter((_, idx) => idx !== index));
    setHomeHeadlines((prev) => prev.filter((_, idx) => idx !== index));
    setHomeHighlights((prev) => prev.filter((_, idx) => idx !== index));
    setHomeFacts((prev) => prev.filter((_, idx) => idx !== index));
    setHomeButtonLabels((prev) => prev.filter((_, idx) => idx !== index));
    setHomeShowPrices((prev) => prev.filter((_, idx) => idx !== index));

    // Remove from image previews
    setImagePreviews((prev) => {
      const newPreviews = currentPreviews.filter((_, idx) => idx !== index);
      return {
        ...prev,
        home: newPreviews,
      };
    });

    // Check if this is an existing URL or a new file blob
    if (urlToDelete && urlToDelete.startsWith("http")) {
      // It's an existing URL from API - remove from existingHomeUrls
      setExistingHomeUrls((prev) => prev.filter((url) => url !== urlToDelete));
    } else {
      // It's a new file (blob URL) - remove from banner.home
      // Calculate the index in banner.home (it only contains new files)
      const existingCount = existingHomeUrls.length;
      const fileIndex = index - existingCount;
      
      setBanner((prev) => {
        const currentFiles = prev.home || [];
        const newFiles = currentFiles.filter((_, idx) => idx !== fileIndex);
        return {
          ...prev,
          home: newFiles,
        };
      });
    }
  };

  // Handle image file uploads
  const handleImageUpload = (e, name) => {
    const files = Array.from(e.target.files);

    if (name === "home") {
      // Handle multiple files for home - ADD to existing images
      if (files.length > 0) {
        const newPreviewUrls = files.map((file) => URL.createObjectURL(file));
        setHomeLinks((prev) => [...prev, ...files.map(() => "")]);
        setHomeTexts((prev) => [...prev, ...files.map(() => "")]);
        setHomeEyebrows((prev) => [...prev, ...files.map(() => "")]);
        setHomeHeadlines((prev) => [...prev, ...files.map(() => "")]);
        setHomeHighlights((prev) => [...prev, ...files.map(() => "")]);
        setHomeFacts((prev) => [...prev, ...files.map(() => "")]);
        setHomeButtonLabels((prev) => [...prev, ...files.map(() => "Book now")]);
        setHomeShowPrices((prev) => [...prev, ...files.map(() => false)]);
        
        setImagePreviews((prev) => {
          const existingPreviews = prev.home || [];
          return {
            ...prev,
            home: [...existingPreviews, ...newPreviewUrls],
          };
        });

        setBanner((prevState) => {
          const existingFiles = prevState.home || [];
          return {
            ...prevState,
            home: [...existingFiles, ...files],
          };
        });
        
        // Reset input so user can add the same files again
        e.target.value = "";
      }
    } else {
      // Handle single file for other fields
      const file = files[0];
      setBanner((prevState) => ({
        ...prevState,
        [name]: file,
      }));

      if (file) {
        const previewUrl = URL.createObjectURL(file);
        setImagePreviews((prev) => ({
          ...prev,
          [name]: previewUrl,
        }));
      } else {
        setImagePreviews((prev) => ({
          ...prev,
          [name]: null,
        }));
      }
    }
  };

  // Handle video file uploads
  const handleVideoUpload = (e, name) => {
    const file = e.target.files[0];

    if (file) {
      // Validate file type
      const allowedTypes = [
        "video/mp4",
        "video/mov",
        "video/avi",
        "video/quicktime",
      ];
      if (!allowedTypes.includes(file.type)) {
        showToast("Please select a valid video file (MP4, MOV, AVI)", "error");
        return;
      }

      // Validate file size (50MB limit)
      const maxSize = 50 * 1024 * 1024; // 50MB in bytes
      if (file.size > maxSize) {
        showToast("Video file size must be less than 50MB", "error");
        return;
      }

      // Update banner state with the file
      setBanner((prevState) => ({
        ...prevState,
        [name]: file,
      }));

      // Create video preview
      const previewUrl = URL.createObjectURL(file);
      setVideoPreviews((prev) => ({
        ...prev,
        [name]: {
          url: previewUrl,
          file: file,
          name: file.name,
        },
      }));
    } else {
      // Clear video preview if no file selected
      setVideoPreviews((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  // API mutation hook
  const [addCoverImage] = useAddCoverImageMutation();

  // Submit banner form
  const handleBannerSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const formDataToSend = new FormData();

      // Handle home images: send both existing URLs and new files
      // The backend needs to know about existing images to keep
      if (existingHomeUrls && existingHomeUrls.length > 0) {
        // Send existing URLs as a JSON string so backend knows which ones to keep
        formDataToSend.append("existingHomeUrls", JSON.stringify(existingHomeUrls));
      }

      // Append new file uploads
      if (banner?.home && Array.isArray(banner.home) && banner.home.length > 0) {
        banner.home.forEach((file, index) => {
          formDataToSend.append(`home[${index}]`, file);
        });
      }

      // Append other fields only if they have values
      if (banner?.allPakeges) formDataToSend.append("allPakeges", banner.allPakeges);
      if (banner?.blog) formDataToSend.append("blog", banner.blog);
      if (banner?.aboutUs) formDataToSend.append("aboutUs", banner.aboutUs);
      if (banner?.contactUs) formDataToSend.append("contactUS", banner.contactUs);
      if (banner?.footer) formDataToSend.append("footer", banner.footer);
      if (banner?.aboutSection) formDataToSend.append("aboutSection", banner.aboutSection);
      if (banner?.homeVideo) formDataToSend.append("homeVideo", banner.homeVideo);
      
      const homeCount = (imagePreviews.home || []).length;
      const sliceStr = (arr, fallback = "") => Array.from({ length: homeCount }, (_, i) => (typeof arr[i] === "string" ? arr[i].trim() : fallback));
      formDataToSend.append("toggle", toggle);
      formDataToSend.append("homeLinks", JSON.stringify(sliceStr(homeLinks)));
      formDataToSend.append("homeTexts", JSON.stringify(sliceStr(homeTexts)));
      formDataToSend.append("homeEyebrows", JSON.stringify(sliceStr(homeEyebrows)));
      formDataToSend.append("homeHeadlines", JSON.stringify(sliceStr(homeHeadlines)));
      formDataToSend.append("homeHighlights", JSON.stringify(sliceStr(homeHighlights)));
      formDataToSend.append("homeFacts", JSON.stringify(sliceStr(homeFacts)));
      formDataToSend.append("homeButtonLabels", JSON.stringify(Array.from({ length: homeCount }, (_, i) => (homeButtonLabels[i] || "").trim() || "Book now")));
      formDataToSend.append("homeShowPrices", JSON.stringify(Array.from({ length: homeCount }, (_, i) => Boolean(homeShowPrices[i]))));

      const response = await addCoverImage(formDataToSend).unwrap();
      setLoading(false);
      showToast(response?.message || "Banner updated successfully", "success");
    } catch (error) {
      setLoading(false);
      showToast(error?.data?.error || "Failed to update banner", "error");
    }
  };

  const label = { inputProps: { "aria-label": "Switch demo" } };

  return (
    <>
      <Loading isLoading={loading} />
      <Toastify setAlertState={setAlertState} alertState={alertState} />

      <Box>
        <Box maxWidth="xl" sx={{ width: "100%", px: 1 }}>
          <Box sx={{ width: "100%" }}>
            <Typography
              sx={{
                color: "#393938",
                fontFamily: "Ubuntu",
                fontSize: "19px",
                fontStyle: "normal",
                fontWeight: 400,
                lineHeight: "140%",
                p: { xs: 1, sm: 2, md: 3 },
              }}
            >
              Basic Details
            </Typography>
          </Box>
          <Box
            sx={{
              border: "2px solid #E5E7EB",
              p: { xs: 1, sm: 2, md: 3 },
              borderRadius: "10px",
            }}
          >
            <form onSubmit={handleBannerSubmit}>
              <Box>
                <Typography sx={{ color: "#737373" }}>Enable Video</Typography>
                <Switch
                  {...label}
                  name="toggle"
                  checked={toggle}
                  onChange={() => {
                    setToggle(!toggle);
                  }}
                />
              </Box>
              <Grid
                container
                sx={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "flex-start",
                  gap: "0px 10px",
                }}
              >
                {array.map(({ plach, name, title, pixel, type }, index) => {
                  return (
                    <Grid
                      key={index}
                      item
                      xs={12}
                      sm={name === "home" ? 12 : 5.7}
                      md={name === "home" ? 12 : 3.7}
                      sx={{ width: "100%", mt: 3 }}
                    >
                      <Box sx={{ width: "100%" }}>
                        <Typography
                          sx={{
                            color: "#737373",
                            textAlign: "left",
                            mb: 1,
                          }}
                        >
                          {title}
                        </Typography>
                        {type === "file" ? (
                          <Box>
                            <TextField
                              type="file"
                              sx={inputStyle}
                              size="small"
                              onChange={(e) => handleImageUpload(e, name)}
                              accept="image/*"
                              inputProps={{ multiple: name === "home" }}
                            />
                            
                            {/* Image Preview Section */}
                            {imagePreviews[name] && (
                              <Box
                                sx={{
                                  mt: 2,
                                  display: "flex",
                                  flexWrap: "wrap",
                                  gap: 1,
                                  justifyContent: "center",
                                }}
                              >
                                {Array.isArray(imagePreviews[name]) ? (
                                  // Multiple images for home field
                                  imagePreviews[name].length > 0 ? (
                                    imagePreviews[name].map((previewUrl, idx) => (
                                      <Box
                                        key={`${name}-${idx}`}
                                        sx={{
                                          position: "relative",
                                          width: 80,
                                          height: 60,
                                        }}
                                      >
                                        <Box
                                          component="img"
                                          src={previewUrl}
                                          alt={`${title} preview ${idx + 1}`}
                                          sx={{
                                            width: "100%",
                                            height: "100%",
                                            borderRadius: 2,
                                            border: "2px solid #E5E7EB",
                                            objectFit: "cover",
                                          }}
                                        />
                                        {name === "home" && (
                                          <IconButton
                                            onClick={() => handleDeleteHomeImage(idx)}
                                            sx={{
                                              position: "absolute",
                                              top: -8,
                                              right: -8,
                                              backgroundColor: "#EC3F18",
                                              color: "white",
                                              width: 24,
                                              height: 24,
                                              padding: 0,
                                              "&:hover": {
                                                backgroundColor: "#d63516",
                                              },
                                            }}
                                          >
                                            <CloseIcon sx={{ fontSize: 16 }} />
                                          </IconButton>
                                        )}
                                      </Box>
                                    ))
                                  ) : null
                                ) : (
                                  // Single image for other fields
                                  <Box
                                    component="img"
                                    src={imagePreviews[name]}
                                    alt={`${title} preview`}
                                    sx={{
                                      width: 120,
                                      height: 80,
                                      borderRadius: 2,
                                      border: "2px solid #E5E7EB",
                                      objectFit: "cover",
                                    }}
                                  />
                                )}
                              </Box>
                            )}

                            {/* Optional link, trip hero copy & legacy overlay text per home image */}
                            {name === "home" && Array.isArray(imagePreviews.home) && imagePreviews.home.length > 0 && (
                              <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
                                <Typography sx={{ fontSize: "13px", color: "#3C3228", fontWeight: 600 }}>
                                  Banner link &amp; trip hero copy (optional)
                                </Typography>
                                <Typography sx={{ fontSize: "12px", color: "#726A5E" }}>
                                  Fill in Headline to turn a banner into a coded Trip Hero (eyebrow, 2-line serif headline, facts, optional live trip price &amp; dark CTA button). Leave Headline empty to keep the banner photo-only with the Explore pill.
                                </Typography>
                                {imagePreviews.home.map((previewUrl, idx) => {
                                  const v = (homeLinks[idx] || "").trim();
                                  const bad = v && !(v.startsWith("/") && !v.startsWith("//")) && !/^https:\/\//i.test(v);
                                  const updateItem = (setter, val) =>
                                    setter((prev) => {
                                      const next = [...prev];
                                      next[idx] = val;
                                      return next;
                                    });
                                  return (
                                    <Box
                                      key={`home-meta-${idx}`}
                                      sx={{
                                        display: "flex",
                                        alignItems: "flex-start",
                                        gap: 1.5,
                                        p: 1.5,
                                        borderRadius: 1.5,
                                        border: "1px solid #E6DDCF",
                                        bgcolor: "#FFFDF9",
                                      }}
                                    >
                                      <Box
                                        component="img"
                                        src={previewUrl}
                                        alt={`Banner ${idx + 1}`}
                                        sx={{ width: 64, height: 42, mt: 0.25, flex: "none", borderRadius: 1, objectFit: "cover", border: "1px solid #E6DDCF" }}
                                      />
                                      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 1.25 }}>
                                        <TextField
                                          size="small"
                                          fullWidth
                                          sx={inputStyle}
                                          label={`Banner ${idx + 1} link`}
                                          placeholder="/trips/china/china-group-tour-beijing-xian-chongqing-shanghai"
                                          value={homeLinks[idx] || ""}
                                          error={!!bad}
                                          helperText={bad ? "Use a page path starting with / or a full https:// link" : "Trip URL or https:// link (used for the button, full banner click & live price lookup)"}
                                          onChange={(e) => updateItem(setHomeLinks, e.target.value)}
                                        />
                                        <TextField
                                          size="small"
                                          fullWidth
                                          sx={inputStyle}
                                          inputProps={{ maxLength: 100 }}
                                          label="Eyebrow (optional)"
                                          placeholder="PRIVATE GUIDED GROUP TRIP · 10N / 11D"
                                          helperText="Small uppercase line with short orange underline above the headline"
                                          value={homeEyebrows[idx] || ""}
                                          onChange={(e) => updateItem(setHomeEyebrows, e.target.value)}
                                        />
                                        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.25 }}>
                                          <TextField
                                            size="small"
                                            fullWidth
                                            sx={inputStyle}
                                            inputProps={{ maxLength: 120 }}
                                            label="Headline — line 1 (white)"
                                            placeholder="From the Great Wall"
                                            helperText="Setting this turns the banner into a Trip Hero"
                                            value={homeHeadlines[idx] || ""}
                                            onChange={(e) => updateItem(setHomeHeadlines, e.target.value)}
                                          />
                                          <TextField
                                            size="small"
                                            fullWidth
                                            sx={inputStyle}
                                            inputProps={{ maxLength: 120 }}
                                            label="Highlight — line 2 (orange)"
                                            placeholder="to neon Chongqing"
                                            helperText="Shown in brand orange under line 1"
                                            value={homeHighlights[idx] || ""}
                                            onChange={(e) => updateItem(setHomeHighlights, e.target.value)}
                                          />
                                        </Box>
                                        <TextField
                                          size="small"
                                          fullWidth
                                          sx={inputStyle}
                                          inputProps={{ maxLength: 180 }}
                                          label="Facts line (optional)"
                                          placeholder="Beijing · Xi'an · Chongqing · Shanghai | April 2027 · Max 10 travellers"
                                          helperText="Short route, dates, or group-size line below the headline"
                                          value={homeFacts[idx] || ""}
                                          onChange={(e) => updateItem(setHomeFacts, e.target.value)}
                                        />
                                        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2 }}>
                                          <TextField
                                            size="small"
                                            sx={{ ...inputStyle, minWidth: 200, flex: "1 1 220px" }}
                                            inputProps={{ maxLength: 40 }}
                                            label="Button label"
                                            placeholder="Book now"
                                            helperText="Defaults to Book now"
                                            value={homeButtonLabels[idx] ?? "Book now"}
                                            onChange={(e) => updateItem(setHomeButtonLabels, e.target.value)}
                                          />
                                          <Box sx={{ display: "flex", alignItems: "center", gap: 1, pb: 2 }}>
                                            <Switch
                                              color="primary"
                                              checked={Boolean(homeShowPrices[idx])}
                                              onChange={(e) => updateItem(setHomeShowPrices, e.target.checked)}
                                              inputProps={{ "aria-label": `Show starting price for banner ${idx + 1}` }}
                                            />
                                            <Box>
                                              <Typography sx={{ fontSize: "13px", fontWeight: 600, color: "#3C3228" }}>
                                                Show starting price
                                              </Typography>
                                              <Typography sx={{ fontSize: "11.5px", color: "#726A5E" }}>
                                                Live price from the linked trip (hidden if missing/0)
                                              </Typography>
                                            </Box>
                                          </Box>
                                        </Box>
                                        <TextField
                                          size="small"
                                          fullWidth
                                          sx={inputStyle}
                                          inputProps={{ maxLength: 180 }}
                                          label="Legacy short text (optional)"
                                          placeholder="Used only when Headline is empty"
                                          value={homeTexts[idx] || ""}
                                          onChange={(e) => updateItem(setHomeTexts, e.target.value)}
                                        />
                                      </Box>
                                    </Box>
                                  );
                                })}
                              </Box>
                            )}
                          </Box>
                        ) : type === "video" ? (
                          <Box>
                            <TextField
                              type="file"
                              sx={inputStyle}
                              size="small"
                              onChange={(e) => handleVideoUpload(e, name)}
                              accept="video/*"
                            />
                            
                            {/* Video Preview Section */}
                            {videoPreviews[name] && (
                              <Box
                                sx={{
                                  mt: 2,
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "center",
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontSize: "12px",
                                    color: "#737373",
                                    mb: 1,
                                  }}
                                >
                                  {videoPreviews[name].name}
                                </Typography>
                                <video
                                  key={videoPreviews[name].url}
                                  src={videoPreviews[name].url}
                                  controls
                                  preload="metadata"
                                  playsInline
                                  style={{
                                    width: "100%",
                                    maxWidth: "180px",
                                    height: "auto",
                                    borderRadius: "8px",
                                    border: "2px solid #E5E7EB",
                                    backgroundColor: "#000",
                                    boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
                                  }}
                                />
                              </Box>
                            )}
                          </Box>
                        ) : (
                          <TextField
                            type="text"
                            name={name}
                            placeholder={plach}
                            value={banner[name] || ""}
                            onChange={(e) =>
                              setBanner((prev) => ({
                                ...prev,
                                [name]: e.target.value,
                              }))
                            }
                            sx={inputStyle}
                            size="small"
                          />
                        )}
                        <Typography
                          sx={{
                            color: "#7F8490",
                            textAlign: "end",
                            mt: 1,
                            fontSize: "14px",
                          }}
                        >
                          {pixel}
                        </Typography>
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
              <Box
                sx={{
                  display: "flex",
                  gap: "0px 10px",
                  width: "100%",
                  justifyContent: "end",
                  p: { xs: 1, sm: 2, md: 2 },
                }}
              >
                <Button
                  sx={{
                    color: "#EC3F18",
                    border: "2px solid #EC3F18",
                    borderRadius: "32px",
                    width: "100px",
                    "&:hover": {
                      color: "#fff",
                      background: "#EC3F18",
                    },
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  sx={{
                    color: "#fff",
                    background: "#EC3F18",
                    borderRadius: "32px",
                    width: "100px",
                    "&:hover": {
                      color: "#EC3F18",
                      border: "2px solid #EC3F18",
                    },
                  }}
                >
                  Save
                </Button>
              </Box>
            </form>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default Banner;
