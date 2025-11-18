import React from "react";

const Editor = ({ value, onChange }) => {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Start typing..."
      style={{
        width: "100%",
        height: "400px",
        fontSize: "16px",
        padding: "10px",
        borderRadius: "8px",
      }}
    />
  );
};

export default Editor;
