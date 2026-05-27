import React from "react";
import Lottie from "lottie-react";
import groovyWalkAnimation from "/src/assets/animation/NoDataFound.json";

const NoDataFound = () => {
  return (
    <div className="no-data-lottie-wrapper">
      <Lottie animationData={groovyWalkAnimation} className="no-data-lottie" />
    </div>
  );
};

export default NoDataFound;
