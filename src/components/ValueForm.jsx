import React, { useState } from "react";
import Modal from "./Modal";

function ValueForm({ habit, date, initial, onClose, onSave }) {
  const [value, setValue] = useState(initial || "");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (value === "") return;
    onSave(value);
    onClose();
  };

  return (
    <Modal title={`${habit.name} · ${date}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input autoFocus type="number" step="1" min={habit.low} max={habit.high} aria-label="Value"
          placeholder={`${habit.low} to ${habit.high}`} value={value}
          onChange={(e) => setValue(e.target.value)} className="field" />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="ghost">Cancel</button>
          <button className="primary">Save</button>
        </div>
      </form>
    </Modal>
  );
}

export default ValueForm;
