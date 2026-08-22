import { useEffect, useState } from 'react';
import { scavengerHuntApi } from '../api/scavengerHunt';

export function ScavengerHunt({ onMouseEnter, onMouseLeave }: { onMouseEnter?: () => void; onMouseLeave?: () => void }) {
  const [isStarted, setIsStarted] = useState(false);
  const [isFound, setIsFound] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<{hours: number, minutes: number} | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedHuntItem, setCompletedHuntItem] = useState<string | null>(null);
  const [completedHuntItemImageURL, setCompletedHuntItemImageURL] = useState<string | null>(null);

  // Fetch scavenger hunt hint and time remaining from backend
  const fetchScavengerHuntHint = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await scavengerHuntApi.getHint();
      // Handle empty or invalid responses
      if (!data || !data.hint) {
        setHint(null);
        setTimeRemaining(null);
        return;
      }
      
      setHint(data.hint);
      setTimeRemaining(data.timeRemaining || null);
    } catch (err) {
      setError('Failed to fetch scavenger hunt hint');
      console.error('Error fetching scavenger hunt hint:', err);
    } finally {
      setLoading(false);
    }
  };

  // Check if user has already completed the current scavenger hunt
  const checkUserCompletion = async () => {
    try {
      const completionData = await scavengerHuntApi.checkCompletion();
      if(completionData === null) {
        setIsFound(false);
        setCompletedHuntItem(null);
        setCompletedHuntItemImageURL(null);
      }
      else {
        const huntItemDetails = await scavengerHuntApi.getHuntItemDetails();
        setCompletedHuntItem(huntItemDetails.productName || null);
        setCompletedHuntItemImageURL(huntItemDetails.productImageURL || null);
        setIsFound(true);
      }
    } catch (err) {
      setError('Failed to check scavenger hunt completion');
      console.error('Error checking scavenger hunt completion:', err);
    }
  };

  useEffect(() => {
    // Check if user has already started the scavenger hunt session
    const checkIfStarted = async () => {
      try {
        const response = await scavengerHuntApi.isScavengerHuntStarted();
        setIsStarted(response.started);
      } catch (err) {
        console.error('Error checking if scavenger hunt started:', err);
      }
    };

    checkIfStarted();
  }, []);

  // When component is started, fetch hint and check completion
  useEffect(() => {
    if (isStarted) {
      fetchScavengerHuntHint();
      checkUserCompletion();
    }
  }, [isStarted]);

  if (!isStarted) {
    return (
      <div 
        className="dpmn-card dpmn-card-padded dpmn-card-pink dpmn-card-playful" 
        style={{ width: '600px' }}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <h4 className="dpmn-section-title text-center" style={{ padding:'20px'}}>Daily Scavenger Hunt</h4>
        <div className="flex justify-center items-center h-full">
          <button
            onClick={async () => await scavengerHuntApi.startScavengerHuntSession().then(() => setIsStarted(true))}
            className="dpmn-button dpmn-button-primary dpmn-button-large"
          >
            Start today's challenge
          </button>
        </div>
      </div>
    );
  }

  // When component is started but not found, show loading or error state
  if (!isFound) {
    return (
      <div 
        className="dpmn-card dpmn-card-padded dpmn-card-pink dpmn-card-playful" 
        style={{ width: '600px' }}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <div className="flex flex-col gap-4">
          {loading ? (
            <p className="text-center">Loading scavenger hunt hint...</p>
          ) : error ? (
            <p className="text-center text-red-500">Failed to fetch scavenger hunt hint</p>
          ) : hint === null ? (
            <p className="text-center text-red-500">There is no ongoing scavenger hunt, check again later!</p>
          ) : (
            <>
              <h3 className="dpmn-section-title text-center">Scavenger Hunt Ends In:</h3>
              {timeRemaining ? (
                <p className="text-center font-bold">
                  {timeRemaining.hours} hours, {timeRemaining.minutes} minutes
                </p>
              ) : (
                <p className="text-center font-bold">
                  24 hours, 0 minutes
                </p>
              )}
              
              <div className="dpmn-card dpmn-card-padded dpmn-card-blue">
                <p className="text-center font-bold">
                  Hint for today's item: 
                  <br />
                </p>
                <p className="text-center">
                  {hint}
                </p>
              </div>
              <p className="text-center font-bold">
                Buy the item to complete the scavenger hunt for 500 XP!
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div 
      className="dpmn-card dpmn-card-padded dpmn-card-pink dpmn-card-playful" 
      style={{ width: '600px' }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <h4 className="dpmn-section-title text-center" style={{ padding:'20px'}}>Daily Scavenger Hunt</h4>
      <div className="flex flex-col gap-4">
        <p className="text-center">
          You found today's item: 
        </p>
        <div className="flex flex-col items-center">
          {completedHuntItemImageURL ? (
            <img 
              src={completedHuntItemImageURL} 
              alt={completedHuntItem || "Scavenger hunt item"}
              className="w-32 h-32 object-contain mb-2"
            />
          ) : null}
          <p className="font-bold flox flex-col items-center text-center">
            {completedHuntItem}
          </p>
        </div>
        <p className="text-center">
          Come back in {timeRemaining?.hours ?? 24} hours, {timeRemaining?.minutes ?? 0} minutes for the next scavenger hunt!
        </p>
      </div>
    </div>
  );
}