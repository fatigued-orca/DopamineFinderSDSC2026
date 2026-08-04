import { useState, type CSSProperties } from "react";
import boxClosed from "../../assets/box_closed.svg";
import boxOpened from "../../assets/box_opened.svg";
import dpmnLogo from "../../assets/dpmn_logo.svg";
import "./WelcomeScreen.css";

type WelcomeScreenProps = {
  onStartShopping: () => void;
};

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
    className: "welcome-screen__burst-circle",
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
    className: "welcome-screen__burst-square",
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
    className: "welcome-screen__burst-diamond",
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
    className: "welcome-screen__burst-dot",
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

export default function WelcomeScreen({
  onStartShopping,
}: WelcomeScreenProps) {

  return (
    <main className="welcome-screen">
      <div
        className="welcome-screen__burst-elements"
        aria-hidden="true"
      >
        {burstElements.map((element, index) => (
          <span
            className={`welcome-screen__burst-element ${
              element.className ?? ""
            }`}
            style={element.style}
            key={index}
          >
            {element.symbol}
          </span>
        ))}
      </div>

      <div className="welcome-screen__box-stage" aria-hidden="true">
        <img
          className="welcome-screen__box welcome-screen__box--closed"
          src={boxClosed}
          alt=""
        />

        <img
          className="welcome-screen__box welcome-screen__box--opened"
          src={boxOpened}
          alt=""
        />
      </div>

      <img
        className="welcome-screen__flying-logo"
        src={dpmnLogo}
        alt=""
        aria-hidden="true"
      />

      <div className="welcome-card-entry">
        <section className="dpmn-card dpmn-card-multicolor dpmn-card-padded dpmn-card-playful welcome-card">
          <img
            className="welcome-card__logo"
            src={dpmnLogo}
            alt="DPMN"
          />

          <div className="welcome-card__content">
            <div className="welcome-card__actions">
              <button
                className="dpmn-button dpmn-button-primary dpmn-button-large"
                type="button"
                onClick={onStartShopping}
              >
                Start Shopping B)
              </button>

              <button
                className="dpmn-button dpmn-button-primary dpmn-button-large"
                type="button"
              >
                "What is DPMN????"
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}