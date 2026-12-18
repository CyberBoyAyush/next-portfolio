import Hero from "../hero";
import OutcomesWall from "./outcomes-wall";
import { HowIBuild, BeyondCode, WhatIDo, WritingLink } from "./editorial";
import ShippedFast from "./shipped-fast";
import FounderContact from "./founder-contact";
import CodingStats from "../coding-stats";
import Experience from "@/components/experience";

const FounderHome = () => {
  return (
    <>
      <Hero founder />
      <OutcomesWall />
      <ShippedFast />
      <HowIBuild />
      <BeyondCode />
      <Experience />
      <WhatIDo />
      <CodingStats founder />
      <WritingLink />
      <FounderContact />
    </>
  );
};

export default FounderHome;
