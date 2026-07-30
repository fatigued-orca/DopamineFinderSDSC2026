import { useState } from 'react';

export function ScavengerHunt() {
  const [isStarted, setIsStarted] = useState(false);
  const [isFound, setIsFound] = useState(false);

  // For demonstration purposes - we'll use placeholder values
  const productName = "Premium Wireless Headphones";
  const timeRemaining = "12 hours, 30 minutes";

  if (!isStarted) {
    return (
    

      <div className="dpmn-card dpmn-card-padded dpmn-card-pink" style={{ width: '600px' }}>
        <h4 className="dpmn-section-title text-center" style={{ padding:'20px'}}>Daily Scavenger Hunt</h4>
        <div className="flex justify-center items-center h-full">
          <button
            onClick={() => setIsStarted(true)}
            className="dpmn-button dpmn-button-primary dpmn-button-large"
          >
            Start today's challenge
          </button>
        </div>
      </div>
    );
  }

  if (isFound) {
    return (

      <div className="dpmn-card dpmn-card-padded dpmn-card-pink"style={{ width: '600px' }}>
        <h4 className="dpmn-section-title text-center" style={{ padding:'20px'}}>Daily Scavenger Hunt</h4>
        <div className="flex flex-col gap-4">
          <p className="text-center">
            You found today's item: <span className="font-bold">{productName}</span>. 
          </p>
          <p>
            Come back in <span className="font-bold">{timeRemaining}</span> for tomorrow's scavenger hunt!
          </p>
          <div className="flex justify-center">
            <button
              onClick={() => setIsFound(false)}
              className="dpmn-button dpmn-button-outline-pink"
            >
              Debug: Reset to hunt mode
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (

    <div className="dpmn-card dpmn-card-padded dpmn-card-pink" style={{ width: '600px' }}>
      <div className="flex flex-col gap-4">
        <h3 className="dpmn-section-title text-center">Scavenger Hunt Ends In:</h3>
        <p className="text-center font-bold">12 hours, 30 minutes</p>
        
        <div className="dpmn-card dpmn-card-padded dpmn-card-blue">
          <p className="text-center font-bold">

            Hint for today's item: 
            <br />
          </p>
          <p className="text-center">

            "[some hint here]"
          </p>
        </div>
        
        <div className="flex justify-center">
          <button
            onClick={() => setIsFound(true)}
            className="dpmn-button dpmn-button-outline-pink"
          >
            Debug: Mark as found
          </button>
        </div>
      </div>
    </div>
  );
}