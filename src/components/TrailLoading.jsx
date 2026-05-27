import Box from "@mui/material/Box";
import Lottie from "lottie-react";
import trailLoadingAnimation from "../assets/animation/Trailloading.json";

const TrailLoading = ({ size = 72, centered = true, className = "" }) => {
  const wrapperSx = centered
    ? {
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }
    : {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        verticalAlign: "middle",
      };

  return (
    <Box className={className} sx={wrapperSx}>
      <Lottie
        animationData={trailLoadingAnimation}
        loop
        autoplay
        style={{ width: size, height: size }}
      />
    </Box>
  );
};

export default TrailLoading;
