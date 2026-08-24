import { useState, type CSSProperties } from "react";
import boxClosed from "../../assets/box_closed.svg";
import boxOpened from "../../assets/box_opened.svg";
import dpmnLogo from "../../assets/dpmn_logo.png";
import profileScreenshot from "../../assets/instructions/profile-screenshot.png";
import friendsScreenshot from "../../assets/instructions/friends-screenshot.png";
import gameScreenshot from "../../assets/instructions/game-screenshot.png";
import leaderboardScreenshot from "../../assets/instructions/leaderboard-screenshot.png";
import homeScreenshot from "../../assets/instructions/home-screenshot.png";
import orderClaimScreenshot from "../../assets/instructions/order-claim-screenshot.png";
import avatarScreenshot from "../../assets/instructions/avatar-screenshot.png";
import purchaseHistoryScreenshot from "../../assets/instructions/purchase-history-screenshot.png";
import giftScreenshot from "../../assets/instructions/gift-screenshot.png";

import "./WelcomeScreen.css";

type WelcomeScreenProps = {
  onStartShopping: () => void;
};

type WelcomeView = "intro" | "instructions";

type BurstElementStyle = CSSProperties & {
  "--burst-x": string;
  "--burst-y": string;
  "--burst-size": string;
  "--burst-delay": string;
  "--burst-duration": string;
  "--burst-rotation": string;
  "--burst-color": string;
};

type BurstElement = {
  symbol: string;
  className?: string;
  style: BurstElementStyle;
};

type InstructionPage = {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
};

const burstElements: BurstElement[] = [
  {
    symbol: "★",
    style: {
      "--burst-x": "-38vw",
      "--burst-y": "-30vh",
      "--burst-size": "5rem",
      "--burst-delay": "0ms",
      "--burst-duration": "3.6s",
      "--burst-rotation": "-18deg",
      "--burst-color": "var(--dpmn-gold)",
    },
  },
  {
    symbol: "★",
    style: {
      "--burst-x": "-34vw",
      "--burst-y": "25vh",
      "--burst-size": "6rem",
      "--burst-delay": "80ms",
      "--burst-duration": "4.2s",
      "--burst-rotation": "20deg",
      "--burst-color": "var(--dpmn-pink)",
    },
  },
  {
    symbol: "★",
    style: {
      "--burst-x": "-15vw",
      "--burst-y": "-41vh",
      "--burst-size": "3rem",
      "--burst-delay": "130ms",
      "--burst-duration": "3.8s",
      "--burst-rotation": "-10deg",
      "--burst-color": "var(--dpmn-blue)",
    },
  },
  {
    symbol: "★",
    style: {
      "--burst-x": "-8vw",
      "--burst-y": "39vh",
      "--burst-size": "5rem",
      "--burst-delay": "50ms",
      "--burst-duration": "4.5s",
      "--burst-rotation": "16deg",
      "--burst-color": "var(--dpmn-gold)",
    },
  },
  {
    symbol: "★",
    style: {
      "--burst-x": "12vw",
      "--burst-y": "-40vh",
      "--burst-size": "7rem",
      "--burst-delay": "160ms",
      "--burst-duration": "3.9s",
      "--burst-rotation": "12deg",
      "--burst-color": "var(--dpmn-pink)",
    },
  },
  {
    symbol: "★",
    style: {
      "--burst-x": "26vw",
      "--burst-y": "34vh",
      "--burst-size": "4rem",
      "--burst-delay": "90ms",
      "--burst-duration": "4.1s",
      "--burst-rotation": "-14deg",
      "--burst-color": "var(--dpmn-blue)",
    },
  },
  {
    symbol: "★",
    style: {
      "--burst-x": "37vw",
      "--burst-y": "-27vh",
      "--burst-size": "6rem",
      "--burst-delay": "30ms",
      "--burst-duration": "4.6s",
      "--burst-rotation": "18deg",
      "--burst-color": "var(--dpmn-gold)",
    },
  },
  {
    symbol: "★",
    style: {
      "--burst-x": "40vw",
      "--burst-y": "17vh",
      "--burst-size": "5rem",
      "--burst-delay": "120ms",
      "--burst-duration": "3.5s",
      "--burst-rotation": "-20deg",
      "--burst-color": "var(--dpmn-pink)",
    },
  },
  {
    symbol: "",
    className: "welcome-screen_burst-circle",
    style: {
      "--burst-x": "-42vw",
      "--burst-y": "0vh",
      "--burst-size": "2.4rem",
      "--burst-delay": "180ms",
      "--burst-duration": "4.3s",
      "--burst-rotation": "-12deg",
      "--burst-color": "var(--dpmn-violet)",
    },
  },
  {
    symbol: "",
    className: "welcome-screen_burst-square",
    style: {
      "--burst-x": "39vw",
      "--burst-y": "3vh",
      "--burst-size": "2.2rem",
      "--burst-delay": "210ms",
      "--burst-duration": "3.7s",
      "--burst-rotation": "22deg",
      "--burst-color": "var(--dpmn-orange)",
    },
  },
  {
    symbol: "",
    className: "welcome-screen_burst-diamond",
    style: {
      "--burst-x": "25vw",
      "--burst-y": "-38vh",
      "--burst-size": "1.8rem",
      "--burst-delay": "150ms",
      "--burst-duration": "4s",
      "--burst-rotation": "45deg",
      "--burst-color": "var(--dpmn-lime)",
    },
  },
  {
    symbol: "",
    className: "welcome-screen_burst-dot",
    style: {
      "--burst-x": "-27vw",
      "--burst-y": "-13vh",
      "--burst-size": "1.5rem",
      "--burst-delay": "240ms",
      "--burst-duration": "3.9s",
      "--burst-rotation": "0deg",
      "--burst-color": "var(--dpmn-orange)",
    },
  },
];

const instructionPages: InstructionPage[] = [
  {
    title: "Dopums Only!",
    description:
      "Everything on DPMN is purchased with Dopums, our in-game currency. No real money required here >:)",
    image: homeScreenshot,
    imageAlt: "screenshot of landing page",
  },
  {
    title: "Play Games for Dopums!",
    description:
      "Need some extra money? Play daily games for free and earn some pocket Dopums to spend while you shop!",
    image: gameScreenshot,
    imageAlt: "screenshot of game page",
  },
  {
    title: "View Your Profile!",
    description:
      "Your profile shows you stats from your time on DPMN, and directs you to other pages. View your account information, total spending, most expensive purchase, avatar, and more all in one place!",
    image: profileScreenshot,
    imageAlt: "screenshot of profile page",
  },
  {
    title: "Customize your Avatar!",
    description:
      "Open the Avatar Editor from your profile to personalize your look and save it. Friends will be able to view your avatar next to theirs!",
    image: avatarScreenshot,
    imageAlt: "screenshot of avatar modal",
  },
  {
    title: "Claim Your Packages!",
    description:
      "Once you check out an item, it is not gone forever. After a package is delivered, head to Order Claims through your profile to claim it and collect some XP before it expires.",
    image: orderClaimScreenshot,
    imageAlt: "screenshot of the order claim page",
  },
  {
    title: "Add Friends and Compare your XP!",
    description:
      "Add other DPMN users via their 8-digit friend code! Once you're friends, you can see their avatar, compare their XP, and view their wishlist.",
    image: friendsScreenshot,
    imageAlt: "screenshot of friends page",
  },
  {
    title: "Climb the Weekly Leaderboard!",
    description:
      "Earn XP per week to climb the leaderboard and determine your league! Earning a lot of XP can promote you to the next tier, but falling behind could demote you...",
    image: leaderboardScreenshot,
    imageAlt: "screenshot of leaderboard",
  },
  {
    title: "Send Gifts to Friends!",
    description:
      "Send products directly to your friends as gifts! They'll be able to receive it like any other package. Gifts received and gifts sent can be viewed on the Purchase History page at any time.",
    image: giftScreenshot,
    imageAlt: "screenshot of gifting page",
  },
  {
    title: "View Your Purchase History!",
    description:
      "Your Purchase History shows ALL your past orders. You can search for purchases and view details from each order.",
    image: purchaseHistoryScreenshot,
    imageAlt: "screenshot of purchase history page",
  },
];

export default function WelcomeScreen({
  onStartShopping,
}: WelcomeScreenProps) {
  const [currentView, setCurrentView] = useState<WelcomeView>("intro");
  const [instructionPage, setInstructionPage] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const currentInstruction = instructionPages[instructionPage];

  const isFirstInstruction = instructionPage === 0;

  const isLastInstruction = instructionPage === instructionPages.length - 1;

  function handleStartShopping() {
    if (isExiting) {
      return;
    }
    setIsExiting(true);
    window.setTimeout(() => { onStartShopping();}, 1500);
  }

  function handleOpenInstructions() {
    setInstructionPage(0);
    setCurrentView("instructions");
  }

  function handleNextInstruction() {
    if (isLastInstruction) {
      return;
    }
    setInstructionPage((currentPage) => currentPage + 1);
  }

  function handlePreviousInstruction() {
    if (isFirstInstruction) {
      return;
    }
    setInstructionPage((currentPage) => currentPage - 1);
  }

  function handleReturnToWelcome() {
    setCurrentView("intro");
  }

  return (
    <main className={`welcome-screen welcome-screen--${currentView} ${isExiting ? "welcome-screen--exiting" : ""}`}>
      <div
        className="welcome-screen_burst-elements"
        aria-hidden="true"
      >
        {burstElements.map((element, index) => (
          <span
            className={`welcome-screen_burst-element ${element.className ?? ""}`}
            style={element.style}
            key={index}
          >
            {element.symbol}
          </span>
        ))}
      </div>

      <div
        className="welcome-screen_box-stage"
        aria-hidden="true"
      >
        <img
          className="welcome-screen_box welcome-screen_box--closed"
          src={boxClosed}
          alt=""
        />

        <img
          className="welcome-screen_box welcome-screen_box--opened"
          src={boxOpened}
          alt=""
        />
      </div>

      <div
        className={`welcome-intro ${currentView === "intro" ? "welcome-view--visible" : "welcome-view--hidden"}`}
        aria-hidden={currentView !== "intro"}
      >
        <img
          className="welcome-screen_flying-logo"
          src={dpmnLogo}
          alt=""
          aria-hidden="true"
        />

        <div className="welcome-card-entry">
          <section className="dpmn-card dpmn-card-multicolor dpmn-card-padded dpmn-card-playful welcome-card">
            <img
              className="welcome-card_logo"
              src={dpmnLogo}
              alt="DPMN"
            />

            <div className="welcome-card_content">
              <div className="welcome-card_actions">
                <button
                  className="dpmn-button welcome-star-button welcome-star-button--pink"
                  type="button"
                  onClick={handleStartShopping}
                  disabled={isExiting}
                >
                  <span>Start Shopping B)</span>
                </button>

                <button
                  className="dpmn-button welcome-star-button welcome-star-button--violet"
                  type="button"
                  onClick={handleOpenInstructions}
                  disabled={isExiting}
                >
                  <span>What is DPMN??</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      <section
        className={`welcome-instructions ${
          currentView === "instructions"
            ? "welcome-view--visible"
            : "welcome-view--hidden"
        }`}
        aria-hidden={currentView !== "instructions"}
      >
        <div className="welcome-instructions_entry">
          <article className="dpmn-card dpmn-card-multicolor dpmn-card-padded dpmn-card-playful welcome-instructions_card">
            <div
              className="welcome-instructions_progress"
              aria-label={`Instruction ${instructionPage + 1} of ${
                instructionPages.length
              }`}
            >
              {instructionPages.map((page, index) => (
                <span
                  className={`welcome-instructions_dot ${
                    index === instructionPage
                      ? "welcome-instructions_dot--active"
                      : ""
                  }`}
                  key={page.title}
                  aria-hidden="true"
                />
              ))}
            </div>

            <div
              className="welcome-instructions_page"
              key={currentInstruction.title}
            >
              <div className="welcome-instructions_image-wrapper">
                <img
                  className="welcome-instructions_image"
                  src={currentInstruction.image}
                  alt={currentInstruction.imageAlt}
                />
              </div>

              <div className="welcome-instructions_copy">
                <p className="dpmn-eyebrow dpmn-eyebrow-pink">
                  How DPMN works
                </p>

                <h2 className="dpmn-section-title">
                  {currentInstruction.title}
                </h2>

                <p className="dpmn-supporting-text">
                  {currentInstruction.description}
                </p>
              </div>
            </div>

            <div className="welcome-instructions_actions">
              <button
                className="dpmn-button dpmn-button-secondary"
                type="button"
                onClick={isFirstInstruction ? handleReturnToWelcome : handlePreviousInstruction}
                disabled={isExiting}
              >
                {isFirstInstruction ? "Back" : "Previous"}
              </button>

              {isLastInstruction ? (
                <button
                  className="dpmn-button dpmn-button-primary"
                  type="button"
                  onClick={handleStartShopping}
                  disabled={isExiting}
                >
                  Start Shopping B)
                </button>
              ) : (
                <button
                  className="dpmn-button dpmn-button-primary"
                  type="button"
                  onClick={handleNextInstruction}
                  disabled={isExiting}
                >
                  Next
                </button>
              )}
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}