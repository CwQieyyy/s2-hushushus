// Feature: Group Orders
// Owner: 2413110

import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import {
  createGroupOrder,
  joinGroupOrder,
  subscribeToGroupOrder,
  addGroupOrderItem,
  closeGroupOrder,
  subscribeToUserGroupOrders,
} from "./groupOrderService.js";

function GroupOrderPanel({ shopId, menuItems = [] }) {
  const { user } = useAuth();

  const [groupName, setGroupName] = useState("");
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [groupOrderId, setGroupOrderId] = useState("");
  const [groupData, setGroupData] = useState(null);
  const [userGroups, setUserGroups] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!groupOrderId) return;

    const unsubscribe = subscribeToGroupOrder(
      groupOrderId,
      setGroupData,
      (err) => setError(err.message),
    );

    return unsubscribe;
  }, [groupOrderId]);

  useEffect(() => {
    if (!user) {
      setUserGroups([]);
      return;
    }

    const unsubscribe = subscribeToUserGroupOrders(
      user.uid,
      setUserGroups,
      (err) => setError(err.message),
    );

    return unsubscribe;
  }, [user?.uid]);

  async function handleCreate(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);

    try {
      const result = await createGroupOrder({
        shopId,
        groupName,
        user,
      });

      setGroupOrderId(result.groupOrderId);
      setMessage(`Group created! Joining code: ${result.joinCode}`);
      setGroupName("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleJoin(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);

    try {
      const id = await joinGroupOrder({
        joinCode: joinCodeInput,
        user,
      });

      setGroupOrderId(id);
      setJoinCodeInput("");
      setMessage("You joined the group order successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleAddItem(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    const item = menuItems.find((menuItem) => menuItem.id === selectedItemId);

    if (!item) {
      setError("Please select a menu item.");
      return;
    }

    setBusy(true);

    try {
      await addGroupOrderItem({
        groupOrderId,
        item,
        user,
      });

      setSelectedItemId("");
      setMessage("Item added to the group order.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleClose() {
    setError("");
    setMessage("");
    setBusy(true);

    try {
      await closeGroupOrder(groupOrderId);
      setMessage("The group order has been closed.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const items = groupData?.items || [];
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const isOrganiser = groupData?.group?.createdBy === user?.uid;
  const isOpen = groupData?.group?.status === "open";

  if (!user) {
    return (
      <section className="card">
        <h3>Group Orders</h3>
        <p className="muted">Please sign in to create or join a group order.</p>
      </section>
    );
  }

  return (
    <section className="card group-order-panel">
      <h3>Group Orders</h3>
      <p className="muted">
        Create a shared order or join one using a joining code.
      </p>

      {!groupOrderId && (
        <>
          <div className="form">
            <h4>My Group Orders</h4>

            {userGroups.filter((group) => group.shopId === shopId).length ===
            0 ? (
              <p className="muted">
                You haven't joined any group orders for this shop yet.
              </p>
            ) : (
              <ul className="order-list">
                {userGroups
                  .filter((group) => group.shopId === shopId)
                  .map((group) => (
                    <li key={group.id}>
                      <strong>{group.groupName}</strong>
                      <p className="muted">Status: {group.status || "Saved"}</p>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => setGroupOrderId(group.groupOrderId)}
                      >
                        View Group
                      </button>
                    </li>
                  ))}
              </ul>
            )}
          </div>
          <form className="form" onSubmit={handleCreate}>
            <label htmlFor="group-name">Create a group order</label>
            <input
              id="group-name"
              value={groupName}
              onChange={(event) => setGroupName(event.target.value)}
              placeholder="e.g. Mahallah Floor 3"
              required
            />
            <button className="btn" disabled={busy}>
              {busy ? "Please wait..." : "Create Group"}
            </button>
          </form>

          <form className="form" onSubmit={handleJoin}>
            <label htmlFor="join-code">Join an existing group</label>
            <input
              id="join-code"
              value={joinCodeInput}
              onChange={(event) => setJoinCodeInput(event.target.value)}
              placeholder="Enter joining code"
              required
            />
            <button className="btn btn-outline" disabled={busy}>
              {busy ? "Please wait..." : "Join Group"}
            </button>
          </form>
        </>
      )}

      {error && <p className="field-error">{error}</p>}
      {message && <p className="muted">{message}</p>}

      {groupOrderId && groupData?.group && (
        <div>
          <hr />
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setGroupOrderId("");
              setGroupData(null);
              setError("");
              setMessage("");
            }}
          >
            Back to My Group Orders
          </button>
          <h3>{groupData.group.groupName}</h3>
          <p>
            Status:{" "}
            <span className={`status ${isOpen ? "open" : "closed"}`}>
              {groupData.group.status}
            </span>
          </p>

          <p>
            Joining code: <strong>{groupData.group.joinCode}</strong>
          </p>

          <h4>Members ({groupData.members.length})</h4>
          <ul>
            {groupData.members.map((member) => (
              <li key={member.id}>{member.displayName}</li>
            ))}
          </ul>

          <h4>Shared Items</h4>

          {items.length === 0 ? (
            <p className="muted">No items added yet.</p>
          ) : (
            <ul className="order-list">
              {items.map((item) => (
                <li key={item.id}>
                  <strong>{item.itemName}</strong>
                  {" — "}
                  RM {(item.price * item.quantity).toFixed(2)}
                  <p className="muted">Added by {item.addedByName}</p>
                </li>
              ))}
            </ul>
          )}

          <p className="cart-total">Group Total: RM {total.toFixed(2)}</p>

          {isOpen && (
            <form className="form" onSubmit={handleAddItem}>
              <label htmlFor="group-menu-item">Add an item</label>
              <select
                id="group-menu-item"
                value={selectedItemId}
                onChange={(event) => setSelectedItemId(event.target.value)}
                required
              >
                <option value="">Select a menu item</option>
                {menuItems
                  .filter((item) => item.available)
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} — RM {item.price.toFixed(2)}
                    </option>
                  ))}
              </select>

              <button className="btn" disabled={busy}>
                Add to Group Order
              </button>
            </form>
          )}

          {isOrganiser && isOpen && (
            <button
              className="btn btn-outline"
              onClick={handleClose}
              disabled={busy}
            >
              Close Group Order
            </button>
          )}
        </div>
      )}
    </section>
  );
}

export default GroupOrderPanel;
