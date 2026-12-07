import React, { useState } from "react";
import api, { errorText } from "../api";
import { COLORS } from "../habits";
import Modal from "./Modal";

function AddHabitForm({ username, onClose, onHabitAdded }) {
  const [name, setName] = useState("");
  const [trackingType, setTrackingType] = useState("BOOLEAN");
  const [color, setColor] = useState(COLORS[0]);
  const [low, setLow] = useState("0");
  const [high, setHigh] = useState("10");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const numerical = trackingType === "NUMERICAL";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return setError("Give the habit a name.");
    if (numerical && !(low !== "" && high !== "" && Number(low) < Number(high)))
      return setError("Lowest must be smaller than highest.");
    setBusy(true);
    api
      .post("/user/habit/", {
        name: name.trim(),
        trackingType,
        color,
        low: numerical ? parseInt(low, 10) : null,
        high: numerical ? parseInt(high, 10) : null,
        user: { username },
      })
      .then(onHabitAdded)
      .catch((err) => {
        setError(errorText(err, "Couldn't save the habit."));
        setBusy(false);
      });
  };

  return (
    <Modal title="New habit" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input autoFocus aria-label="Name" placeholder="Name (e.g. Gym)" value={name}
          onChange={(e) => setName(e.target.value)} className="field" />
        <select aria-label="Type" value={trackingType} onChange={(e) => setTrackingType(e.target.value)} className="field">
          <option value="BOOLEAN">Yes / No</option>
          <option value="NUMERICAL">Number</option>
        </select>
        {numerical && (
          <div className="flex gap-3">
            <label className="muted flex-1">Lowest
              <input type="number" value={low} onChange={(e) => setLow(e.target.value)} className="field mt-1" />
            </label>
            <label className="muted flex-1">Highest
              <input type="number" value={high} onChange={(e) => setHigh(e.target.value)} className="field mt-1" />
            </label>
          </div>
        )}
        <div className="flex justify-between">
          {COLORS.map((c) => (
            <button key={c} type="button" aria-label={`Colour ${c}`} aria-pressed={c === color}
              onClick={() => setColor(c)} style={{ background: c }}
              className={`h-7 w-7 rounded-full ${c === color ? "ring-2 ring-white ring-offset-2 ring-offset-neutral-800" : ""}`} />
          ))}
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="ghost">Cancel</button>
          <button disabled={busy} className="primary">{busy ? "Saving…" : "Save"}</button>
        </div>
      </form>
    </Modal>
  );
}

export default AddHabitForm;
