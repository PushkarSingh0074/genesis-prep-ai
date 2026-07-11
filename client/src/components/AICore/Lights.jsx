function Lights() {
  return (
    <>
      <ambientLight intensity={1.6} />

      <pointLight
        position={[0, 0, 3]}
        intensity={5}
        color="#38bdf8"
      />

      <pointLight
        position={[2, 2, 2]}
        intensity={2}
        color="#60a5fa"
      />

      <pointLight
        position={[-2, -2, 2]}
        intensity={1}
        color="#1d4ed8"
      />
    </>
  );
}

export default Lights;