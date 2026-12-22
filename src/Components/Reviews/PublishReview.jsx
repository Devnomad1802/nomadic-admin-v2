import {
  Box,
  Button,
  Container,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { inputStyle } from "../Trips/AddTrip";
import { inputStyle2 } from "../Booking/BookingTable";
import {
  useAddReviewMutation,
  useUpdateReviewMutation,
} from "../../Redux/services";
import Loading from "../../smallComponents/Loading";
import Toastify from "../../smallComponents/Toastify";
import { useLocation, useNavigate } from "react-router-dom";

const PublishReview = () => {
  const navigate = useNavigate();
  const loc = useLocation();
  const { rowData } = loc.state || {};
  console.log("RowData", rowData);

  useEffect(() => {
    // Functional update so profileimage (a new File the user may pick) and any
    // other local edits are preserved; prefill every saved field.
    setReview((prev) => ({
      ...prev,
      title: rowData?.Title || "",
      job: rowData?.Job || "",
      name: rowData?.Name || "",
      rating: rowData?.rating,
      Review: rowData?.Review || "",
      source: rowData?.source || "manual",
      location: rowData?.location || "",
      tripName: rowData?.tripName || "",
    }));
  }, [rowData]);

  // Existing image is a URL string; a newly picked one is a File/Blob.
  const getImagePreview = (image) => {
    if (!image) return null;
    if (image instanceof File || image instanceof Blob) {
      return URL.createObjectURL(image);
    }
    return image;
  };

  const rating = [
    {
      value: "1",
      label: "1",
    },
    {
      value: "2",
      label: "2",
    },
    {
      value: "3",
      label: "3",
    },
    {
      value: "4",
      label: "4",
    },
    {
      value: "5",
      label: "5",
    },
  ];

  const [loading, setLoading] = useState(false);
  const [alertState, setAlertState] = useState({
    open: false,
    message: "",
    severity: undefined,
  });
  const showToast = (msg, type) => {
    return setAlertState({
      open: true,
      message: msg,
      severity: type,
    });
  };

  const [review, setReview] = useState({
    title: "",
    job: "",
    name: "",
    rating: "",
    profileimage: null,
    Review: "",
    source: "manual",
    location: "",
    tripName: "",
  });

  const handleChange = (name, value) => {
    setReview((prevState) => ({
      ...prevState,
      [name]: value, // Update form data with new input value
    }));
  };

  const handleFileChange = (name, file) => {
    setReview((prevState) => ({
      ...prevState,
      [name]: file, // Update form data with new file value
    }));
  };

  const handleImageUpload = (e, name) => {
    const file = e.target.files[0];
    handleFileChange(name, file);
  };

  const [updateReview] = useUpdateReviewMutation();

  const SubmitReview = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const formDataToSend = new FormData();
      formDataToSend.append("_id", rowData?._id || "");
      formDataToSend.append("Name", review?.name || "");
      formDataToSend.append("Title", review?.title || "");
      formDataToSend.append("Review", review?.Review || "");
      formDataToSend.append("rating", review?.rating ?? "");
      formDataToSend.append("Job", review?.job || "");
      formDataToSend.append("source", review?.source || "manual");
      formDataToSend.append("location", review?.location || "");
      formDataToSend.append("tripName", review?.tripName || "");
      // Only send a new profile image when the user picked one.
      if (review?.profileimage instanceof File) {
        formDataToSend.append("Profile_Image", review.profileimage);
      }

      const res = await updateReview(formDataToSend).unwrap();
      console.log("res.....", res);
      setLoading(false);
      showToast(res?.message, "success");
      navigate("/reviews");
    } catch (error) {
      setLoading(false);
      console.log("error", error);
      showToast("Server Error ", "error");
    }
  };
  return (
    <Box>
      <Loading isLoading={loading} />
      <Toastify setAlertState={setAlertState} alertState={alertState} />
      <form action="" onSubmit={SubmitReview}>
        <Container maxWidth="lg" sx={{ width: "100%" }}>
          <Box sx={{ width: "100%" }}>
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
              Basic Details
            </Typography>
          </Box>
          <Box
            sx={{
              border: " 1px solid #E5E7EB",
              borderRadius: "10px",
              mt: 3,
              p: 2,
            }}
          >
            <Grid
              container
              sx={{
                width: "100%",
                display: "flex",
                justifyContent: "flex-start",
                gap: "0px 20px",
                p: 2,
              }}
            >
              <Grid
                item
                xs={12}
                sm={5.8}
                md={3.8}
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
                    Title
                  </Typography>

                  <>
                    <TextField
                      sx={inputStyle}
                      size="small"
                      name="title"
                      value={review?.title || ""}
                      onChange={(e) => handleChange("title", e.target.value)}
                    />
                  </>
                </Box>
              </Grid>
              <Grid
                item
                xs={12}
                sm={5.8}
                md={3.8}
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
                    Name
                  </Typography>

                  <>
                    <TextField
                      sx={inputStyle}
                      size="small"
                      name="name"
                      value={review?.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                    />
                  </>
                </Box>
              </Grid>
              <Grid
                item
                xs={12}
                sm={5.8}
                md={3.8}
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
                    Job
                  </Typography>

                  <>
                    <TextField
                      sx={inputStyle}
                      size="small"
                      name="job"
                      value={review?.job}
                      onChange={(e) => handleChange("job", e.target.value)}
                    />
                  </>
                </Box>
              </Grid>
              <Grid
                item
                xs={12}
                sm={5.8}
                md={3.8}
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
                    Rating
                  </Typography>
                  <TextField
                    sx={inputStyle2}
                    id="outlined-select-currency"
                    select
                    value={review?.rating || 1}
                    style={{ minWidth: "100px" }}
                    size="small"
                    name="ratings"
                    onChange={(e) => handleChange("rating", e.target.value)}
                  >
                    {rating.map((option) => (
                      <MenuItem
                        key={option.value}
                        value={option.value}
                        sx={{
                          width: "100%",
                          textAlign: "left",
                          color: "#000",
                          fontSize: "13px",
                        }}
                      >
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>
              </Grid>

              {/* Profile Image */}
              <Grid item xs={12} sm={5.8} md={3.8} sx={{ width: "100%", mt: 3 }}>
                <Box sx={{ width: "100%" }}>
                  <Typography sx={{ color: "#737373", textAlign: "left", mb: 1 }}>
                    Profile Image
                  </Typography>
                  {getImagePreview(review.profileimage) ||
                  rowData?.Profile_Image ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <img
                        src={
                          getImagePreview(review.profileimage) ||
                          rowData?.Profile_Image
                        }
                        alt="Profile preview"
                        style={{
                          width: "62px",
                          height: "62px",
                          borderRadius: "50%",
                          objectFit: "cover",
                          border: "1px solid #E7E7E7",
                        }}
                      />
                      <Button component="label" sx={{ textTransform: "none", color: "#EC3F18" }}>
                        Change
                        <input
                          hidden
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleFileChange("profileimage", e.target.files[0])
                          }
                        />
                      </Button>
                    </Box>
                  ) : (
                    <TextField
                      sx={inputStyle}
                      size="small"
                      type="file"
                      inputProps={{ accept: "image/*" }}
                      onChange={(e) =>
                        handleFileChange("profileimage", e.target.files[0])
                      }
                    />
                  )}
                </Box>
              </Grid>

              {/* Source / Location / Trip (brand review metadata) */}
              <Grid item xs={12} sm={5.8} md={3.8} sx={{ width: "100%", mt: 3 }}>
                <Box sx={{ width: "100%" }}>
                  <Typography sx={{ color: "#737373", textAlign: "left", mb: 1 }}>
                    Source
                  </Typography>
                  <TextField
                    sx={inputStyle2}
                    select
                    value={review.source || "manual"}
                    style={{ minWidth: "100px" }}
                    size="small"
                    onChange={(e) => handleChange("source", e.target.value)}
                  >
                    <MenuItem value="manual">Manual</MenuItem>
                    <MenuItem value="google">Google</MenuItem>
                  </TextField>
                </Box>
              </Grid>
              <Grid item xs={12} sm={5.8} md={3.8} sx={{ width: "100%", mt: 3 }}>
                <Box sx={{ width: "100%" }}>
                  <Typography sx={{ color: "#737373", textAlign: "left", mb: 1 }}>
                    Location
                  </Typography>
                  <TextField
                    sx={inputStyle}
                    size="small"
                    placeholder="e.g. Goa, India"
                    value={review.location || ""}
                    onChange={(e) => handleChange("location", e.target.value)}
                  />
                </Box>
              </Grid>
              <Grid item xs={12} sm={5.8} md={3.8} sx={{ width: "100%", mt: 3 }}>
                <Box sx={{ width: "100%" }}>
                  <Typography sx={{ color: "#737373", textAlign: "left", mb: 1 }}>
                    Trip (optional)
                  </Typography>
                  <TextField
                    sx={inputStyle}
                    size="small"
                    value={review.tripName || ""}
                    onChange={(e) => handleChange("tripName", e.target.value)}
                  />
                </Box>
              </Grid>
            </Grid>
            <Box
              sx={{
                width: { xs: "100%", md: "66%" },
                p: 2,
              }}
            >
              <Typography sx={{ color: "#737373", textAlign: "left", mb: 1 }}>
                Review
              </Typography>
              <textarea
                style={{
                  border: "1px solid #E7E7E7",
                  width: "100%",
                  outline: "none",
                  borderColor: "#E7E7E7",
                  transition: "border-color 0.3s ease",
                  borderRadius: "10px",
                }}
                size="small"
                rows="8"
                name="Review"
                value={review?.Review}
                onChange={(e) => handleChange("Review", e.target.value)}
                onFocus={() => {
                  // Change the border color when the textarea is focused
                  document.querySelector("textarea").style.borderColor =
                    "#E7E7E7";
                }}
                onBlur={() => {
                  // Change the border color back to the original when the textarea loses focus
                  document.querySelector("textarea").style.borderColor =
                    "#E7E7E7";
                }}
              />
            </Box>
            <Box
              sx={{
                width: "100%",
                p: 3,
                display: "flex",
                justifyContent: "end",
                gap: "0px 10px",
              }}
            >
              <Button
                type="button"
                onClick={() => navigate("/reviews")}
                sx={{
                  color: "#EC3F18",
                  border: "2px solid #EC3F18",
                  borderRadius: "32px",
                  fontWeight: 700,
                  width: "100px",
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                sx={{
                  backgroundColor: "#EC3F18",
                  borderRadius: "32px",
                  color: "#fff",
                  width: "100px",
                }}
              >
                Save
              </Button>
            </Box>
          </Box>
        </Container>
      </form>
    </Box>
  );
};

export default PublishReview;
