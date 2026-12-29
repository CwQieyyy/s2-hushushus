import { Link, useParams } from "react-router";
import { useState } from "react";
import { useVendors } from "../hooks/useVendors.js";
import MenuList from "../components/MenuList.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";
import { useAuth } from "../hooks/useAuth.js";
import GroupOrderPanel from "../features/grouporder/GroupOrderPanel.jsx";
import AllergenHalalManager from "../features/AllergensHalal/components/AllergenHalalManager.jsx";
import RatingsAndReviews from "../features/ratingandreviews/RatingsAndReviews.jsx";
import QueueEstimator from "../features/queueestimator/QueueEstimator.jsx";

// The :id part of /vendor/:id arrives through useParams().
function VendorPage() {
  const { id } = useParams();
  const [showGroupOrders, setShowGroupOrders] = useState(false);
  const { vendors, loading, error, reload } = useVendors();
  const { userRole } = useAuth();

  if (loading) return <Loading />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const vendor = vendors.find((v) => v.id === id);

  if (!vendor) {
    return (
      <section>
        <h2 className="section-title">Vendor not found</h2>
        <p className="muted">
          There is no vendor called “{id}”. <Link to="/">Back to vendors</Link>
        </p>
      </section>
    );
  }

  return (
    <section>
      <p>
        <Link to="/">← All vendors</Link>
      </p>

      <div className="vendor-heading-row">
        <div>
          <h2 className="section-title">{vendor.name}</h2>
          <p className="muted">
            {vendor.location} · {vendor.openHours}
          </p>
        </div>

        {/* Feature: Group Orders */}
        {/* Owner: 2413110 */}
        <button
          className="group-order-toggle"
          onClick={() => setShowGroupOrders(!showGroupOrders)}
        >
          Group Orders
        </button>
      </div>

      <div hidden={!showGroupOrders}>
        <GroupOrderPanel shopId={vendor.id} menuItems={vendor.menu} />
      </div>

      <MenuList items={vendor.menu} vendor={vendor} />

      {/* Feature: Queue Estimator */}
      {/* Owner: 2416428 */}
      <QueueEstimator shopId={vendor.id} />

      {/* Allergen & Halal management — Owner: 2413997 */}
      {(userRole === "vendor" || userRole === "admin") && (
        <AllergenHalalManager vendor={vendor} />
      )}

      {/* Rating & Reviews — Owner: 2419572 */}
      <RatingsAndReviews key={vendor.id} shopId={vendor.id} />
    </section>
  );
}

export default VendorPage;