function Ring({ percent, color, size = 22 }) {
  return (
    <span
      className="inline-block shrink-0 rounded-full"
      title={`${percent}% over the last 30 days`}
      style={{
        width: size,
        height: size,
        background: `conic-gradient(${color} ${percent}%, #3a3a3a 0)`,
        mask: "radial-gradient(closest-side, transparent 58%, #000 62%)",
      }}
    />
  );
}

export default Ring;
