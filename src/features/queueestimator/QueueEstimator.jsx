import { useEffect, useState } from "react";
import {
  subscribeToPrepMinutes,
  subscribeToActiveOrders,
  calculateWaitingTime,
} from "./queueEstimatorService.js";

function QueueEstimator({ shopId }) {
  const [prepMinutes, setPrepMinutes] = useState(10);
  const [activeOrders, setActiveOrders] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");

    const unsubscribePrep = subscribeToPrepMinutes(
      shopId,
      (minutes) => {
        setPrepMinutes(minutes);
        setLoading(false);
      },
      () => {
        setError("Could not retrieve preparation time.");
        setLoading(false);
      },
    );

    const unsubscribeOrders = subscribeToActiveOrders(
      shopId,
      setActiveOrders,
      () => setError("Could not retrieve queue information."),
    );

    return () => {
      unsubscribePrep();
      unsubscribeOrders();
    };
  }, [shopId]);

  const waitingTime = calculateWaitingTime(
    activeOrders,
    prepMinutes,
  );

  return (
    <div className="card queue-estimator">
      <h3>Queue Estimator</h3>
      <p className="muted">
        Check the estimated waiting time before placing your order.
      </p>

      {loading ? (
        <p className="muted">Loading queue information...</p>
      ) : error ? (
        <p className="field-error" role="alert">{error}</p>
      ) : (
        <>
          <p>
            <strong>{activeOrders}</strong> active orders currently in queue.
          </p>

          <p className="queue-wait-time">
            About {waitingTime} minutes
          </p>

          <p className="muted">
            Estimated preparation time based on the current queue.
          </p>
        </>
      )}
    </div>
  );
}

export default QueueEstimator;