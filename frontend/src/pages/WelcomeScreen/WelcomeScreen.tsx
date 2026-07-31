import { useState, type CSSProperties } from "react";
import dpmnLogo from "../../assets/dpmn_logo.svg";
import "./WelcomeScreen.css";

type WelcomeScreenProps = {
  onStartShopping: () => void;
};

type WelcomeStarStyle = CSSProperties & {
  "--star-left": string;
  "--star-top": string;
  "--star-size": string;
  "--star-delay": string;
  "--star-duration": string;
};

const welcomeStars: WelcomeStarStyle[] = [
  { //yellow star top left
    "--star-left": "8%",
    "--star-top": "14%",
    "--star-size": "5rem",
    "--star-delay": "0s",
    "--star-duration": "3.6s",
  },
  { //pink star bottom left
    "--star-left": "15%",
    "--star-top": "72%",
    "--star-size": "6rem",
    "--star-delay": "0.8s",
    "--star-duration": "4.2s",
  },
  { //blue star top
    "--star-left": "36%",
    "--star-top": "2%",
    "--star-size": "3rem",
    "--star-delay": "1.4s",
    "--star-duration": "3.8s",
  },
  { //yellow star bottom
    "--star-left": "42%",
    "--star-top": "87%",
    "--star-size": "5rem",
    "--star-delay": "0.3s",
    "--star-duration": "4.5s",
  },
  { //pink star top
    "--star-left": "59%",
    "--star-top": "2%",
    "--star-size": "8rem",
    "--star-delay": "1.1s",
    "--star-duration": "3.9s",
  },
  { //blue star bottom
    "--star-left": "72%",
    "--star-top": "81%",
    "--star-size": "4rem",
    "--star-delay": "0.5s",
    "--star-duration": "4.1s",
  },
  { //yellow star top right
    "--star-left": "85%",
    "--star-top": "17%",
    "--star-size": "7rem",
    "--star-delay": "1.7s",
    "--star-duration": "4.6s",
  },
  { //pink star bottom right
    "--star-left": "92%",
    "--star-top": "61%",
    "--star-size": "5rem",
    "--star-delay": "0.9s",
    "--star-duration": "3.5s",
  },
  { //blue star middle left
    "--star-left": "20%",
    "--star-top": "44%",
    "--star-size": "8rem",
    "--star-delay": "1.9s",
    "--star-duration": "4.3s",
  },
  { //yellow star middle right
    "--star-left": "79%",
    "--star-top": "43%",
    "--star-size": "5rem",
    "--star-delay": "0.2s",
    "--star-duration": "3.7s",
  },
];

export default function WelcomeScreen({
  onStartShopping,
}: WelcomeScreenProps) {
  const [showDemoInstructions] = useState(false);

  return (
    <main className="welcome-screen">
      <div className="welcome-screen__decorations" aria-hidden="true">
        {welcomeStars.map((style, index) => (
          <span
            className="welcome-screen__star"
            style={style}
            key={index}
          >
            ★
          </span>
        ))}

        <span className="welcome-screen__circle" />
        <span className="welcome-screen__square" />
        <span className="welcome-screen__diamond" />
      </div>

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
                // onClick={}
              >
                What is DPMN????
              </button>
            </div>

            {showDemoInstructions && (
              <div
                className="dpmn-card dpmn-card-violet dpmn-background-violet welcome-card__demo"
                id="welcome-demo-instructions"
              >
                <p className="dpmn-eyebrow dpmn-eyebrow-violet">
                  Coming soon
                </p>

                <p className="dpmn-supporting-text">
                  This button will eventually explain how DPMN works. For now,
                  this temporary panel demonstrates where the instructions will
                  appear.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}