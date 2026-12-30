import React from "react";
import clsx from "clsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import { STAR_REPOSITORIES_TITLE, useGitHubStars } from "../utils/githubStars";

const GhButton = ({ className }) => {
  const stars = useGitHubStars();

  return (
    <a
      className={clsx("githubStarButton", className)}
      href="https://github.com/Project-HAMi/HAMi"
      target="_blank"
      rel="noreferrer"
      aria-label="Star HAMi on GitHub"
    >
      <span className="githubStarButton__main">
        <FontAwesomeIcon icon={faGithub} className="githubStarButton__icon" />
        <span>Stars</span>
      </span>
      <span className="githubStarButton__count" title={STAR_REPOSITORIES_TITLE}>
        {stars?.toLocaleString("en-US") ?? "-"}
      </span>
    </a>
  );
};

export default GhButton;
